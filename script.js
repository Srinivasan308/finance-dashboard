let transactions = JSON.parse(localStorage.getItem("transactions")) || [
  { date: "2026-04-01", category: "Food", type: "expense", amount: 500 },
  { date: "2026-04-02", category: "Salary", type: "income", amount: 50000 },
  { date: "2026-04-03", category: "Travel", type: "expense", amount: 2000 },
  { date: "2026-04-04", category: "Shopping", type: "expense", amount: 1500 },
];

function saveToLocal() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const roleSwitcher = document.getElementById("role");

const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const balanceEl = document.getElementById("balance");
const insightEl = document.getElementById("insight");

const addBtn = document.getElementById("addBtn");
const formContainer = document.getElementById("formContainer");


function renderData(data) {
  tableBody.innerHTML = "";

  if (data.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center p-4 text-gray-400">
          No transactions 😕
        </td>
      </tr>`;
    return;
  }

  data.forEach((t, index) => {
    tableBody.innerHTML += `
      <tr class="border-b">
        <td class="p-2">${t.date}</td>
        <td class="p-2">${t.category}</td>
        <td class="p-2 ${t.type === "income" ? "text-green-500" : "text-red-500"}">
          ${t.type}
        </td>
        <td class="p-2">₹${t.amount}</td>
        <td class="p-2">
          <button onclick="deleteTransaction(${index})" class="text-red-500">❌</button>
        </td>
      </tr>
    `;
  });
}

function updateSummary() {
  let income = 0, expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  incomeEl.textContent = "₹" + income;
  expenseEl.textContent = "₹" + expense;
  balanceEl.textContent = "₹" + (income - expense);
}

function updateInsights() {
  let max = 0;
  let category = "";

  transactions.forEach(t => {
    if (t.type === "expense" && t.amount > max) {
      max = t.amount;
      category = t.category;
    }
  });

  insightEl.textContent = `💡 Highest spending: ${category}`;
}

function applyFilters() {
  let filtered = [...transactions];

  const search = searchInput.value.toLowerCase();
  const type = typeFilter.value;
  const category = categoryFilter.value;

  if (search) {
    filtered = filtered.filter(t =>
      t.category.toLowerCase().includes(search)
    );
  }

  if (type !== "all") {
    filtered = filtered.filter(t => t.type === type);
  }

  if (category !== "all") {
    filtered = filtered.filter(t =>
      t.category.toLowerCase() === category
    );
  }

  renderData(filtered);
}

roleSwitcher.addEventListener("change", () => {
  const role = roleSwitcher.value;

  if (role === "admin") {
    alert("Admin Mode");
    addBtn.style.display = "block";
  } else {
    alert("Viewer Mode");
    addBtn.style.display = "none";
  }
});
addBtn.addEventListener("click", () => {
  formContainer.classList.toggle("hidden");
});
document.getElementById("saveBtn").addEventListener("click", () => {
  const date = document.getElementById("date").value;
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("categoryInput").value;
  const type = document.getElementById("typeInput").value;
  if (!date || !amount) {
    alert("Fill all fields");
    return;
  }

  transactions.push({
    date,
    category,
    type,
    amount: Number(amount)
  });

  saveToLocal();
  init();
  formContainer.classList.add("hidden");
});


function deleteTransaction(index) {
  transactions.splice(index, 1);
  saveToLocal();
  init();
}

let chart;

function renderChart() {
  const ctx = document.getElementById("myChart");
  if (!ctx) return;

  const map = {};
  transactions.forEach(t => {
    if (t.type === "expense") {
      map[t.category] = (map[t.category] || 0) + t.amount;
    }
  });

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(map),
      datasets: [{ data: Object.values(map) }]
    }
  });
}

let lineChart;

function renderLineChart() {
  const ctx = document.getElementById("lineChart");
  if (!ctx) return;

  let dates = [];
  let income = [];
  let expense = [];

  transactions.forEach(t => {
    dates.push(t.date);

    if (t.type === "income") {
      income.push(t.amount);
      expense.push(0);
    } else {
      expense.push(t.amount);
      income.push(0);
    }
  });

  if (lineChart) lineChart.destroy();

  lineChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: dates,
      datasets: [
        { label: "Income", data: income },
        { label: "Expense", data: expense }
      ]
    }
  });
}
function init() {
  renderData(transactions);
  updateSummary();
  updateInsights();
  renderChart();
  renderLineChart();
}
searchInput.addEventListener("input", applyFilters);
typeFilter.addEventListener("change", applyFilters);
categoryFilter.addEventListener("change", applyFilters);
init();