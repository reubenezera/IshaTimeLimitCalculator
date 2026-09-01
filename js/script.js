// Isha Time Limit Calculator
// Calculator namespace — pure calculation functions (no DOM access)
const Calculator = {};

/**
 * Computes Half_Night as the floor of nightInterval divided by 2.
 * Requirements: 4.1, 6.2
 *
 * @param {number} nightInterval - The night interval in whole minutes (positive integer)
 * @returns {number} Math.floor(nightInterval / 2)
 */
Calculator.computeHalfNight = function(nightInterval) {
  return Math.floor(nightInterval / 2);
};

/**
 * Computes Isha_Limit as Maghrib time plus Half_Night, modulo 1440 to handle
 * midnight wrap-around.
 * Requirements: 4.2, 4.3, 4.4
 *
 * @param {number} maghribMin - Maghrib time in minutes from midnight (0–1439)
 * @param {number} halfNight  - Half_Night in minutes
 * @returns {number} (maghribMin + halfNight) % 1440 — a valid minute-of-day value
 */
Calculator.computeIshaLimit = function(maghribMin, halfNight) {
  return (maghribMin + halfNight) % 1440;
};

/**
 * Returns true if value is a valid 24-hour HH:MM time string, false otherwise.
 * Empty strings and whitespace-only strings return false because they do not
 * match the required pattern.
 * Requirements: 2.1, 2.2, 2.3, 2.4
 *
 * @param {string} value - The string to validate
 * @returns {boolean} true if value matches /^([01]\d|2[0-3]):([0-5]\d)$/, false otherwise
 */
Calculator.validateTime = function(value) {
  if (typeof value !== 'string') return false;
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
};

/**
 * Converts a duration in whole minutes to a human-readable "Xh Ym" string.
 * Requirements: 5.6, 5.7
 *
 * @param {number} totalMinutes - Duration in whole minutes (non-negative integer)
 * @returns {string} e.g. 630 → "10h 30m", 75 → "1h 15m", 45 → "0h 45m"
 */
Calculator.formatDuration = function(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours + 'h ' + minutes + 'm';
};

/**
 * Converts a validated HH:MM string to total minutes from midnight.
 * Requirements: 3.1, 4.4
 *
 * @param {string} hhMm - A time string in "HH:MM" format
 * @returns {number} Total minutes from midnight (0–1439)
 */
Calculator.parseTime = function(hhMm) {
  const parts = hhMm.split(':');
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  return hours * 60 + minutes;
};

/**
 * Converts total minutes from midnight to a zero-padded HH:MM string.
 * Requirements: 3.1, 4.4
 *
 * @param {number} totalMinutes - Minutes from midnight (0–1439)
 * @returns {string} Zero-padded time string e.g. "00:00", "23:59", "01:01"
 */
Calculator.formatTime = function(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return hh + ':' + mm;
};

/**
 * Computes Night_Interval as (fajrMin + 1440) - maghribMin.
 * Fajr is always treated as next-day, so 1440 is always added, guaranteeing
 * a strictly positive result for any valid minute-of-day inputs.
 * Requirements: 3.1, 3.2, 3.3, 3.4
 *
 * @param {number} maghribMin - Maghrib time in minutes from midnight (0–1439)
 * @param {number} fajrMin    - Fajr time in minutes from midnight (0–1439)
 * @returns {number} Night interval in minutes (always positive, range 1–2879)
 */
Calculator.computeNightInterval = function(maghribMin, fajrMin) {
  return (fajrMin + 1440) - maghribMin;
};

// --- DOM / Controller Layer ---

/**
 * Clears all error span text content and hides them.
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
function clearErrors() {
  ['maghrib-error', 'fajr-error'].forEach(function(id) {
    const el = document.getElementById(id);
    el.textContent = '';
    el.hidden = true;
  });
}

/**
 * Writes error messages into the corresponding <span role="alert"> elements
 * adjacent to each input, and makes each non-empty error span visible.
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 *
 * @param {Object} errors - ErrorMap object
 * @param {string} [errors.maghrib] - Error message for Maghrib field, or undefined
 * @param {string} [errors.fajr]    - Error message for Fajr field, or undefined
 */
function renderErrors(errors) {
  if (errors.maghrib) {
    const el = document.getElementById('maghrib-error');
    el.textContent = errors.maghrib;
    el.hidden = false;
  }
  if (errors.fajr) {
    const el = document.getElementById('fajr-error');
    el.textContent = errors.fajr;
    el.hidden = false;
  }
}

/**
 * Toggles the detail panel visibility, the aria-expanded state on the toggle
 * button, and the button's text label between "Show details" and "Hide details".
 * Requirements: 5.5, 5.8, 8.2
 */
function toggleDetails() {
  const panel = document.getElementById('detail-panel');
  const btn = document.getElementById('toggle-details');
  const isExpanded = btn.getAttribute('aria-expanded') === 'true';

  if (isExpanded) {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Show details';
  } else {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.textContent = 'Hide details';
  }
}

/**
 * Populates the result section with computed values and makes it visible.
 * Conditionally shows or hides the location paragraph based on whether
 * the location string is non-empty.
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.6, 5.7
 *
 * @param {Object} result - A CalculationResult object
 * @param {string} result.ishaLimit     - HH:MM — the primary result
 * @param {string} result.maghrib       - HH:MM — echoed from input
 * @param {string} result.fajr          - HH:MM — echoed from input
 * @param {string} result.location      - Location string, may be empty
 * @param {string} result.nightInterval - Human-readable duration, e.g. "10h 30m"
 * @param {string} result.halfNight     - Human-readable duration, e.g. "5h 15m"
 */
function renderResult(result) {
  document.getElementById('result-isha').textContent = result.ishaLimit;
  document.getElementById('result-maghrib').textContent = 'Maghrib: ' + result.maghrib;
  document.getElementById('result-fajr').textContent = 'Next Fajr: ' + result.fajr;
  document.getElementById('result-night-interval').textContent = 'Night interval: ' + result.nightInterval;
  document.getElementById('result-half-night').textContent = 'Half night: ' + result.halfNight;

  const locationEl = document.getElementById('result-location');
  if (result.location) {
    locationEl.textContent = result.location;
    locationEl.hidden = false;
  } else {
    locationEl.textContent = '';
    locationEl.hidden = true;
  }

  document.getElementById('result').removeAttribute('hidden');
}

/**
 * Handles the calculator form submit event.
 * Validates inputs, runs the calculation pipeline, and renders the result.
 * Requirements: 2.1, 2.2, 2.5, 3.1, 3.4, 4.1, 4.2, 4.3, 6.3
 *
 * @param {Event} event - The form submit event
 */
function handleSubmit(event) {
  event.preventDefault();
  clearErrors();

  const maghrib = document.getElementById('maghrib').value;
  const fajr = document.getElementById('fajr').value;
  const location = document.getElementById('location').value;

  const errors = {};

  // Validate Maghrib
  if (!maghrib) {
    errors.maghrib = 'Maghrib time is required.';
  } else if (!Calculator.validateTime(maghrib)) {
    errors.maghrib = 'Enter a valid time (HH:MM, 00\u201323 hours).';
  }

  // Validate Fajr
  if (!fajr) {
    errors.fajr = 'Next Fajr time is required.';
  } else if (!Calculator.validateTime(fajr)) {
    errors.fajr = 'Enter a valid time (HH:MM, 00\u201323 hours).';
  }

  if (errors.maghrib || errors.fajr) {
    renderErrors(errors);
    return;
  }

  // Calculation pipeline
  const maghribMin = Calculator.parseTime(maghrib);
  const fajrMin = Calculator.parseTime(fajr);
  const nightInterval = Calculator.computeNightInterval(maghribMin, fajrMin);

  if (nightInterval <= 0) {
    renderErrors({ maghrib: 'Night interval is invalid. Check your inputs.' });
    return;
  }

  const halfNight = Calculator.computeHalfNight(nightInterval);
  const ishaLimitMin = Calculator.computeIshaLimit(maghribMin, halfNight);

  const result = {
    ishaLimit: Calculator.formatTime(ishaLimitMin),
    maghrib: maghrib,
    fajr: fajr,
    location: location,
    nightInterval: Calculator.formatDuration(nightInterval),
    halfNight: Calculator.formatDuration(halfNight),
  };

  renderResult(result);
}

// Event wiring
document.getElementById('calculator-form').addEventListener('submit', handleSubmit);
document.getElementById('toggle-details').addEventListener('click', toggleDetails);
