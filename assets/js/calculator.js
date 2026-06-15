/* =====================================================
   КАЛЬКУЛЯТОР СЕМЕЙНОГО БЮДЖЕТА
   Расчёт, график, прогноз и экспорт отчётов.
===================================================== */
let chart;

function formatMoney(value) {
    return Math.round(value).toLocaleString("ru-RU") + " ₽";
}

function getValue(id) {
    const el = document.getElementById(id);
    if (!el) return 0;
    return Number(el.value || 0);
}

const INCOME_IDS = ["salary1", "salary2", "extra", "passive"];
const EXPENSE_IDS = [
    "housing",
    "food",
    "transport",
    "utilities",
    "loans",
    "fun",
    "education",
    "other"
];

const EXPENSE_LABELS = {
    housing: "Жильё",
    food: "Продукты",
    transport: "Транспорт",
    utilities: "Коммунальные",
    loans: "Кредиты",
    fun: "Развлечения",
    education: "Образование",
    other: "Прочее"
};

function calculateBudget() {
    const income = INCOME_IDS.reduce((sum, id) => sum + getValue(id), 0);

    const expenses = {};
    EXPENSE_IDS.forEach((id) => {
        expenses[EXPENSE_LABELS[id]] = getValue(id);
    });

    const totalExpenses = EXPENSE_IDS.reduce((sum, id) => sum + getValue(id), 0);
    const balance = income - totalExpenses;
    const yearly = balance * 12;

    document.getElementById("incomeResult").textContent = formatMoney(income);
    document.getElementById("expenseResult").textContent = formatMoney(totalExpenses);
    document.getElementById("yearSavings").textContent = formatMoney(yearly);

    const balanceEl = document.getElementById("balanceResult");
    balanceEl.textContent = formatMoney(balance);
    balanceEl.className =
        balance >= 0 ? "summary-value positive" : "summary-value negative";

    drawChart(expenses);
    buildForecast(balance);
}

function drawChart(data) {
    const ctx = document.getElementById("expenseChart");
    if (!ctx || typeof Chart === "undefined") return;

    if (chart) chart.destroy();

    const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
    const legendColor = isDark ? "#f1f5f9" : "#334155";

    chart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: Object.keys(data),
            datasets: [{ data: Object.values(data) }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: { color: legendColor }
                }
            }
        }
    });
}

function buildForecast(monthlyBalance) {
    const body = document.querySelector("#forecastTable tbody");
    if (!body) return;

    let total = 0;
    let rows = "";

    for (let i = 1; i <= 12; i++) {
        total += monthlyBalance;
        rows += `<tr><td>${i}</td><td>${formatMoney(total)}</td></tr>`;
    }

    body.innerHTML = rows;
}

function exportCSV() {
    const income = document.getElementById("incomeResult").textContent;
    const expenses = document.getElementById("expenseResult").textContent;
    const balance = document.getElementById("balanceResult").textContent;
    const yearly = document.getElementById("yearSavings").textContent;

    const csv =
        "Показатель;Значение\n" +
        `Доход;${income}\n` +
        `Расходы;${expenses}\n` +
        `Остаток;${balance}\n` +
        `Накопления за год;${yearly}`;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "semeynyy_byudzhet.csv";
    link.click();
}

async function exportPDF() {
    if (!window.jspdf) {
        alert("Библиотека jsPDF не загружена. Проверьте подключение к интернету.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Semeynyy byudzhet — otchet", 20, 20);
    doc.setFontSize(12);
    doc.text("Dohod: " + document.getElementById("incomeResult").textContent, 20, 40);
    doc.text("Rashody: " + document.getElementById("expenseResult").textContent, 20, 55);
    doc.text("Ostatok: " + document.getElementById("balanceResult").textContent, 20, 70);
    doc.text(
        "Nakopleniya za god: " + document.getElementById("yearSavings").textContent,
        20,
        85
    );

    doc.save("semeynyy_byudzhet.pdf");
}

/* Автосохранение полей ввода в localStorage */
function initFieldPersistence() {
    const fields = document.querySelectorAll("input[type='number']");

    fields.forEach((field) => {
        field.addEventListener("input", () => {
            localStorage.setItem("budget-" + field.id, field.value);
            calculateBudget();
        });
    });

    fields.forEach((field) => {
        field.value = localStorage.getItem("budget-" + field.id) || "";
    });

    calculateBudget();
}

document.addEventListener("DOMContentLoaded", initFieldPersistence);

/* Перерисовка графика при смене темы */
document.addEventListener("themeChanged", () => {
    calculateBudget();
});
