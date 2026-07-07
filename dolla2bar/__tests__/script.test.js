/**
 * @jest-environment jsdom
 */

const fs   = require('fs');
const path = require('path');

const scriptSrc = fs.readFileSync(path.join(__dirname, '../script.js'), 'utf8');

// ── DOM Setup ────────────────────────────────────────────────────────

beforeAll(() => {
  // Provide all DOM elements the script references
  document.body.innerHTML = `
    <form id="usernameForm">
      <input id="usernameInput" type="text" />
      <div id="usernameError"></div>
      <div id="usernameSuccess"></div>
    </form>
    <tbody id="monthRows"></tbody>
    <td id="totalIncome"></td>
    <td id="totalExpense"></td>
    <td id="totalNet"></td>
  `;

  // Chart.js is not available in the test environment; stub it out
  window.Chart = jest.fn(() => ({
    data: { datasets: [{}, {}] },
    update: jest.fn(),
  }));

  // Run in the jsdom window context so all top-level declarations become globals
  window.eval(scriptSrc);

  // Build the table rows so income-N / expense-N / net-N elements exist
  window.buildTable();
});

// Reset per-month data and input values before each test
beforeEach(() => {
  for (let i = 0; i < 12; i++) {
    document.getElementById(`income-${i}`).value  = '0';
    document.getElementById(`expense-${i}`).value = '0';
    data[i].income  = 0;
    data[i].expense = 0;
  }
});

// ── validateUsername ─────────────────────────────────────────────────

describe('validateUsername', () => {
  function getInput() {
    return document.getElementById('usernameInput');
  }

  test('marks valid when all rules are satisfied', () => {
    const input = getInput();
    input.value = 'Hello1!';
    validateUsername(input);
    expect(input.classList.contains('is-valid')).toBe(true);
    expect(input.classList.contains('is-invalid')).toBe(false);
    expect(document.getElementById('usernameError').textContent).toBe('');
  });

  test('marks invalid when value is too short', () => {
    const input = getInput();
    input.value = 'Hi1!';
    validateUsername(input);
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(document.getElementById('usernameError').textContent).toMatch(/5 characters/);
  });

  test('marks invalid when no uppercase letter', () => {
    const input = getInput();
    input.value = 'hello1!';
    validateUsername(input);
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(document.getElementById('usernameError').textContent).toMatch(/uppercase/);
  });

  test('marks invalid when no number', () => {
    const input = getInput();
    input.value = 'Hello!';
    validateUsername(input);
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(document.getElementById('usernameError').textContent).toMatch(/number/);
  });

  test('marks invalid when no special character', () => {
    const input = getInput();
    input.value = 'Hello1';
    validateUsername(input);
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(document.getElementById('usernameError').textContent).toMatch(/special/);
  });

  test('reports all missing requirements at once', () => {
    const input = getInput();
    input.value = 'hi';
    validateUsername(input);
    const error = document.getElementById('usernameError').textContent;
    expect(error).toMatch(/5 characters/);
    expect(error).toMatch(/uppercase/);
    expect(error).toMatch(/number/);
    expect(error).toMatch(/special/);
  });
});

// ── submitUsername ───────────────────────────────────────────────────

describe('submitUsername', () => {
  test('shows success message when username is valid', () => {
    const input = document.getElementById('usernameInput');
    input.value = 'Admin1@';
    const event = { preventDefault: jest.fn() };
    submitUsername(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(document.getElementById('usernameSuccess').textContent).toMatch(/Admin1@/);
  });

  test('clears success message when username is invalid', () => {
    const input = document.getElementById('usernameInput');
    input.value = 'bad';
    const event = { preventDefault: jest.fn() };
    submitUsername(event);
    expect(document.getElementById('usernameSuccess').textContent).toBe('');
  });
});

// ── updateRow — net cell value and CSS class ─────────────────────────

describe('updateRow', () => {
  test('calculates a positive net and applies net-positive class', () => {
    document.getElementById('income-0').value  = '1000';
    document.getElementById('expense-0').value = '400';
    updateRow(0);
    const cell = document.getElementById('net-0');
    expect(cell.textContent).toBe('$600.00');
    expect(cell.className).toBe('net-positive');
  });

  test('calculates a negative net and applies net-negative class', () => {
    document.getElementById('income-1').value  = '300';
    document.getElementById('expense-1').value = '500';
    updateRow(1);
    const cell = document.getElementById('net-1');
    expect(cell.textContent).toBe('-$200.00');
    expect(cell.className).toBe('net-negative');
  });

  test('shows zero net and applies net-neutral class', () => {
    document.getElementById('income-2').value  = '250';
    document.getElementById('expense-2').value = '250';
    updateRow(2);
    const cell = document.getElementById('net-2');
    expect(cell.textContent).toBe('$0.00');
    expect(cell.className).toBe('net-neutral');
  });

  test('treats negative input values as zero', () => {
    document.getElementById('income-3').value  = '-500';
    document.getElementById('expense-3').value = '0';
    updateRow(3);
    const cell = document.getElementById('net-3');
    expect(cell.textContent).toBe('$0.00');
    expect(cell.className).toBe('net-neutral');
  });

  test('treats empty inputs as zero', () => {
    document.getElementById('income-4').value  = '';
    document.getElementById('expense-4').value = '';
    updateRow(4);
    expect(document.getElementById('net-4').textContent).toBe('$0.00');
  });
});

// ── updateTotals ─────────────────────────────────────────────────────

describe('updateTotals', () => {
  test('sums income, expense, and net across all months', () => {
    // Jan: income 1000, expense 400  → net +600
    document.getElementById('income-0').value  = '1000';
    document.getElementById('expense-0').value = '400';
    updateRow(0);

    // Feb: income 500, expense 800  → net -300
    document.getElementById('income-1').value  = '500';
    document.getElementById('expense-1').value = '800';
    updateRow(1);

    updateTotals();

    expect(document.getElementById('totalIncome').textContent).toBe('$1,500.00');
    expect(document.getElementById('totalExpense').textContent).toBe('$1,200.00');
    expect(document.getElementById('totalNet').textContent).toBe('$300.00');
    expect(document.getElementById('totalNet').className).toBe('net-positive');
  });

  test('applies net-negative class on totalNet when expenses exceed income', () => {
    document.getElementById('income-0').value  = '100';
    document.getElementById('expense-0').value = '900';
    updateRow(0);

    updateTotals();

    expect(document.getElementById('totalNet').className).toBe('net-negative');
  });

  test('applies net-neutral class when income equals total expenses', () => {
    document.getElementById('income-0').value  = '500';
    document.getElementById('expense-0').value = '500';
    updateRow(0);

    updateTotals();

    expect(document.getElementById('totalNet').className).toBe('net-neutral');
  });
});
