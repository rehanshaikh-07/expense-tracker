console.log("JAVASCRIPT IS WORKING!");
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editingExpenseId = null;
let categoryChart = null;
// Get HTML elements
const nameInput = document.getElementById("expense-name");
const amountInput = document.getElementById("expense-amount");
const categoryInput = document.getElementById("expense-category");
const dateInput = document.getElementById("expense-date");
dateInput.value = new Date().toISOString().split("T")[0];
const addButton = document.getElementById("add-expense-btn");

console.log(nameInput);
console.log(amountInput);
console.log(categoryInput);
console.log(dateInput);
console.log(addButton);
const searchInput = document.getElementById("search-expense");
const monthFilter = document.getElementById("filter-month");
const clearFiltersButton = document.getElementById("clear-filters-btn");
const exportButton = document.getElementById("export-btn");

// Button click event
addButton.addEventListener("click", function () {

    const name = nameInput.value;
    const amount = amountInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;
    if (name === "" || amount === "" || category === "" || date === "") {
        alert("Please fill in all fields!");
        return;
    }

    if (Number(amount) <= 0) {
        alert("Amount must be greater than zero!");
        return;
    }
    const expense = {
        id: editingExpenseId !== null ? editingExpenseId : Date.now(),
        name: name,
        amount: Number(amount),
        category: category,
        date: date
    };

    if (editingExpenseId !== null) {

        expenses = expenses.map(function (item) {

            if (item.id === editingExpenseId) {
                return expense;
            }

            return item;

        });

        editingExpenseId = null;

        addButton.textContent = "Add Expense";

    } else {

        expenses.push(expense);

    }
    localStorage.setItem("expenses", JSON.stringify(expenses));
    displayExpenses();
    updateTotal();
    updateCategorySummary();
    updateMonthlySummary();
    updateCategoryChart();

    nameInput.value = "";
    amountInput.value = "";
    categoryInput.value = "";
    dateInput.value = new Date().toISOString().split("T")[0];
    console.log("All Expenses:", expenses);

    console.log("Expense Name:", name);
    console.log("Amount:", amount);
    console.log("Category:", category);
    console.log("Date:", date);


});
function displayExpenses() {

    const expenseList = document.getElementById("expense-list");

    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        expenseList.innerHTML = "<li>No expenses added yet!</li>";
        return;
    }

    expenses.forEach(function (expense) {
        const li = document.createElement("li");

        li.textContent = expense.name + " - ₹" + expense.amount +
            " | " + expense.category +
            " | " + expense.date;

        // Edit button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            editingExpenseId = expense.id;

            nameInput.value = expense.name;
            amountInput.value = expense.amount;
            categoryInput.value = expense.category;
            dateInput.value = expense.date;

            addButton.textContent = "Update Expense";

        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            expenses = expenses.filter(function (item) {
                return item.id !== expense.id;
            });

            localStorage.setItem("expenses", JSON.stringify(expenses));

            displayExpenses();
            updateTotal();
            updateCategorySummary();
            updateMonthlySummary();
updateCategoryChart();
        });

        // Attach buttons to expense card
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        expenseList.appendChild(li);

    });

}
function updateTotal() {

    let total = 0;

    expenses.forEach(function (expense) {
        total = total + expense.amount;
    });

    document.getElementById("total-amount").innerText = "₹" + total;

}
displayExpenses();
updateTotal();
updateCategorySummary();
updateMonthlySummary();
updateCategoryChart();
function updateCategorySummary() {

    const categoryList = document.getElementById("category-summary");

    categoryList.innerHTML = "";

    let categoryTotals = {};

    expenses.forEach(function (expense) {

        if (categoryTotals[expense.category]) {
            categoryTotals[expense.category] += expense.amount;
        } else {
            categoryTotals[expense.category] = expense.amount;
        }

    });

    for (let category in categoryTotals) {

        const li = document.createElement("li");

        li.textContent = category + " - ₹" + categoryTotals[category];

        categoryList.appendChild(li);

    }

}


function updateCategoryChart() {

    const categoryTotals = {};

    expenses.forEach(function (expense) {

        if (categoryTotals[expense.category]) {
            categoryTotals[expense.category] += expense.amount;
        } else {
            categoryTotals[expense.category] = expense.amount;
        }

    });

    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    const ctx = document.getElementById("category-chart");

    if (categoryChart !== null) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {

        type: "pie",

        data: {
            labels: labels,
            datasets: [{
                data: values
            }]
        },

        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }

    });

}


function displayFilteredExpenses(filteredExpenses) {

    const expenseList = document.getElementById("expense-list");

    expenseList.innerHTML = "";

    if (expenses.length === 0) {
        expenseList.innerHTML = "<li>No expenses added yet!</li>";
        return;
    }

    if (filteredExpenses.length === 0) {
        expenseList.innerHTML = "<li>No matching expenses found!</li>";
        return;
    }

    filteredExpenses.forEach(function (expense) {

        const li = document.createElement("li");

        li.textContent = expense.name + " - ₹" + expense.amount +
            " | " + expense.category +
            " | " + expense.date;
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            editingExpenseId = expense.id;

            nameInput.value = expense.name;
            amountInput.value = expense.amount;
            categoryInput.value = expense.category;
            dateInput.value = expense.date;

            addButton.textContent = "Update Expense";

        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            expenses = expenses.filter(function (item) {
                return item.id !== expense.id;
            });



            localStorage.setItem("expenses", JSON.stringify(expenses));

            updateTotal();
            updateCategorySummary();
            applyFilters();
            updateMonthlySummary();
            updateCategoryChart();
        });

        li.appendChild(editButton);
        li.appendChild(deleteButton);
        expenseList.appendChild(li);

    });

}
function applyFilters() {

    const searchText = searchInput.value.toLowerCase();
    const selectedMonth = monthFilter.value;

    const filteredExpenses = expenses.filter(function (expense) {

        const matchesName = expense.name.toLowerCase().includes(searchText);

        const matchesMonth = selectedMonth === "" ||
            expense.date.startsWith(selectedMonth);

        return matchesName && matchesMonth;

    });

    displayFilteredExpenses(filteredExpenses);

}

searchInput.addEventListener("input", applyFilters);

monthFilter.addEventListener("change", applyFilters);
clearFiltersButton.addEventListener("click", function () {

    searchInput.value = "";
    monthFilter.value = "";

    applyFilters();

});
function updateMonthlySummary() {

    const monthlyList = document.getElementById("monthly-summary");

    monthlyList.innerHTML = "";

    let monthlyTotals = {};

    expenses.forEach(function (expense) {

        const month = expense.date.slice(0, 7);

        if (monthlyTotals[month]) {
            monthlyTotals[month] += expense.amount;
        } else {
            monthlyTotals[month] = expense.amount;
        }

    });

    const sortedMonths = Object.keys(monthlyTotals).sort();

    sortedMonths.forEach(function (month) {

        const dateParts = month.split("-");

        const monthName = new Date(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1
        ).toLocaleString("en-IN", {
            month: "long",
            year: "numeric"
        });

        const li = document.createElement("li");

        li.textContent = monthName + " - ₹" + monthlyTotals[month];

        monthlyList.appendChild(li);

    });

    if (sortedMonths.length === 0) {
        monthlyList.innerHTML = "<li>No monthly data available yet!</li>";
    }

}
// Export expenses to CSV
exportButton.addEventListener("click", function () {

    if (expenses.length === 0) {
        alert("No expenses available to export!");
        return;
    }

    let csv = "Name,Amount,Category,Date\n";

    expenses.forEach(function (expense) {

        csv += `"${expense.name}",${expense.amount},"${expense.category}",${expense.date}\n`;

    });

    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "my-expenses.csv";

    link.click();

    URL.revokeObjectURL(url);

});