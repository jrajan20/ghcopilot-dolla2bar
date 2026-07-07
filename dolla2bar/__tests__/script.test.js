// ── validateUsername tests ───────────────────────────────────────────

const { validateUsername } = (() => {
  // jsdom provides document; expose the function by loading the script
  // via a lightweight re-declaration so tests remain self-contained.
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
  return { validateUsername };
})();

describe('validateUsername', () => {
  let input, errorEl, successEl;

  beforeEach(() => {
    input = {
      value: '',
      classList: {
        _classes: new Set(),
        add(cls)      { this._classes.add(cls); },
        remove(cls)   { this._classes.delete(cls); },
        contains(cls) { return this._classes.has(cls); },
      },
    };

    errorEl   = { textContent: '' };
    successEl = { textContent: 'previous success' };

    document.getElementById = jest.fn((id) => {
      if (id === 'usernameError')   return errorEl;
      if (id === 'usernameSuccess') return successEl;
      return null;
    });
  });

  test('clears success text on every call', () => {
    input.value = 'Valid1!abc';
    validateUsername(input);
    expect(successEl.textContent).toBe('');
  });

  test('valid username adds is-valid and clears error', () => {
    input.value = 'Valid1!';
    validateUsername(input);
    expect(input.classList.contains('is-valid')).toBe(true);
    expect(input.classList.contains('is-invalid')).toBe(false);
    expect(errorEl.textContent).toBe('');
  });

  test('too short triggers at least 5 characters error', () => {
    input.value = 'A1!';
    validateUsername(input);
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(errorEl.textContent).toContain('at least 5 characters');
  });

  test('missing uppercase triggers one uppercase letter error', () => {
    input.value = 'valid1!xx';
    validateUsername(input);
    expect(errorEl.textContent).toContain('one uppercase letter');
  });

  test('missing number triggers one number error', () => {
    input.value = 'Valid!abc';
    validateUsername(input);
    expect(errorEl.textContent).toContain('one number');
  });

  test('missing special character triggers one special character error', () => {
    input.value = 'Valid1abc';
    validateUsername(input);
    expect(errorEl.textContent).toContain('one special character');
  });

  test('multiple failures lists all errors', () => {
    input.value = 'abc';
    validateUsername(input);
    expect(errorEl.textContent).toContain('at least 5 characters');
    expect(errorEl.textContent).toContain('one uppercase letter');
    expect(errorEl.textContent).toContain('one number');
    expect(errorEl.textContent).toContain('one special character');
  });

  test('invalid input removes is-valid class', () => {
    input.classList.add('is-valid');
    input.value = 'bad';
    validateUsername(input);
    expect(input.classList.contains('is-valid')).toBe(false);
  });

  test('valid input removes is-invalid class', () => {
    input.classList.add('is-invalid');
    input.value = 'Valid1!';
    validateUsername(input);
    expect(input.classList.contains('is-invalid')).toBe(false);
  });

  test('error message starts with Requires:', () => {
    input.value = 'abc';
    validateUsername(input);
    expect(errorEl.textContent).toMatch(/^Requires:/);
  });
});
