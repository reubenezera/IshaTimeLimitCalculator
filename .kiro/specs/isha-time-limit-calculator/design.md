# Design Document: Isha Time Limit Calculator

## Overview

The Isha Time Limit Calculator is a self-contained, single-page web application that computes the latest recommended time to perform the Isha prayer. It runs entirely in the browser with no server, no build tools, and no external dependencies — just three static files (`index.html`, `css/style.css`, `js/script.js`).

The core formula is:

```
Night_Interval = (Fajr_minutes + 1440) - Maghrib_minutes
Half_Night     = floor(Night_Interval / 2)
Isha_Limit     = Maghrib_minutes + Half_Night   (mod 1440, formatted as HH:MM)
```

Fajr is always treated as the following calendar day, so `1440` (the number of minutes in a day) is always added to the Fajr value before subtraction. This guarantees `Night_Interval` is always a positive integer.

The UI is minimal and mobile-first: two required time inputs, one optional location field, a calculate button, a prominent result display, and a collapsible detail panel. All accessibility requirements (semantic HTML, keyboard navigation, WCAG 2.1 AA contrast) are met through careful HTML structure rather than JavaScript workarounds.

---

## Architecture

The application follows a strict **Model → View → Controller** separation within a single JavaScript file.

```
index.html          – Markup, semantic structure, accessibility attributes
css/style.css       – Layout, typography, color, responsive breakpoints
js/script.js        – Pure calculation functions + DOM event wiring
```

```mermaid
flowchart TD
    A[User fills form] --> B[Submit event]
    B --> C[readInputs\nDOM layer]
    C --> D{validateInputs\npure function}
    D -- invalid --> E[renderErrors\nDOM layer]
    D -- valid --> F[parseTime\npure function]
    F --> G[computeNightInterval\npure function]
    G --> H[computeHalfNight\npure function]
    H --> I[computeIshaLimit\npure function]
    I --> J[renderResult\nDOM layer]
    J --> K[toggleDetails\nDOM layer]
```

**Key architectural decisions:**

- **Pure functions for all calculation logic.** Every math step (`parseTime`, `computeNightInterval`, `computeHalfNight`, `computeIshaLimit`, `formatMinutes`, `formatTime`) takes plain values and returns plain values. No DOM access inside these functions. This makes them trivially testable and reusable.
- **Single source of truth.** After a successful calculation, the result object is produced once and passed to dedicated render functions. There is no scattered state in the DOM.
- **No framework.** Plain event listeners and `document.querySelector`. The application is small enough that a framework would add complexity without benefit.

---

## Components and Interfaces

### Calculation Module (pure functions in `js/script.js`)

These functions contain zero DOM access and are exported-by-convention at the top of the file (or wrapped in a plain object/namespace for easy testing).

#### `parseTime(hhMm: string): number`
Converts a validated `HH:MM` string to total minutes from midnight.
- Input: `"19:45"` → Output: `1185`
- Input: `"05:30"` → Output: `330`

#### `validateTime(value: string): boolean`
Returns `true` if `value` matches the pattern `/^([01]\d|2[0-3]):([0-5]\d)$/`.

#### `computeNightInterval(maghribMin: number, fajrMin: number): number`
```
return (fajrMin + 1440) - maghribMin
```
Always positive because Fajr is treated as next-day. Returns a positive integer.

#### `computeHalfNight(nightInterval: number): number`
```
return Math.floor(nightInterval / 2)
```

#### `computeIshaLimit(maghribMin: number, halfNight: number): number`
```
return (maghribMin + halfNight) % 1440
```
The modulo handles midnight wrap-around.

#### `formatTime(totalMinutes: number): string`
Converts total minutes back to `HH:MM` with zero-padding.
- Input: `1245` → Output: `"20:45"`
- Input: `1` → Output: `"00:01"`
- Input: `0` → Output: `"00:00"`

#### `formatDuration(totalMinutes: number): string`
Converts a duration in minutes to a human-readable string.
- Input: `630` → Output: `"10h 30m"`
- Input: `75` → Output: `"1h 15m"`
- Input: `45` → Output: `"0h 45m"`

---

### DOM / Controller Layer (in `js/script.js`)

These functions interact with the DOM and call the pure calculation functions.

#### `handleSubmit(event: Event): void`
Main entry point wired to the form's `submit` event.
1. Calls `clearErrors()`
2. Reads input values
3. Validates with `validateTime()`; on failure, calls `renderErrors()` and returns
4. Calls calculation chain
5. Calls `renderResult(result)`

#### `renderErrors(errors: ErrorMap): void`
Writes error messages into the pre-existing `<span role="alert">` elements adjacent to each input. Shows/hides the error container.

#### `renderResult(result: CalculationResult): void`
Populates the result section's DOM elements and makes the section visible.

#### `toggleDetails(): void`
Wired to the "Show details / Hide details" button. Toggles `aria-expanded` and the CSS class that shows/hides the Detail_Panel.

#### `clearErrors(): void`
Resets all error messages and hides the error container.

---

### HTML Structure (`index.html`)

```
<main>
  <h1>Isha Time Limit Calculator</h1>
  <form id="calculator-form" novalidate>
    <div class="field">
      <label for="maghrib">Maghrib time</label>
      <input type="time" id="maghrib" name="maghrib" required>
      <span class="error" role="alert" id="maghrib-error"></span>
    </div>
    <div class="field">
      <label for="fajr">Next Fajr time</label>
      <input type="time" id="fajr" name="fajr" required>
      <span class="error" role="alert" id="fajr-error"></span>
    </div>
    <div class="field">
      <label for="location">Location (optional)</label>
      <input type="text" id="location" name="location"
             aria-describedby="location-hint">
      <span class="hint" id="location-hint">Displayed with the result only</span>
    </div>
    <button type="submit">Calculate</button>
  </form>

  <section id="result" hidden aria-live="polite">
    <p id="result-location"></p>
    <p class="result-label">Isha limit</p>
    <p id="result-isha" class="result-primary"></p>
    <p id="result-maghrib"></p>
    <p id="result-fajr"></p>
    <button id="toggle-details" aria-expanded="false"
            aria-controls="detail-panel">Show details</button>
    <div id="detail-panel" hidden>
      <p id="result-night-interval"></p>
      <p id="result-half-night"></p>
    </div>
  </section>
</main>
```

Using `type="time"` for the time inputs provides native browser validation UI and consistent HH:MM formatting on supporting browsers, while the JavaScript validation layer handles all browsers uniformly.

---

### CSS Structure (`css/style.css`)

- **Layout**: Single-column flexbox layout, max-width 480px, centered.
- **Breakpoints**: Base styles target 320px. No layout changes needed above 480px — the form is narrow by design.
- **Typography**: System font stack. Large, bold display for `#result-isha` (the primary result).
- **Color**: A single accent color for the primary result and button. Background/foreground combinations verified for WCAG 2.1 AA (≥ 4.5:1 contrast ratio).
- **Detail panel**: Hidden via `display: none` controlled by a CSS class, toggled by JavaScript.

---

## Data Models

### Input Values (read from DOM)

| Field        | Type   | Validation                          |
|--------------|--------|-------------------------------------|
| `maghrib`    | string | Required, `/^([01]\d|2[0-3]):([0-5]\d)$/` |
| `fajr`       | string | Required, `/^([01]\d|2[0-3]):([0-5]\d)$/` |
| `location`   | string | Optional, no validation             |

### Intermediate / Computed Values

| Name              | Type   | Unit    | Description                                      |
|-------------------|--------|---------|--------------------------------------------------|
| `maghribMin`      | number | minutes | `parseTime(maghrib)` — minutes from midnight     |
| `fajrMin`         | number | minutes | `parseTime(fajr)` — minutes from midnight        |
| `nightInterval`   | number | minutes | `(fajrMin + 1440) − maghribMin`; always positive |
| `halfNight`       | number | minutes | `floor(nightInterval / 2)`                       |
| `ishaLimitMin`    | number | minutes | `(maghribMin + halfNight) % 1440`                |

### `CalculationResult` Object

```js
{
  ishaLimit:     string,  // HH:MM — the primary result
  maghrib:       string,  // HH:MM — echoed from input
  fajr:          string,  // HH:MM — echoed from input
  location:      string,  // may be empty string
  nightInterval: string,  // e.g. "10h 30m"
  halfNight:     string,  // e.g. "5h 15m"
}
```

### `ErrorMap` Object

```js
{
  maghrib?: string,  // error message or undefined
  fajr?:    string,  // error message or undefined
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Night interval is always positive

*For any* valid Maghrib time and Fajr time expressed as total minutes from midnight (0–1439), `computeNightInterval` SHALL return a strictly positive integer. Because Fajr is always offset by 1440 minutes (next-day semantics), the result is in the range [1, 2879].

**Validates: Requirements 3.2, 3.3, 3.4, 6.1, 6.3**

---

### Property 2: Floor truncation of Half_Night

*For any* positive integer Night_Interval, `computeHalfNight` SHALL return `Math.floor(Night_Interval / 2)`, meaning the result is always a non-negative integer and never exceeds `Night_Interval`.

**Validates: Requirements 4.1, 6.2**

---

### Property 3: Isha limit stays within a valid 24-hour clock

*For any* valid Maghrib time in minutes and any Half_Night value, `computeIshaLimit` SHALL return a value in the range [0, 1439] — a valid minute-of-day value that can be formatted as a legal HH:MM time.

**Validates: Requirements 4.2, 4.3, 4.4**

---

### Property 4: formatTime round-trip

*For any* total-minutes value in [0, 1439], `parseTime(formatTime(m))` SHALL equal `m`. That is, formatting a minute value to HH:MM and immediately parsing it back produces the original value.

**Validates: Requirements 4.4, 3.1**

---

### Property 5: Deterministic output for identical inputs

*For any* valid Maghrib and Fajr pair, calling the full calculation pipeline twice with the same inputs SHALL produce identical `ishaLimit`, `nightInterval`, and `halfNight` values. The function is pure and has no side effects.

**Validates: Requirements 4.5**

---

### Property 6: Whitespace-only inputs fail validation

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), `validateTime` SHALL return `false`, ensuring such strings never reach the calculation layer and no result is shown.

**Validates: Requirements 2.1, 2.2, 2.5**

---

### Property 7: Invalid HH:MM patterns fail validation

*For any* string that does not match the pattern `HH:MM` with hours 00–23 and minutes 00–59, `validateTime` SHALL return `false`.

**Validates: Requirements 2.3, 2.4**

---

### Property 8: Valid HH:MM patterns pass validation

*For any* string of the form `HH:MM` where HH is 00–23 and MM is 00–59, `validateTime` SHALL return `true`.

**Validates: Requirements 1.1, 1.2, 2.3, 2.4**

---

## Error Handling

| Condition | Detection | Response |
|---|---|---|
| Empty Maghrib field | `value.trim() === ""` | Error adjacent to Maghrib input: "Maghrib time is required." |
| Empty Fajr field | `value.trim() === ""` | Error adjacent to Fajr input: "Next Fajr time is required." |
| Invalid Maghrib format | `!validateTime(value)` | Error adjacent to Maghrib input: "Enter a valid time (HH:MM, 00–23 hours)." |
| Invalid Fajr format | `!validateTime(value)` | Error adjacent to Fajr input: "Enter a valid time (HH:MM, 00–23 hours)." |
| Night_Interval ≤ 0 (defensive) | `nightInterval <= 0` | Error shown, result section hidden. Message: "Night interval is invalid. Check your inputs." |

All errors are rendered into `<span role="alert">` elements so screen readers announce them immediately. The result section remains hidden (`hidden` attribute) until a valid calculation completes.

No silent failures: if an unexpected state is reached (e.g., `NaN` from parsing), the defensive `nightInterval <= 0` check catches it before the result is displayed.

---

## Testing Strategy

### Unit Tests (example-based)

The pure calculation functions in `js/script.js` are the primary unit-test target. Since this is a Vanilla JS project with no build tool, tests can be written using a lightweight in-browser or Node-compatible test harness (e.g., the browser's `console.assert` for smoke testing, or a small Jest setup for CI).

**Key example-based unit tests:**

| Function | Input | Expected Output |
|---|---|---|
| `parseTime` | `"00:00"` | `0` |
| `parseTime` | `"23:59"` | `1439` |
| `parseTime` | `"19:45"` | `1185` |
| `formatTime` | `0` | `"00:00"` |
| `formatTime` | `1439` | `"23:59"` |
| `formatTime` | `61` | `"01:01"` |
| `computeNightInterval` | `maghrib=1185, fajr=330` | `585` (`(330+1440)−1185`) |
| `computeNightInterval` | `maghrib=1439, fajr=1` | `2` (`(1+1440)−1439`) |
| `computeHalfNight` | `585` | `292` |
| `computeHalfNight` | `631` | `315` (floor of 315.5) |
| `computeIshaLimit` | `maghrib=1185, halfNight=292` | `1477 % 1440 = 37` → `"00:37"` |
| `computeIshaLimit` | `maghrib=1185, halfNight=100` | `1285` → `"21:25"` |
| `validateTime` | `"23:59"` | `true` |
| `validateTime` | `"24:00"` | `false` |
| `validateTime` | `"9:5"` | `false` |
| `validateTime` | `""` | `false` |
| `formatDuration` | `630` | `"10h 30m"` |
| `formatDuration` | `45` | `"0h 45m"` |

### Property-Based Tests

The pure functions are well-suited to property-based testing. The recommended library is **fast-check** (JavaScript), configured with a minimum of 100 iterations per property.

Each test should be tagged:
```
// Feature: isha-time-limit-calculator, Property N: <property text>
```

| Property | Test Strategy |
|---|---|
| **P1** Night interval always positive | Generate `maghrib` and `fajr` as integers in [0, 1439]. Assert `computeNightInterval(m, f) > 0` for all pairs. |
| **P2** Half_Night floor truncation | Generate positive integers `n`. Assert `computeHalfNight(n) === Math.floor(n / 2)` and result is a non-negative integer. |
| **P3** Isha limit in valid range | Generate `maghrib` in [0, 1439] and `halfNight` in [0, 2879]. Assert `0 <= computeIshaLimit(m, h) <= 1439`. |
| **P4** formatTime round-trip | Generate integers in [0, 1439]. Assert `parseTime(formatTime(m)) === m`. |
| **P5** Deterministic output | Generate valid `maghrib`/`fajr` pairs. Run the pipeline twice. Assert all output fields are identical. |
| **P6** Whitespace fails validation | Generate strings of spaces/tabs. Assert `validateTime(s) === false`. |
| **P7** Invalid patterns fail validation | Generate strings that don't match HH:MM. Assert `validateTime(s) === false`. |
| **P8** Valid patterns pass validation | Generate valid HH:MM strings (hours 00–23, minutes 00–59). Assert `validateTime(s) === true`. |

### Integration / Accessibility Tests

- Manual keyboard-navigation walkthrough: Tab through all fields, submit with Enter, toggle details with Space/Enter.
- WAVE or axe browser extension to verify no accessibility violations on the rendered page.
- Resize browser to 320px width to verify no horizontal overflow.
- Colour contrast check: run the chosen foreground/background values through a WCAG contrast checker before finalising the stylesheet.
