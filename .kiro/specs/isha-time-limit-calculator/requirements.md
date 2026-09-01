# Requirements Document

## Introduction

The Isha Time Limit Calculator is a simple, self-contained web application that estimates the latest time to perform the Isha prayer. It uses a single, deterministic formula: the midpoint between the current day's Maghrib prayer time and the following day's Fajr prayer time. The application accepts two time inputs, performs the calculation entirely in the browser using Vanilla JavaScript, and displays the result alongside optional intermediate calculation details.

## Glossary

- **Calculator**: The client-side application implemented in `index.html`, `css/style.css`, and `js/script.js`
- **Maghrib**: The sunset prayer whose time marks the start of the night interval; provided by the user as a 24-hour HH:MM value
- **Fajr**: The pre-dawn prayer of the *following* calendar day; provided by the user as a 24-hour HH:MM value
- **Night_Interval**: The elapsed duration from Maghrib to the next day's Fajr, always a positive value measured in whole minutes
- **Half_Night**: The floor value of Night_Interval divided by 2, expressed in whole minutes
- **Isha_Limit**: The estimated latest time to perform Isha prayer, calculated as Maghrib time plus Half_Night
- **Detail_Panel**: The collapsible UI section showing Night_Interval, Half_Night, and other intermediate values
- **HH:MM**: A 24-hour time string formatted as two-digit hours (00–23) and two-digit minutes (00–59), separated by a colon

---

## Requirements

### Requirement 1: Time Input

**User Story:** As a user, I want to enter Maghrib and next Fajr times, so that the Calculator can compute the Isha limit.

#### Acceptance Criteria

1. THE Calculator SHALL provide a labeled input field for Maghrib time in HH:MM format.
2. THE Calculator SHALL provide a labeled input field for next day's Fajr time in HH:MM format.
3. WHERE a location name is provided by the user, THE Calculator SHALL display the location name alongside the result.
4. THE Calculator SHALL accept an optional text input for location name that does not affect any calculation.

---

### Requirement 2: Input Validation

**User Story:** As a user, I want clear error feedback when my input is missing or invalid, so that I can correct it before seeing a result.

#### Acceptance Criteria

1. WHEN the user submits the form with an empty Maghrib field, THE Calculator SHALL display an error message stating the Maghrib time is required.
2. WHEN the user submits the form with an empty Fajr field, THE Calculator SHALL display an error message stating the Fajr time is required.
3. WHEN the user submits a Maghrib value that does not match the HH:MM pattern with hours 00–23 and minutes 00–59, THE Calculator SHALL display an error message stating the Maghrib value is invalid.
4. WHEN the user submits a Fajr value that does not match the HH:MM pattern with hours 00–23 and minutes 00–59, THE Calculator SHALL display an error message stating the Fajr value is invalid.
5. WHEN validation fails, THE Calculator SHALL prevent the calculation from running and SHALL NOT display a result.
6. WHEN validation fails, THE Calculator SHALL display each error message adjacent to its corresponding input field.

---

### Requirement 3: Night Interval Calculation

**User Story:** As a user, I want the Calculator to correctly determine the duration of the night, so that the Isha limit is always accurate.

#### Acceptance Criteria

1. WHEN both inputs are valid, THE Calculator SHALL compute Night_Interval as the number of minutes from Maghrib on the current day to Fajr on the following calendar day.
2. THE Calculator SHALL treat Fajr as occurring on the calendar day after Maghrib regardless of whether the Fajr HH:MM value is numerically greater or less than the Maghrib HH:MM value.
3. THE Calculator SHALL compute Night_Interval using the formula: `Night_Interval = (Fajr minutes from midnight + 1440) - Maghrib minutes from midnight`, where 1440 represents the 24-hour offset for the next calendar day.
4. THE Calculator SHALL guarantee that Night_Interval is always a positive integer number of minutes.

---

### Requirement 4: Isha Limit Calculation

**User Story:** As a user, I want the Calculator to compute the Isha limit using the standard half-night formula, so that I get a deterministic, reliable result.

#### Acceptance Criteria

1. WHEN Night_Interval has been determined, THE Calculator SHALL compute Half_Night as `floor(Night_Interval / 2)` in whole minutes.
2. WHEN Half_Night has been determined, THE Calculator SHALL compute Isha_Limit as Maghrib time plus Half_Night minutes.
3. WHEN Isha_Limit exceeds 23:59 on the current day, THE Calculator SHALL wrap the result to the following day and display the correct HH:MM time.
4. THE Calculator SHALL display Isha_Limit formatted as HH:MM in 24-hour notation.
5. FOR ALL valid Maghrib and Fajr input pairs, THE Calculator SHALL produce the same Isha_Limit output deterministically when given identical inputs.

---

### Requirement 5: Result Display

**User Story:** As a user, I want to see the computed Isha limit clearly, so that I immediately know the latest time for the prayer.

#### Acceptance Criteria

1. WHEN a valid result is available, THE Calculator SHALL display Isha_Limit as the most visually prominent element on the page.
2. WHEN a valid result is available, THE Calculator SHALL display Maghrib time in the result area.
3. WHEN a valid result is available, THE Calculator SHALL display Fajr time in the result area.
4. WHERE a location name was provided, THE Calculator SHALL display it in the result area.
5. WHEN a valid result is available, THE Calculator SHALL provide a toggle control labeled "Show details" / "Hide details" to expand or collapse the Detail_Panel.
6. WHEN the Detail_Panel is expanded, THE Calculator SHALL display Night_Interval in hours and minutes (e.g., "10h 30m").
7. WHEN the Detail_Panel is expanded, THE Calculator SHALL display Half_Night in hours and minutes (e.g., "5h 15m").
8. WHEN the Detail_Panel is collapsed, THE Calculator SHALL hide Night_Interval and Half_Night from view.

---

### Requirement 6: Edge Case Handling

**User Story:** As a user, I want the Calculator to handle boundary time values correctly, so that unusual but valid inputs still produce correct results.

#### Acceptance Criteria

1. WHEN Maghrib is set to a time close to 23:59 and Fajr is set to a time shortly after 00:00, THE Calculator SHALL correctly compute a positive Night_Interval of the expected short duration without producing a negative or zero value.
2. WHEN the computed Half_Night contains a fractional minute, THE Calculator SHALL apply the floor function to truncate to the nearest whole minute before displaying or adding to Maghrib.
3. IF Night_Interval is computed to be zero or negative due to unexpected input state, THEN THE Calculator SHALL display an error message and SHALL NOT display an Isha_Limit result.

---

### Requirement 7: Technology and File Structure

**User Story:** As a developer, I want the application built with plain HTML, CSS, and Vanilla JavaScript in a defined file structure, so that it requires no build tools or dependencies.

#### Acceptance Criteria

1. THE Calculator SHALL be implemented using only HTML, CSS, and Vanilla JavaScript with no external frameworks or libraries.
2. THE Calculator SHALL consist of exactly three files: `index.html`, `css/style.css`, and `js/script.js`.
3. THE Calculator SHALL perform all calculation and rendering in the browser with no server-side requests.
4. THE Calculator SHALL isolate all calculation logic (Night_Interval, Half_Night, Isha_Limit) in pure functions within `js/script.js` that accept time values as parameters and return computed values, separate from any DOM manipulation code.

---

### Requirement 8: Accessibility and Responsive Design

**User Story:** As a user on any device, I want the application to be accessible and usable on both mobile and desktop, so that I can use it wherever I need it.

#### Acceptance Criteria

1. THE Calculator SHALL use semantic HTML elements including `<form>`, `<label>`, `<input>`, and `<button>` with correct associations between labels and inputs.
2. THE Calculator SHALL be keyboard-navigable, allowing form submission and toggle activation without a pointer device.
3. THE Calculator SHALL render correctly and remain usable on screen widths from 320px to 1440px.
4. THE Calculator SHALL use text and background color combinations that meet WCAG 2.1 AA minimum contrast ratio of 4.5:1 for normal text.
5. THE Calculator SHALL provide descriptive `aria-label` or `aria-describedby` attributes on inputs where the visible label alone is insufficient to convey purpose.
