let pin = "1234";
function checkPIN() {
  const input = document.getElementById("pin-input").value;
  if (input === pin) {
    document.getElementById("login-screen").style.display = "none";
    document.getElementById("app").style.display = "block";
    render();
  } else {
    alert("Wrong PIN");
  }
}
let transactions = [];
document.getElementById("transaction-form").addEventListener("submit", function(e) {
  e.preventDefault();
  const description = document.getElementById("description").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  transactions.push({ description, amount, type });
  render();
});
function render() {
  const list = document.getElementById("transactions");
  list.innerHTML = '';
  let total = 0;
  transactions.forEach((t, i) => {
    const li = document.createElement("li");
    li.textContent = `${t.description}: £${t.amount.toFixed(2)} (${t.type})`;
    list.appendChild(li);
    total += t.type === "income" ? t.amount : -t.amount;
  });
  document.getElementById("total").textContent = `£${total.toFixed(2)}`;
  drawChart();
}
let chartInstance;
function drawChart() {
  const ctx = document.getElementById("chart").getContext("2d");
  if (chartInstance) chartInstance.destroy();
  const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  chartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Income", "Expense"],
      datasets: [{
        data: [income, expense],
        backgroundColor: ["green", "red"]
      }]
    },
    options: {
      responsive: false,
      maintainAspectRatio: false
    }
  });
}
function exportPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("Finance Report", 10, 10);
  let y = 20;
  transactions.forEach((t, i) => {
    doc.text(`${t.description} - £${t.amount.toFixed(2)} (${t.type})`, 10, y);
    y += 10;
  });
  doc.save("finance_report.pdf");
}
function exportExcel() {
  let csvContent = "data:text/csv;charset=utf-8,Description,Amount,Type\n";
  transactions.forEach(t => {
    csvContent += `${t.description},£${t.amount.toFixed(2)},${t.type}\n`;
  });
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "finance_report.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}