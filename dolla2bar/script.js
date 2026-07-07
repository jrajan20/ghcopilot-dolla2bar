/* ── Dolla2Bar — App Logic ─────────────────────────────────────────── */

// ── Username validation ──────────────────────────────────────────────

function submitUsername(event) {
  event.preventDefault();
  const input   = document.getElementById('usernameInput');
  const successEl = document.getElementById('usernameSuccess');
  validateUsername(input);
  if (input.classList.contains('is-valid')) {
    successEl.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i>Username "' + input.value + '" submitted successfully!';
  } else {
    successEl.textContent = '';
  }
}

function validateUsername(input) {
  const value = input.value;
  const errors = [];
  document.getElementById('usernameSuccess').textContent = '';

  if (value.length < 5) errors.push('at least 5 characters');
  if (!/[A-Z]/.test(value)) errors.push('one uppercase letter');
  if (!/[0-9]/.test(value)) errors.push('one number');
  if (!/[^A-Za-z0-9]/.test(value)) errors.push('one special character');

  const errorEl = document.getElementById('usernameError');

  if (errors.length === 0) {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    errorEl.textContent = '';
  } else {
    input.classList.remove('is-valid');
    input.classList.add('is-invalid');
    errorEl.textContent = 'Requires: ' + errors.join(', ') + '.';
  }
}

// ────────────────────────────────────────────────────────────────────

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Data model: one entry per month
const data = MONTHS.map(() => ({ income: 0, expense: 0 }));

// USD formatter
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

// ── Build Data table rows ────────────────────────────────────────────

function buildTable() {
  const tbody = document.getElementById('monthRows');
  MONTHS.forEach((month, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="fw-semibold">${month}</td>
      <td>
        <input
          type="number"
          class="form-control d2b-input"
          id="income-${i}"
          min="0"
          step="0.01"
          placeholder="0.00"
          aria-label="${month} income"
        />
      </td>
      <td>
        <input
          type="number"
          class="form-control d2b-input"
          id="expense-${i}"
          min="0"
          step="0.01"
          placeholder="0.00"
          aria-label="${month} expense"
        />
      </td>
      <td id="net-${i}" class="net-neutral">$0.00</td>
    `;
    tbody.appendChild(tr);
  });
}

// ── Update calculations ──────────────────────────────────────────────

function updateRow(i) {
  const income  = Math.max(0, parseFloat(document.getElementById(`income-${i}`).value)  || 0);
  const expense = Math.max(0, parseFloat(document.getElementById(`expense-${i}`).value) || 0);
  data[i].income  = income;
  data[i].expense = expense;

  const net = income - expense;
  const netCell = document.getElementById(`net-${i}`);
  netCell.textContent = usd.format(net);
  netCell.className = net > 0 ? 'net-positive' : net < 0 ? 'net-negative' : 'net-neutral';
}

function updateTotals() {
  const totalIncome  = data.reduce((s, d) => s + d.income,  0);
  const totalExpense = data.reduce((s, d) => s + d.expense, 0);
  const totalNet     = totalIncome - totalExpense;

  document.getElementById('totalIncome').textContent  = usd.format(totalIncome);
  document.getElementById('totalExpense').textContent = usd.format(totalExpense);

  const netEl = document.getElementById('totalNet');
  netEl.textContent = usd.format(totalNet);
  netEl.className   = totalNet > 0 ? 'net-positive' : totalNet < 0 ? 'net-negative' : 'net-neutral';
}

function onInput(i) {
  updateRow(i);
  updateTotals();
}

// ── Chart setup (Chart.js 4) ─────────────────────────────────────────

let barChart;

function initChart() {
  const ctx = document.getElementById('barChart').getContext('2d');
  barChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        {
          label: 'Income',
          data: data.map(d => d.income),
          backgroundColor: 'rgba(25, 135, 84, 0.75)',
          borderColor: 'rgba(25, 135, 84, 1)',
          borderWidth: 1,
        },
        {
          label: 'Expense',
          data: data.map(d => d.expense),
          backgroundColor: 'rgba(220, 53, 69, 0.75)',
          borderColor: 'rgba(220, 53, 69, 1)',
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${usd.format(ctx.parsed.y)}`,
          },
        },
        title: {
          display: true,
          text: 'Monthly Income vs. Expense (USD)',
          font: { size: 15 },
        },
      },
      scales: {
        x: { grid: { display: false } },
        y: {
          beginAtZero: true,
          ticks: {
            callback: value => usd.format(value),
          },
        },
      },
    },
  });
}

function refreshChart() {
  barChart.data.datasets[0].data = data.map(d => d.income);
  barChart.data.datasets[1].data = data.map(d => d.expense);
  barChart.update();
}

// ── Download chart as PNG ───────────────────────────────────────────

function downloadChart() {
  const canvas = document.getElementById('barChart');
  const link = document.createElement('a');
  link.download = 'bar-chart.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ── Bootstrap tab event: refresh chart when Chart tab is shown ───────

function bindChartTab() {
  const chartTabBtn = document.getElementById('chart-tab');
  chartTabBtn.addEventListener('show.bs.tab', refreshChart);
}

// ── Attach input listeners ───────────────────────────────────────────

function bindInputs() {
  MONTHS.forEach((_, i) => {
    document.getElementById(`income-${i}`).addEventListener('input',  () => onInput(i));
    document.getElementById(`expense-${i}`).addEventListener('input', () => onInput(i));
  });
}

// ── Bootstrap ────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  buildTable();
  bindInputs();
  initChart();
  bindChartTab();
});

