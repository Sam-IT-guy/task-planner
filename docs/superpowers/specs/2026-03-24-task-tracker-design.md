# Task Tracker App — Design Spec

## Overview

A web-based task tracking app (PWA) with Kanban and list views, multiple task states, and editable categories. Runs locally with a Node.js backend storing data in a JSON file.

## Requirements

- **Views:** Kanban board, list view, detail side panel
- **Task states:** Backlog, Planning, Doing, Done
- **Categories:** Simple named tags, assignable to tasks (many-to-many), editable via modal
- **Drag-and-drop:** Reorder within columns and drag between columns on the Kanban board
- **PWA:** Installable on desktop/mobile (installability only, no offline mode since the backend is local)
- **Storage:** Local JSON file via Express backend
- **Style:** Minimal/clean, lots of whitespace, subtle colors

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Express.js
- **Drag-and-drop:** @dnd-kit/core + @dnd-kit/sortable
- **PWA:** vite-plugin-pwa
- **Other:** uuid, concurrently
- **No** CSS framework, no state management library — plain CSS and React context/useState

## Data Model

### Task

```json
{
  "id": "string (uuid)",
  "title": "string",
  "description": "string (optional)",
  "status": "backlog | planning | doing | done",
  "categories": ["string (category IDs)"],
  "order": "number (position within column)",
  "createdAt": "string (ISO date)",
  "updatedAt": "string (ISO date)"
}
```

### Category

```json
{
  "id": "string (uuid)",
  "name": "string (unique)"
}
```

### Storage Format (data.json)

```json
{
  "tasks": [],
  "categories": []
}
```

The `order` field determines position within a status column. When a card is dragged to a new position, affected cards get their `order` values recalculated.

Tasks reference categories by ID, not name. This means renaming a category requires no task updates. The frontend resolves category IDs to names for display. Deleting a category removes its ID from all tasks.

New tasks receive `order = max(existing orders in that column) + 1`, placing them at the bottom of their column.

## API Design

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all tasks. Optional query params: `?status=doing&category=Bug` |
| GET | `/api/tasks/:id` | Get single task |
| POST | `/api/tasks` | Create task (defaults to "backlog" status) |
| PUT | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete task |
| POST | `/api/tasks/reorder` | Bulk update status + order for drag-and-drop. Accepts array of `{id, status, order}`. Registered before `:id` routes to avoid conflict. |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:id` | Rename category |
| DELETE | `/api/categories/:id` | Delete category (removes from all tasks that reference it) |

The `reorder` endpoint accepts the new ordering for all affected cards in one request to avoid race conditions.

### Concurrency

`store.js` keeps data in memory and serializes writes with a simple queue. Reads come from memory (fast), writes flush to `data.json` asynchronously. This prevents lost updates from rapid drag-and-drop operations.

### Filtering

Filtering is done client-side. The frontend fetches all tasks and categories on load, then filters locally. The API query params are optional convenience for future use but the primary path is client-side filtering. Users can filter by multiple statuses and categories simultaneously via multi-select dropdowns.

## Views & Navigation

### Navigation

Top bar with app name and view switcher (List / Kanban). No routing library — active view tracked via state variable.

### Kanban View (default)

- 4 columns: Backlog, Planning, Doing, Done
- Cards sorted by `order` within each column
- Cards display: title, category tags as small pills
- Drag cards between columns (changes status) and within columns (changes order)
- "+" button at top of each column to add a task directly into that status
- Click a card to open detail view

### List View

- Table with columns: Title, Status, Categories, Created date
- Sortable by clicking column headers
- Status shown as inline dropdown for quick changes
- Click a row to open detail view
- Filter bar at top: filter by status and/or category

### Detail View

- Side panel sliding in from the right (maintains board/list context)
- Editable fields: title (inline), description (textarea), status (dropdown), categories (multi-select from existing)
- Displays created/updated dates
- Delete button with confirmation
- Close button to return to board/list

### Category Management

- Accessible via gear icon in top bar
- Modal with: list of categories, add new, rename, delete
- Deleting a category removes it from all tasks

## Project Structure

```
tasks/
├── client/                  # React frontend (Vite)
│   ├── public/
│   │   └── manifest.json    # PWA manifest
│   ├── src/
│   │   ├── components/
│   │   │   ├── TopBar.jsx
│   │   │   ├── KanbanBoard.jsx
│   │   │   ├── KanbanColumn.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── ListView.jsx
│   │   │   ├── DetailPanel.jsx
│   │   │   ├── CategoryModal.jsx
│   │   │   └── FilterBar.jsx
│   │   ├── api.js           # Fetch wrappers for all API calls
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── index.js             # Express app setup + listen
│   ├── routes/
│   │   ├── tasks.js         # Task CRUD + reorder
│   │   └── categories.js    # Category CRUD
│   └── store.js             # Read/write data.json
├── data.json                # Persistent storage
├── package.json             # Root with scripts for dev/build
└── README.md
```

### Dev Workflow

- `npm run dev` starts both Express and Vite dev server (via concurrently)
- Vite proxies `/api` requests to Express

### Production Build

- `npm run build` builds the React app
- Express serves the static build + API from a single port
