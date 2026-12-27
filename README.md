# TaskFlow – Smart To-Do App

A mobile-first, responsive To-Do web application built with **HTML5**, **CSS3**, and **vanilla JavaScript** (no frameworks or build tools required).

## Features

- **5-Screen Mobile Navigation:** Home / Dashboard, All Tasks, Add Task, Categories, and Settings & Profile via a fixed bottom navigation bar.
- **Dashboard Analytics:** Displays today's date, time-based greeting, total/completed/pending counts, circular & linear progress indicators, and today's task list.
- **Task Management (CRUD):** Add, edit, delete, and mark tasks as completed or pending with live toast notifications and confirmation modals.
- **Form Validation:** Validates required fields (task title, category, due date, and priority) with inline error messages.
- **Filtering & Categories:** Filter tasks by status (`All`, `Pending`, `Completed`) or by category (`Personal`, `Education`, `Work`, `Shopping`, `Other`) with automatic task counts.
- **LocalStorage Persistence:** Automatically saves tasks under `taskflow_tasks_v1` so data persists across page reloads.
- **Settings & Data Management:** View completion rate, category breakdown bars, clear completed tasks, or delete all tasks with confirmation.

## Project Structure

```text
todo_app/
├── index.html
├── style.css
├── script.js
├── README.md
├── screenshots/
└── documentation/
    └── Task_2_Implementation_Notes.md
```

## How to Launch in Google Chrome

1. Open File Explorer and navigate to `todo_app/`.
2. Double-click `index.html` (or right-click `index.html` -> **Open with** -> **Google Chrome**).
3. Alternatively, serve the folder locally with Python:
   ```powershell
   python -m http.server 8765 --bind 127.0.0.1 --directory "C:\Users\aishu\.gemini\antigravity\scratch\todo_app"
   ```
   Then open `http://127.0.0.1:8765/` in Google Chrome.
