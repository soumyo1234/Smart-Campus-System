# Smart Campus System (Prototype)

Smart Campus System is a single-page, front-end prototype that showcases how a campus can unify scheduling, attendance, facility booking, and operational insights into one cohesive experience. It is built with plain HTML, CSS, and JavaScript, so it runs instantly in any modern browser.

## Highlights
- Campus Pulse dashboard with live occupancy, energy, air quality, shuttle tracking, and alerts.
- Today's Brief overview with next-class insights, quiet-window recommendations, and space suggestions.
- Focus Mode that highlights open time blocks for deep work or study.
- Attendance capture with RFID simulation and live summary metrics.
- Facility booking with conflict detection and smart alternative suggestions.

## Unique Ideas Implemented
- Campus Pulse acts as a lightweight digital twin, fusing IoT-style signals into a single operational view.
- Smart Suggestions add proactive guidance to booking decisions, reducing conflicts before they happen.

## Tech Stack
- HTML5
- CSS3 (custom properties, gradients, motion)
- Vanilla JavaScript (no dependencies)

## How To Run
1. Open `index.html` in a browser.
2. Use the left navigation to explore each module.

## Project Structure
- `index.html` - Layout and UI structure.
- `styles.css` - Visual system, layout, and animations.
- `script.js` - Data models, interactivity, and simulated live updates.

## Customization Tips
- Update the sample data in `script.js` (`students`, `classes`, `facilities`, `campusSpaces`).
- Adjust theme colors and typography in `styles.css` under `:root`.
- Add more screens by extending the sidebar in `index.html` and wiring handlers in `script.js`.
