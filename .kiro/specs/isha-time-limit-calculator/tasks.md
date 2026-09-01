# Implementation Plan: Isha Time Limit Calculator

## Overview

Build a self-contained, three-file (index.html, css/style.css, js/script.js) web application that computes the Isha prayer time limit using the half-night formula. The implementation follows strict MVC separation: pure calculation functions in script.js, semantic HTML structure in index.html, and mobile-first responsive styles in style.css. All calculation logic is isolated in pure functions to support property-based and unit testing.

## Tasks

- [x] 1. Create project file structure
  - Create `index.html`, `css/style.css`, and `js/script.js` as empty files in the correct paths
  - Ensure no additional files or directories are created beyond these three
  - _Requirements: 7.1, 7.2_

- [x] 2. Implement pure calculation functions in `js/script.js`
  - [x] 2.1 Implement `parseTime(hhMm)` and `formatTime(totalMinutes)`
    - `parseTime`: split on ":", return `hours * 60 + minutes` as integer
    - `formatTime`: pad hours and minutes to two digits, return `"HH:MM"` string
    - Expose both on a plain `Calculator` namespace object for testability
    - _Requirements: 3.1, 4.4_



  - [x] 2.3 Implement `validateTime(value)`
    - Return `true` if value matches `/^([01]\d|2[0-3]):([0-5]\d)$/`, `false` otherwise
    - Must return `false` for empty string and whitespace-only strings
    - _Requirements: 2.1, 2.2, 2.3, 2.4_



  - [x] 2.5 Implement `computeNightInterval(maghribMin, fajrMin)`
    - Return `(fajrMin + 1440) - maghribMin`
    - _Requirements: 3.1, 3.2, 3.3, 3.4_



  - [x] 2.7 Implement `computeHalfNight(nightInterval)`
    - Return `Math.floor(nightInterval / 2)`
    - _Requirements: 4.1, 6.2_



  - [x] 2.9 Implement `computeIshaLimit(maghribMin, halfNight)`
    - Return `(maghribMin + halfNight) % 1440`
    - _Requirements: 4.2, 4.3, 4.4_



  - [x] 2.11 Implement `formatDuration(totalMinutes)`
    - Return `"Xh Ym"` string, e.g. `630 → "10h 30m"`, `45 → "0h 45m"`
    - _Requirements: 5.6, 5.7_



- [x] 3. Checkpoint — Ensure all pure function tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Build the HTML structure in `index.html`
  - [x] 4.1 Implement the full semantic HTML skeleton
    - Add `<form id="calculator-form" novalidate>` with fields for Maghrib, Fajr, and optional location
    - Each time field: `<label>`, `<input type="time">`, and `<span class="error" role="alert">` error span
    - Location field: `<label>`, `<input type="text">`, hint `<span>` linked via `aria-describedby`
    - Add `<button type="submit">Calculate</button>`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 8.1, 8.5_

  - [x] 4.2 Implement the result section and detail panel
    - Add `<section id="result" hidden aria-live="polite">` containing result display elements
    - Include `#result-isha` (primary result), `#result-maghrib`, `#result-fajr`, `#result-location`
    - Add toggle button `#toggle-details` with `aria-expanded="false"` and `aria-controls="detail-panel"`
    - Add `<div id="detail-panel" hidden>` with `#result-night-interval` and `#result-half-night`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

- [x] 5. Implement DOM controller layer in `js/script.js`
  - [x] 5.1 Implement `clearErrors()` and `renderErrors(errors)`
    - `clearErrors`: clear all error span text content and hide them
    - `renderErrors`: write error messages into the corresponding `<span role="alert">` elements adjacent to each input; show each non-empty error span
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [x] 5.2 Implement `renderResult(result)`
    - Populate `#result-isha`, `#result-maghrib`, `#result-fajr`, `#result-location`, `#result-night-interval`, `#result-half-night` from the `CalculationResult` object
    - Remove the `hidden` attribute from `#result` to make the section visible
    - Conditionally show/hide `#result-location` based on whether location is non-empty
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.6, 5.7_

  - [x] 5.3 Implement `toggleDetails()`
    - Toggle `hidden` attribute on `#detail-panel`
    - Toggle `aria-expanded` between `"true"` and `"false"` on `#toggle-details`
    - Update button text between `"Show details"` and `"Hide details"`
    - _Requirements: 5.5, 5.8, 8.2_

  - [x] 5.4 Implement `handleSubmit(event)` and wire the form
    - Prevent default form submission
    - Call `clearErrors()`, read input values, call `validateTime()` on each
    - On validation failure: call `renderErrors()`, return without computing
    - On success: run the full calculation pipeline, build a `CalculationResult` object, call `renderResult()`
    - Add defensive check: if `nightInterval <= 0`, call `renderErrors()` with the invalid-interval message and return
    - Wire `handleSubmit` to `calculator-form`'s `submit` event and `toggleDetails` to `#toggle-details`'s `click` event
    - _Requirements: 2.1, 2.2, 2.5, 3.1, 3.4, 4.1, 4.2, 4.3, 6.3_

- [x] 6. Checkpoint — Verify form submission, validation, and result display work end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement styles in `css/style.css`
  - [x] 7.1 Implement base layout and typography
    - Mobile-first single-column flexbox layout, `max-width: 480px`, centered
    - System font stack; large bold display for `#result-isha` (primary result)
    - Base styles written for 320px minimum width; no layout changes needed above 480px
    - _Requirements: 8.3_

  - [x] 7.2 Implement color, contrast, and interactive states
    - Choose accent color for primary result and submit button
    - Verify all foreground/background color pairs meet WCAG 2.1 AA contrast ratio ≥ 4.5:1 for normal text
    - Style error messages in a visually distinct color (also WCAG AA compliant)
    - Style `:focus-visible` outlines for keyboard navigation on all interactive elements
    - _Requirements: 8.2, 8.4_

  - [x] 7.3 Implement detail panel show/hide CSS
    - Detail panel hidden via `display: none` when `hidden` attribute is present
    - Ensure no horizontal overflow at 320px screen width
    - _Requirements: 5.8, 8.3_

- [x] 8. Final checkpoint — Ensure all tests pass and accessibility requirements are met
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- The `Calculator` namespace pattern in `js/script.js` keeps pure functions accessible to a test harness without a module bundler
- Property-based tests require **fast-check** (`npm install --save-dev fast-check`) — tests can run in Node with a minimal Jest or Vitest setup
- Unit test examples from the design's Testing Strategy table should be co-located with property tests
- Checkpoints ensure incremental validation after each major layer is complete

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "2.3", "2.5", "2.7", "2.9", "2.11"] },
    { "id": 2, "tasks": ["2.2", "2.4", "2.6", "2.8", "2.10", "2.12"] },
    { "id": 3, "tasks": ["4.1", "4.2"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 5, "tasks": ["5.4"] },
    { "id": 6, "tasks": ["7.1", "7.2", "7.3"] }
  ]
}
```
