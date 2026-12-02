# Campus Desk

A clean, frontend-only student productivity web application built using **HTML5**, **CSS3**, and **vanilla JavaScript** (no backend, database, or external frameworks).

## Features

- **Attendance Tracker**
  - Add subjects with a custom minimum attendance percentage (1–99%) and weekly class schedule (Sun–Sat).
  - View today's scheduled classes automatically based on the current day of the week and toggle **Present** / **Absent**.
  - Add past present/absent counts and see real-time attendance percentage, progress bars, and skip/attend guidance (*"You can skip N more classes"* or *"Attend the next N classes to reach X%"*).
- **Monthly Expense Tracker**
  - Log expenses with amount (`₹`), category (`Food`, `Travel`, `Books`, `Laundry`, `Other`), date, and optional note.
  - Filter entries by month (`YYYY-MM`), view total monthly spending, and inspect a sorted category breakdown with progress bars.
- **Tasks Kanban Board**
  - 3-column board (**To do**, **In progress**, **Done**) with live task counts.
  - Deadline tracking with automatic **Overdue** highlighting and chronological sorting.
  - Nested subtasks per task with checkboxes, completion progress bar, and one-click move buttons (`←` / `→`).
- **Light & Dark Theme**
  - Instant theme switching powered by CSS custom properties (`:root` and `body.dark`).

## Tech Stack

- **HTML5** ([index.html](index.html)) — Semantic structure, accessible form labels, and tab containers.
- **CSS3** ([style.css](style.css)) — CSS variables, Flexbox & CSS Grid layouts, and responsive mobile media queries.
- **JavaScript (ES6+)** ([script.js](script.js)) — In-memory state management (`subjects`, `expenses`, `tasks`), DOM rendering, and XSS-safe output escaping.

> **Note:** This project runs purely in-memory in the browser with no database or persistent storage. Refreshing the page resets session data.

## Project Structure

```text
campus-desk/
├── index.html    # Page structure and forms
├── style.css     # Styling, dark mode, and responsive layout
├── script.js     # Application logic and in-memory state
└── README.md
```

## How to Run

1. Download or clone the repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```
2. Open `index.html` directly in any modern web browser.
