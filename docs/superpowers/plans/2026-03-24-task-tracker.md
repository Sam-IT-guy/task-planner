# Task Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local task tracking PWA with Kanban/list views, drag-and-drop, and editable categories.

**Architecture:** Express backend serves a REST API backed by a local JSON file with in-memory caching. React frontend (Vite) provides Kanban board, list view, and detail side panel. @dnd-kit handles drag-and-drop.

**Tech Stack:** React, Vite, Express, @dnd-kit/core, @dnd-kit/sortable, uuid, concurrently, vite-plugin-pwa

**Spec:** `docs/superpowers/specs/2026-03-24-task-tracker-design.md`

---

## File Map

### Server
| File | Responsibility |
|------|---------------|
| `server/store.js` | In-memory data store with write queue, reads/writes `data.json` |
| `server/routes/tasks.js` | Task CRUD + reorder endpoints |
| `server/routes/categories.js` | Category CRUD endpoints |
| `server/index.js` | Express app setup, mount routes, serve static build in prod |

### Client
| File | Responsibility |
|------|---------------|
| `client/src/api.js` | Fetch wrappers for all API endpoints |
| `client/src/App.jsx` | Root component: state management, view switching, data loading |
| `client/src/App.css` | All styles (minimal/clean theme) |
| `client/src/main.jsx` | React entry point |
| `client/src/components/TopBar.jsx` | App name, view switcher, gear icon for categories |
| `client/src/components/KanbanBoard.jsx` | DndContext, 4 columns, drag-and-drop orchestration |
| `client/src/components/KanbanColumn.jsx` | Single column: droppable container, sorted cards, "+" button |
| `client/src/components/TaskCard.jsx` | Single card: title, category pills, click to open detail |
| `client/src/components/ListView.jsx` | Table with sortable headers, inline status dropdown, filter bar |
| `client/src/components/FilterBar.jsx` | Multi-select dropdowns for status and category filtering |
| `client/src/components/DetailPanel.jsx` | Slide-in side panel: edit title, description, status, categories |
| `client/src/components/CategoryModal.jsx` | Modal: list/add/rename/delete categories |

### Config
| File | Responsibility |
|------|---------------|
| `package.json` | Root package: dependencies, dev/build/start scripts |
| `client/index.html` | Vite HTML entry point |
| `client/vite.config.js` | Vite config: proxy `/api` to Express, PWA plugin |
| `data.json` | Persistent JSON storage (created on first run if missing) |

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `data.json`
- Create: `server/index.js`
- Create: `server/store.js`
- Create: `client/index.html`
- Create: `client/vite.config.js`
- Create: `client/src/main.jsx`
- Create: `client/src/App.jsx`
- Create: `client/src/App.css`

- [ ] **Step 1: Initialize package.json**

```json
{
  "name": "task-tracker",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "node --watch server/index.js",
    "dev:client": "vite client",
    "build": "vite build client",
    "start": "cross-env NODE_ENV=production node server/index.js"
  },
  "dependencies": {
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "express": "^4.21.0",
    "uuid": "^11.1.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "concurrently": "^9.1.0",
    "cross-env": "^7.0.3",
    "vite": "^6.0.0",
    "vite-plugin-pwa": "^0.21.1"
  }
}
```

- [ ] **Step 2: Create initial data.json**

```json
{
  "tasks": [],
  "categories": []
}
```

- [ ] **Step 3: Create server/store.js**

```js
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, '..', 'data.json');

let data = { tasks: [], categories: [] };
let writeQueue = Promise.resolve();

export async function init() {
  if (existsSync(DATA_PATH)) {
    const raw = await readFile(DATA_PATH, 'utf-8');
    data = JSON.parse(raw);
  } else {
    await flush();
  }
}

function flush() {
  writeQueue = writeQueue.then(() =>
    writeFile(DATA_PATH, JSON.stringify(data, null, 2))
  );
  return writeQueue;
}

export function getTasks() {
  return data.tasks;
}

export function getTask(id) {
  return data.tasks.find(t => t.id === id);
}

export function createTask(task) {
  data.tasks.push(task);
  flush();
  return task;
}

export function updateTask(id, updates) {
  const idx = data.tasks.findIndex(t => t.id === id);
  if (idx === -1) return null;
  data.tasks[idx] = { ...data.tasks[idx], ...updates, updatedAt: new Date().toISOString() };
  flush();
  return data.tasks[idx];
}

export function deleteTask(id) {
  const idx = data.tasks.findIndex(t => t.id === id);
  if (idx === -1) return false;
  data.tasks.splice(idx, 1);
  flush();
  return true;
}

export function reorderTasks(items) {
  for (const { id, status, order } of items) {
    const task = data.tasks.find(t => t.id === id);
    if (task) {
      task.status = status;
      task.order = order;
      task.updatedAt = new Date().toISOString();
    }
  }
  flush();
}

export function getCategories() {
  return data.categories;
}

export function createCategory(category) {
  data.categories.push(category);
  flush();
  return category;
}

export function updateCategory(id, updates) {
  const idx = data.categories.findIndex(c => c.id === id);
  if (idx === -1) return null;
  data.categories[idx] = { ...data.categories[idx], ...updates };
  flush();
  return data.categories[idx];
}

export function deleteCategory(id) {
  const idx = data.categories.findIndex(c => c.id === id);
  if (idx === -1) return false;
  data.categories.splice(idx, 1);
  // Remove category ID from all tasks
  for (const task of data.tasks) {
    task.categories = task.categories.filter(cid => cid !== id);
  }
  flush();
  return true;
}

export function getNextOrder(status) {
  const orders = data.tasks.filter(t => t.status === status).map(t => t.order);
  return orders.length === 0 ? 0 : Math.max(...orders) + 1;
}
```

- [ ] **Step 4: Create server/index.js**

```js
import express from 'express';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { init } from './store.js';
import taskRoutes from './routes/tasks.js';
import categoryRoutes from './routes/categories.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.use('/api/tasks', taskRoutes);
app.use('/api/categories', categoryRoutes);

// Serve static build in production
if (process.env.NODE_ENV === 'production') {
  const clientDist = join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(join(clientDist, 'index.html')));
}

await init();
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
```

- [ ] **Step 5: Create placeholder route files**

Create `server/routes/tasks.js`:
```js
import { Router } from 'express';
const router = Router();
// Routes added in Task 2
export default router;
```

Create `server/routes/categories.js`:
```js
import { Router } from 'express';
const router = Router();
// Routes added in Task 3
export default router;
```

- [ ] **Step 6: Create client/vite.config.js**

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Task Tracker',
        short_name: 'Tasks',
        description: 'A local task tracking app',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
});
```

- [ ] **Step 7: Create client/index.html**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Task Tracker</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

- [ ] **Step 8: Create client/src/main.jsx**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 9: Create client/src/App.jsx (shell)**

```jsx
import { useState, useEffect } from 'react';
import * as api from './api';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('kanban');

  useEffect(() => {
    api.fetchTasks().then(setTasks).catch(console.error);
    api.fetchCategories().then(setCategories).catch(console.error);
  }, []);

  return (
    <div className="app">
      <h1>Task Tracker</h1>
      <p>View: {view} | Tasks: {tasks.length} | Categories: {categories.length}</p>
    </div>
  );
}

export { STATUSES };
```

- [ ] **Step 10: Create client/src/api.js (shell)**

```js
const BASE = '/api';

export async function fetchTasks() {
  const res = await fetch(`${BASE}/tasks`);
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${BASE}/categories`);
  return res.json();
}
```

- [ ] **Step 11: Create client/src/App.css (base styles)**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #333;
  background: #fafafa;
}

.app {
  min-height: 100vh;
}
```

- [ ] **Step 12: Install dependencies and verify**

Run: `npm install`
Expected: `node_modules` created, no errors

- [ ] **Step 13: Start dev server and verify**

Run: `npm run dev`
Expected: Both servers start. Visit `http://localhost:5173`, see "Task Tracker" heading.

- [ ] **Step 14: Commit**

```bash
git add -A
git commit -m "feat: scaffold project with Express backend and React frontend"
```

---

## Task 2: Task API Routes

**Files:**
- Modify: `server/routes/tasks.js`

- [ ] **Step 1: Implement all task routes**

Replace `server/routes/tasks.js` with:

```js
import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  getTasks, getTask, createTask, updateTask, deleteTask,
  reorderTasks, getNextOrder
} from '../store.js';

const router = Router();

// POST /reorder BEFORE :id routes to avoid conflict
router.post('/reorder', (req, res) => {
  const items = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ error: 'Expected array' });
  reorderTasks(items);
  res.json({ ok: true });
});

router.get('/', (req, res) => {
  res.json(getTasks());
});

router.get('/:id', (req, res) => {
  const task = getTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.post('/', (req, res) => {
  const { title, description = '', status = 'backlog', categories = [] } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
  const now = new Date().toISOString();
  const task = {
    id: uuidv4(),
    title: title.trim(),
    description,
    status,
    categories,
    order: getNextOrder(status),
    createdAt: now,
    updatedAt: now
  };
  res.status(201).json(createTask(task));
});

router.put('/:id', (req, res) => {
  const updated = updateTask(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const deleted = deleteTask(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Task not found' });
  res.json({ ok: true });
});

export default router;
```

- [ ] **Step 2: Test with curl**

Run: `npm run dev:server`

```bash
# Create a task
curl -s -X POST http://localhost:3001/api/tasks -H "Content-Type: application/json" -d '{"title":"Test task"}' | node -e "process.stdin.on('data',d=>{const t=JSON.parse(d);console.log(t.id?'PASS: created':'FAIL')})"

# List tasks
curl -s http://localhost:3001/api/tasks | node -e "process.stdin.on('data',d=>{const t=JSON.parse(d);console.log(t.length===1?'PASS: 1 task':'FAIL: '+t.length)})"
```

Expected: Both print PASS.

- [ ] **Step 3: Commit**

```bash
git add server/routes/tasks.js
git commit -m "feat: implement task CRUD and reorder API routes"
```

---

## Task 3: Category API Routes

**Files:**
- Modify: `server/routes/categories.js`

- [ ] **Step 1: Implement all category routes**

Replace `server/routes/categories.js` with:

```js
import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  getCategories, createCategory, updateCategory, deleteCategory
} from '../store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(getCategories());
});

router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const existing = getCategories().find(c => c.name.toLowerCase() === name.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Category already exists' });
  const category = { id: uuidv4(), name: name.trim() };
  res.status(201).json(createCategory(category));
});

router.put('/:id', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const existing = getCategories().find(c => c.name.toLowerCase() === name.trim().toLowerCase() && c.id !== req.params.id);
  if (existing) return res.status(409).json({ error: 'Category name already taken' });
  const updated = updateCategory(req.params.id, { name: name.trim() });
  if (!updated) return res.status(404).json({ error: 'Category not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const deleted = deleteCategory(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Category not found' });
  res.json({ ok: true });
});

export default router;
```

- [ ] **Step 2: Test with curl**

```bash
# Create a category
curl -s -X POST http://localhost:3001/api/categories -H "Content-Type: application/json" -d '{"name":"Bug"}' | node -e "process.stdin.on('data',d=>{const c=JSON.parse(d);console.log(c.id?'PASS: created':'FAIL')})"

# List categories
curl -s http://localhost:3001/api/categories | node -e "process.stdin.on('data',d=>{const c=JSON.parse(d);console.log(c.length===1?'PASS: 1 category':'FAIL')})"

# Duplicate should fail
curl -s -X POST http://localhost:3001/api/categories -H "Content-Type: application/json" -d '{"name":"Bug"}' | node -e "process.stdin.on('data',d=>{const c=JSON.parse(d);console.log(c.error?'PASS: rejected duplicate':'FAIL')})"
```

Expected: All print PASS.

- [ ] **Step 3: Commit**

```bash
git add server/routes/categories.js
git commit -m "feat: implement category CRUD API routes"
```

---

## Task 4: Complete API Client

**Files:**
- Modify: `client/src/api.js`

- [ ] **Step 1: Add all API wrapper functions**

Replace `client/src/api.js` with:

```js
const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// Tasks
export const fetchTasks = () => request(`${BASE}/tasks`);
export const fetchTask = (id) => request(`${BASE}/tasks/${id}`);
export const createTask = (data) => request(`${BASE}/tasks`, { method: 'POST', body: JSON.stringify(data) });
export const updateTask = (id, data) => request(`${BASE}/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteTask = (id) => request(`${BASE}/tasks/${id}`, { method: 'DELETE' });
export const reorderTasks = (items) => request(`${BASE}/tasks/reorder`, { method: 'POST', body: JSON.stringify(items) });

// Categories
export const fetchCategories = () => request(`${BASE}/categories`);
export const createCategory = (data) => request(`${BASE}/categories`, { method: 'POST', body: JSON.stringify(data) });
export const updateCategory = (id, data) => request(`${BASE}/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteCategory = (id) => request(`${BASE}/categories/${id}`, { method: 'DELETE' });
```

- [ ] **Step 2: Commit**

```bash
git add client/src/api.js
git commit -m "feat: add complete API client with all endpoints"
```

---

## Task 5: TopBar Component

**Files:**
- Create: `client/src/components/TopBar.jsx`
- Modify: `client/src/App.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create TopBar.jsx**

```jsx
export default function TopBar({ view, onViewChange, onOpenCategories }) {
  return (
    <header className="topbar">
      <h1 className="topbar-title">Task Tracker</h1>
      <div className="topbar-actions">
        <div className="view-switcher">
          <button
            className={`view-btn ${view === 'kanban' ? 'active' : ''}`}
            onClick={() => onViewChange('kanban')}
          >
            Kanban
          </button>
          <button
            className={`view-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => onViewChange('list')}
          >
            List
          </button>
        </div>
        <button className="icon-btn" onClick={onOpenCategories} title="Manage categories">
          ⚙
        </button>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Add TopBar styles to App.css**

Append to `client/src/App.css`:

```css
/* TopBar */
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
}

.topbar-title {
  font-size: 18px;
  font-weight: 600;
  color: #111;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.view-switcher {
  display: flex;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
}

.view-btn {
  padding: 6px 14px;
  border: none;
  background: #fff;
  color: #666;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}

.view-btn.active {
  background: #111;
  color: #fff;
}

.view-btn:hover:not(.active) {
  background: #f5f5f5;
}

.icon-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  background: #f5f5f5;
}
```

- [ ] **Step 3: Wire TopBar into App.jsx**

Replace `client/src/App.jsx`:

```jsx
import { useState, useEffect } from 'react';
import * as api from './api';
import TopBar from './components/TopBar';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('kanban');
  const [showCategories, setShowCategories] = useState(false);

  useEffect(() => {
    api.fetchTasks().then(setTasks).catch(console.error);
    api.fetchCategories().then(setCategories).catch(console.error);
  }, []);

  return (
    <div className="app">
      <TopBar
        view={view}
        onViewChange={setView}
        onOpenCategories={() => setShowCategories(true)}
      />
      <main className="main">
        <p>View: {view} | Tasks: {tasks.length}</p>
      </main>
    </div>
  );
}

export { STATUSES };
```

- [ ] **Step 4: Add main area style**

Append to `client/src/App.css`:

```css
.main {
  padding: 24px;
}
```

- [ ] **Step 5: Verify in browser**

Run: `npm run dev`
Expected: TopBar with "Task Tracker" title, Kanban/List toggle, gear icon. Clicking toggle switches the view text.

- [ ] **Step 6: Commit**

```bash
git add client/src/components/TopBar.jsx client/src/App.jsx client/src/App.css
git commit -m "feat: add TopBar with view switcher and category gear icon"
```

---

## Task 6: TaskCard Component

**Files:**
- Create: `client/src/components/TaskCard.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create TaskCard.jsx**

```jsx
export default function TaskCard({ task, categories, onClick }) {
  const taskCategories = categories.filter(c => task.categories.includes(c.id));

  return (
    <div className="task-card" onClick={() => onClick(task)}>
      <div className="task-card-title">{task.title}</div>
      {taskCategories.length > 0 && (
        <div className="task-card-tags">
          {taskCategories.map(c => (
            <span key={c.id} className="tag">{c.name}</span>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Add TaskCard styles**

Append to `client/src/App.css`:

```css
/* TaskCard */
.task-card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: box-shadow 0.15s;
}

.task-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.task-card-title {
  font-size: 14px;
  font-weight: 500;
  color: #111;
}

.task-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.tag {
  font-size: 11px;
  padding: 2px 8px;
  background: #f0f0f0;
  border-radius: 10px;
  color: #555;
}
```

- [ ] **Step 3: Commit**

```bash
git add client/src/components/TaskCard.jsx client/src/App.css
git commit -m "feat: add TaskCard component with category pills"
```

---

## Task 7: KanbanColumn Component

**Files:**
- Create: `client/src/components/KanbanColumn.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create KanbanColumn.jsx**

```jsx
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import TaskCard from './TaskCard';

function SortableCard({ task, categories, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} categories={categories} onClick={onClick} />
    </div>
  );
}

const STATUS_LABELS = {
  backlog: 'Backlog',
  planning: 'Planning',
  doing: 'Doing',
  done: 'Done'
};

export default function KanbanColumn({ status, tasks, categories, onAddTask, onCardClick }) {
  const { setNodeRef } = useDroppable({ id: status });
  const sorted = [...tasks].sort((a, b) => a.order - b.order);
  const taskIds = sorted.map(t => t.id);

  return (
    <div className="kanban-column">
      <div className="kanban-column-header">
        <span className="kanban-column-title">{STATUS_LABELS[status]}</span>
        <span className="kanban-column-count">{tasks.length}</span>
        <button className="kanban-add-btn" onClick={() => onAddTask(status)} title="Add task">+</button>
      </div>
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="kanban-column-body" ref={setNodeRef}>
          {sorted.map(task => (
            <SortableCard
              key={task.id}
              task={task}
              categories={categories}
              onClick={onCardClick}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
```

- [ ] **Step 2: Add KanbanColumn styles**

Append to `client/src/App.css`:

```css
/* KanbanColumn */
.kanban-column {
  flex: 1;
  min-width: 240px;
  max-width: 320px;
  display: flex;
  flex-direction: column;
}

.kanban-column-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px 12px;
}

.kanban-column-title {
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
}

.kanban-column-count {
  font-size: 12px;
  color: #aaa;
  background: #f0f0f0;
  padding: 1px 7px;
  border-radius: 10px;
}

.kanban-add-btn {
  margin-left: auto;
  width: 24px;
  height: 24px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  color: #888;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kanban-add-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.kanban-column-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 100px;
  padding: 4px;
  border-radius: 8px;
  background: #f5f5f5;
  flex: 1;
}
```

- [ ] **Step 3: Commit**

```bash
git add client/src/components/KanbanColumn.jsx client/src/App.css
git commit -m "feat: add KanbanColumn with sortable drag-and-drop cards"
```

---

## Task 8: KanbanBoard Component

**Files:**
- Create: `client/src/components/KanbanBoard.jsx`
- Modify: `client/src/App.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create KanbanBoard.jsx**

```jsx
import { useState, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function KanbanBoard({ tasks, categories, onReorder, onAddTask, onCardClick }) {
  const [activeId, setActiveId] = useState(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  // Track the original column of the dragged task (before any cross-column move)
  const dragOriginRef = useRef(null);

  const tasksByStatus = {};
  for (const s of STATUSES) {
    tasksByStatus[s] = tasks.filter(t => t.status === s);
  }

  function findContainer(id) {
    if (STATUSES.includes(id)) return id;
    const task = tasks.find(t => t.id === id);
    return task ? task.status : null;
  }

  function handleDragStart(event) {
    setActiveId(event.active.id);
    dragOriginRef.current = findContainer(event.active.id);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    const originStatus = dragOriginRef.current;
    setActiveId(null);
    dragOriginRef.current = null;
    if (!over || !originStatus) return;

    const overContainer = STATUSES.includes(over.id)
      ? over.id
      : findContainer(over.id);

    if (!overContainer) return;

    const isCrossColumn = originStatus !== overContainer;

    // Build the target column's task list
    let targetTasks = tasks
      .filter(t => t.status === overContainer && t.id !== active.id)
      .sort((a, b) => a.order - b.order);

    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Determine insert position
    if (STATUSES.includes(over.id)) {
      // Dropped on empty column area — append to end
      targetTasks.push(activeTask);
    } else {
      // Dropped on a specific card
      const overIndex = targetTasks.findIndex(t => t.id === over.id);
      if (overIndex === -1) {
        targetTasks.push(activeTask);
      } else if (!isCrossColumn) {
        // Same column reorder — use arrayMove on original list
        const origList = tasks
          .filter(t => t.status === overContainer)
          .sort((a, b) => a.order - b.order);
        const oldIdx = origList.findIndex(t => t.id === active.id);
        const newIdx = origList.findIndex(t => t.id === over.id);
        targetTasks = arrayMove(origList, oldIdx, newIdx);
      } else {
        // Cross-column — insert at over position
        targetTasks.splice(overIndex, 0, activeTask);
      }
    }

    // Build reorder payload for target column
    const items = targetTasks.map((t, i) => ({
      id: t.id,
      status: overContainer,
      order: i
    }));

    // If cross-column, also reorder the source column
    if (isCrossColumn) {
      const sourceTasks = tasks
        .filter(t => t.status === originStatus && t.id !== active.id)
        .sort((a, b) => a.order - b.order);
      sourceTasks.forEach((t, i) => {
        items.push({ id: t.id, status: originStatus, order: i });
      });
    }

    onReorder(items);
  }

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {STATUSES.map(status => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            categories={categories}
            onAddTask={onAddTask}
            onCardClick={onCardClick}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} categories={categories} onClick={() => {}} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
```

- [ ] **Step 2: Add KanbanBoard styles**

Append to `client/src/App.css`:

```css
/* KanbanBoard */
.kanban-board {
  display: flex;
  gap: 16px;
  padding: 24px;
  overflow-x: auto;
  flex: 1;
}
```

- [ ] **Step 3: Wire KanbanBoard into App.jsx**

Replace `client/src/App.jsx`:

```jsx
import { useState, useEffect } from 'react';
import * as api from './api';
import TopBar from './components/TopBar';
import KanbanBoard from './components/KanbanBoard';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('kanban');
  const [showCategories, setShowCategories] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    api.fetchTasks().then(setTasks).catch(console.error);
    api.fetchCategories().then(setCategories).catch(console.error);
  }, []);

  async function handleReorder(items) {
    // Optimistic update
    setTasks(prev => {
      const updated = [...prev];
      for (const { id, status, order } of items) {
        const task = updated.find(t => t.id === id);
        if (task) {
          task.status = status;
          task.order = order;
        }
      }
      return updated;
    });
    await api.reorderTasks(items);
  }

  async function handleAddTask(status) {
    const title = prompt('Task title:');
    if (!title || !title.trim()) return;
    const task = await api.createTask({ title, status });
    setTasks(prev => [...prev, task]);
  }

  return (
    <div className="app">
      <TopBar
        view={view}
        onViewChange={setView}
        onOpenCategories={() => setShowCategories(true)}
      />
      <main className="main">
        {view === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            categories={categories}
            onReorder={handleReorder}
            onAddTask={handleAddTask}
            onCardClick={setSelectedTask}
          />
        )}
        {view === 'list' && <p>List view (coming next)</p>}
      </main>
    </div>
  );
}

export { STATUSES };
```

- [ ] **Step 4: Verify Kanban board in browser**

Run: `npm run dev`
Expected: 4 columns (Backlog, Planning, Doing, Done). Click "+" to add tasks. Drag cards between columns and within columns.

- [ ] **Step 5: Commit**

```bash
git add client/src/components/KanbanBoard.jsx client/src/App.jsx client/src/App.css
git commit -m "feat: add KanbanBoard with drag-and-drop between and within columns"
```

---

## Task 9: DetailPanel Component

**Files:**
- Create: `client/src/components/DetailPanel.jsx`
- Modify: `client/src/App.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create DetailPanel.jsx**

```jsx
import { useState, useEffect } from 'react';

const STATUS_LABELS = {
  backlog: 'Backlog',
  planning: 'Planning',
  doing: 'Doing',
  done: 'Done'
};

export default function DetailPanel({ task, categories, onUpdate, onDelete, onClose }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status);
  const [selectedCategories, setSelectedCategories] = useState(task.categories || []);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description || '');
    setStatus(task.status);
    setSelectedCategories(task.categories || []);
  }, [task]);

  function handleSave() {
    onUpdate(task.id, {
      title,
      description,
      status,
      categories: selectedCategories
    });
  }

  function handleCategoryToggle(catId) {
    setSelectedCategories(prev =>
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  }

  function handleDelete() {
    if (confirm('Delete this task?')) {
      onDelete(task.id);
    }
  }

  const hasChanges =
    title !== task.title ||
    description !== (task.description || '') ||
    status !== task.status ||
    JSON.stringify(selectedCategories.sort()) !== JSON.stringify((task.categories || []).sort());

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={e => e.stopPropagation()}>
        <div className="detail-header">
          <h2 className="detail-heading">Task Details</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="detail-body">
          <label className="detail-label">Title</label>
          <input
            className="detail-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <label className="detail-label">Description</label>
          <textarea
            className="detail-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={4}
            placeholder="Add a description..."
          />

          <label className="detail-label">Status</label>
          <select className="detail-select" value={status} onChange={e => setStatus(e.target.value)}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          <label className="detail-label">Categories</label>
          <div className="detail-categories">
            {categories.length === 0 && <span className="detail-empty">No categories yet</span>}
            {categories.map(cat => (
              <label key={cat.id} className="detail-category-item">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.id)}
                  onChange={() => handleCategoryToggle(cat.id)}
                />
                {cat.name}
              </label>
            ))}
          </div>

          <div className="detail-meta">
            <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
            <span>Updated: {new Date(task.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="detail-footer">
          <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!hasChanges}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add DetailPanel styles**

Append to `client/src/App.css`:

```css
/* DetailPanel */
.detail-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.2);
  display: flex;
  justify-content: flex-end;
  z-index: 100;
}

.detail-panel {
  width: 400px;
  max-width: 100%;
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  animation: slideIn 0.2s ease-out;
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e8e8e8;
}

.detail-heading {
  font-size: 16px;
  font-weight: 600;
}

.detail-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
}

.detail-input,
.detail-textarea,
.detail-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
}

.detail-textarea {
  resize: vertical;
}

.detail-categories {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-category-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.detail-empty {
  color: #aaa;
  font-size: 13px;
}

.detail-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: #aaa;
  margin-top: 8px;
}

.detail-footer {
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
  border-top: 1px solid #e8e8e8;
}

/* Buttons */
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #111;
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: #333;
}

.btn-danger {
  background: #fff;
  color: #e55;
  border: 1px solid #e55;
}

.btn-danger:hover {
  background: #fef2f2;
}
```

- [ ] **Step 3: Wire DetailPanel into App.jsx**

Replace `client/src/App.jsx`:

```jsx
import { useState, useEffect } from 'react';
import * as api from './api';
import TopBar from './components/TopBar';
import KanbanBoard from './components/KanbanBoard';
import DetailPanel from './components/DetailPanel';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('kanban');
  const [showCategories, setShowCategories] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    api.fetchTasks().then(setTasks).catch(console.error);
    api.fetchCategories().then(setCategories).catch(console.error);
  }, []);

  async function handleReorder(items) {
    setTasks(prev => {
      const updated = [...prev];
      for (const { id, status, order } of items) {
        const task = updated.find(t => t.id === id);
        if (task) {
          task.status = status;
          task.order = order;
        }
      }
      return updated;
    });
    await api.reorderTasks(items);
  }

  async function handleAddTask(status) {
    const title = prompt('Task title:');
    if (!title || !title.trim()) return;
    const task = await api.createTask({ title, status });
    setTasks(prev => [...prev, task]);
  }

  async function handleUpdateTask(id, updates) {
    const updated = await api.updateTask(id, updates);
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
    setSelectedTask(updated);
  }

  async function handleDeleteTask(id) {
    await api.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    setSelectedTask(null);
  }

  return (
    <div className="app">
      <TopBar
        view={view}
        onViewChange={setView}
        onOpenCategories={() => setShowCategories(true)}
      />
      <main className="main">
        {view === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            categories={categories}
            onReorder={handleReorder}
            onAddTask={handleAddTask}
            onCardClick={setSelectedTask}
          />
        )}
        {view === 'list' && <p>List view (coming next)</p>}
      </main>
      {selectedTask && (
        <DetailPanel
          task={selectedTask}
          categories={categories}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}

export { STATUSES };
```

- [ ] **Step 4: Verify detail panel**

Run: `npm run dev`
Add a task, click it. Side panel slides in with editable fields. Edit title, change status, save. Delete works with confirmation.

- [ ] **Step 5: Commit**

```bash
git add client/src/components/DetailPanel.jsx client/src/App.jsx client/src/App.css
git commit -m "feat: add DetailPanel side panel for viewing and editing tasks"
```

---

## Task 10: FilterBar & ListView Components

**Files:**
- Create: `client/src/components/FilterBar.jsx`
- Create: `client/src/components/ListView.jsx`
- Modify: `client/src/App.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create FilterBar.jsx**

```jsx
const STATUS_OPTIONS = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'planning', label: 'Planning' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' }
];

export default function FilterBar({ categories, filters, onFilterChange }) {
  function toggleFilter(key, value) {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [key]: updated });
  }

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <span className="filter-label">Status:</span>
        {STATUS_OPTIONS.map(opt => (
          <button
            key={opt.value}
            className={`filter-chip ${(filters.status || []).includes(opt.value) ? 'active' : ''}`}
            onClick={() => toggleFilter('status', opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {categories.length > 0 && (
        <div className="filter-group">
          <span className="filter-label">Category:</span>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`filter-chip ${(filters.category || []).includes(cat.id) ? 'active' : ''}`}
              onClick={() => toggleFilter('category', cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create ListView.jsx**

```jsx
import { useState } from 'react';
import FilterBar from './FilterBar';

const STATUS_LABELS = {
  backlog: 'Backlog',
  planning: 'Planning',
  doing: 'Doing',
  done: 'Done'
};

export default function ListView({ tasks, categories, onCardClick, onUpdateTask }) {
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [filters, setFilters] = useState({ status: [], category: [] });

  function handleSort(column) {
    if (sortBy === column) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDir('asc');
    }
  }

  function sortIndicator(column) {
    if (sortBy !== column) return '';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  }

  let filtered = tasks;
  if (filters.status.length > 0) {
    filtered = filtered.filter(t => filters.status.includes(t.status));
  }
  if (filters.category.length > 0) {
    filtered = filtered.filter(t => t.categories.some(c => filters.category.includes(c)));
  }

  const sorted = [...filtered].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    if (sortBy === 'title') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  function getCategoryNames(task) {
    return categories
      .filter(c => task.categories.includes(c.id))
      .map(c => c.name)
      .join(', ');
  }

  async function handleStatusChange(task, newStatus) {
    onUpdateTask(task.id, { status: newStatus });
  }

  return (
    <div className="list-view">
      <FilterBar categories={categories} filters={filters} onFilterChange={setFilters} />
      <table className="list-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('title')} className="sortable">
              Title{sortIndicator('title')}
            </th>
            <th onClick={() => handleSort('status')} className="sortable">
              Status{sortIndicator('status')}
            </th>
            <th>Categories</th>
            <th onClick={() => handleSort('createdAt')} className="sortable">
              Created{sortIndicator('createdAt')}
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(task => (
            <tr key={task.id} className="list-row" onClick={() => onCardClick(task)}>
              <td className="list-title">{task.title}</td>
              <td onClick={e => e.stopPropagation()}>
                <select
                  className="list-status-select"
                  value={task.status}
                  onChange={e => handleStatusChange(task, e.target.value)}
                >
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </td>
              <td className="list-categories">{getCategoryNames(task)}</td>
              <td className="list-date">{new Date(task.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr><td colSpan={4} className="list-empty">No tasks found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 3: Add FilterBar and ListView styles**

Append to `client/src/App.css`:

```css
/* FilterBar */
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
}

.filter-chip {
  padding: 4px 10px;
  border: 1px solid #ddd;
  border-radius: 12px;
  background: #fff;
  font-size: 12px;
  cursor: pointer;
  color: #666;
  transition: all 0.15s;
}

.filter-chip.active {
  background: #111;
  color: #fff;
  border-color: #111;
}

.filter-chip:hover:not(.active) {
  background: #f5f5f5;
}

/* ListView */
.list-view {
  padding: 24px;
}

.list-table {
  width: 100%;
  border-collapse: collapse;
}

.list-table th {
  text-align: left;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
  border-bottom: 2px solid #e8e8e8;
}

.list-table th.sortable {
  cursor: pointer;
  user-select: none;
}

.list-table th.sortable:hover {
  color: #333;
}

.list-row {
  cursor: pointer;
  transition: background 0.1s;
}

.list-row:hover {
  background: #f9f9f9;
}

.list-row td {
  padding: 10px 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.list-title {
  font-weight: 500;
}

.list-status-select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  background: #fff;
}

.list-categories {
  color: #888;
  font-size: 13px;
}

.list-date {
  color: #aaa;
  font-size: 13px;
}

.list-empty {
  text-align: center;
  color: #aaa;
  padding: 40px 12px !important;
}
```

- [ ] **Step 4: Wire ListView into App.jsx**

Replace `client/src/App.jsx`:

```jsx
import { useState, useEffect } from 'react';
import * as api from './api';
import TopBar from './components/TopBar';
import KanbanBoard from './components/KanbanBoard';
import DetailPanel from './components/DetailPanel';
import ListView from './components/ListView';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('kanban');
  const [showCategories, setShowCategories] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    api.fetchTasks().then(setTasks).catch(console.error);
    api.fetchCategories().then(setCategories).catch(console.error);
  }, []);

  async function handleReorder(items) {
    setTasks(prev => {
      const updated = [...prev];
      for (const { id, status, order } of items) {
        const task = updated.find(t => t.id === id);
        if (task) {
          task.status = status;
          task.order = order;
        }
      }
      return updated;
    });
    await api.reorderTasks(items);
  }

  async function handleAddTask(status) {
    const title = prompt('Task title:');
    if (!title || !title.trim()) return;
    const task = await api.createTask({ title, status });
    setTasks(prev => [...prev, task]);
  }

  async function handleUpdateTask(id, updates) {
    const updated = await api.updateTask(id, updates);
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
    setSelectedTask(updated);
  }

  async function handleDeleteTask(id) {
    await api.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    setSelectedTask(null);
  }

  return (
    <div className="app">
      <TopBar
        view={view}
        onViewChange={setView}
        onOpenCategories={() => setShowCategories(true)}
      />
      <main className="main">
        {view === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            categories={categories}
            onReorder={handleReorder}
            onAddTask={handleAddTask}
            onCardClick={setSelectedTask}
          />
        )}
        {view === 'list' && (
          <ListView
            tasks={tasks}
            categories={categories}
            onCardClick={setSelectedTask}
            onUpdateTask={handleUpdateTask}
          />
        )}
      </main>
      {selectedTask && (
        <DetailPanel
          task={selectedTask}
          categories={categories}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}

export { STATUSES };
```

- [ ] **Step 5: Verify list view**

Run: `npm run dev`
Switch to List view. Table shows tasks, sortable columns work, status dropdown changes status, clicking a row opens detail panel. Filter chips toggle.

- [ ] **Step 6: Commit**

```bash
git add client/src/components/FilterBar.jsx client/src/components/ListView.jsx client/src/App.jsx client/src/App.css
git commit -m "feat: add ListView with sortable columns, inline status, and FilterBar"
```

---

## Task 11: CategoryModal Component

**Files:**
- Create: `client/src/components/CategoryModal.jsx`
- Modify: `client/src/App.jsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create CategoryModal.jsx**

```jsx
import { useState } from 'react';

export default function CategoryModal({ categories, onCreate, onUpdate, onDelete, onClose }) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreate(newName.trim());
    setNewName('');
  }

  function startEdit(cat) {
    setEditingId(cat.id);
    setEditName(cat.name);
  }

  function handleSaveEdit() {
    if (!editName.trim()) return;
    onUpdate(editingId, editName.trim());
    setEditingId(null);
  }

  function handleDelete(id) {
    if (confirm('Delete this category? It will be removed from all tasks.')) {
      onDelete(id);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Manage Categories</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <form className="category-form" onSubmit={handleCreate}>
            <input
              className="detail-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="New category name..."
            />
            <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>Add</button>
          </form>

          <div className="category-list">
            {categories.length === 0 && (
              <p className="detail-empty">No categories yet. Add one above.</p>
            )}
            {categories.map(cat => (
              <div key={cat.id} className="category-item">
                {editingId === cat.id ? (
                  <>
                    <input
                      className="detail-input category-edit-input"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSaveEdit()}
                      autoFocus
                    />
                    <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>Save</button>
                    <button className="btn btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <span className="category-name">{cat.name}</span>
                    <button className="btn btn-sm" onClick={() => startEdit(cat)}>Rename</button>
                    <button className="btn btn-sm btn-danger-text" onClick={() => handleDelete(cat.id)}>Delete</button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add CategoryModal styles**

Append to `client/src/App.css`:

```css
/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.modal {
  background: #fff;
  border-radius: 12px;
  width: 440px;
  max-width: 90%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e8e8e8;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
}

.category-form {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.category-form .detail-input {
  flex: 1;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.category-name {
  flex: 1;
  font-size: 14px;
}

.category-edit-input {
  flex: 1;
}

.btn-sm {
  padding: 4px 10px;
  font-size: 12px;
}

.btn-danger-text {
  color: #e55;
  background: none;
  border: none;
}

.btn-danger-text:hover {
  color: #c33;
}
```

- [ ] **Step 3: Wire CategoryModal into App.jsx**

Replace `client/src/App.jsx`:

```jsx
import { useState, useEffect } from 'react';
import * as api from './api';
import TopBar from './components/TopBar';
import KanbanBoard from './components/KanbanBoard';
import DetailPanel from './components/DetailPanel';
import ListView from './components/ListView';
import CategoryModal from './components/CategoryModal';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [view, setView] = useState('kanban');
  const [showCategories, setShowCategories] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    api.fetchTasks().then(setTasks).catch(console.error);
    api.fetchCategories().then(setCategories).catch(console.error);
  }, []);

  async function handleReorder(items) {
    setTasks(prev => {
      const updated = [...prev];
      for (const { id, status, order } of items) {
        const task = updated.find(t => t.id === id);
        if (task) {
          task.status = status;
          task.order = order;
        }
      }
      return updated;
    });
    await api.reorderTasks(items);
  }

  async function handleAddTask(status) {
    const title = prompt('Task title:');
    if (!title || !title.trim()) return;
    const task = await api.createTask({ title, status });
    setTasks(prev => [...prev, task]);
  }

  async function handleUpdateTask(id, updates) {
    const updated = await api.updateTask(id, updates);
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
    setSelectedTask(updated);
  }

  async function handleDeleteTask(id) {
    await api.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    setSelectedTask(null);
  }

  async function handleCreateCategory(name) {
    const cat = await api.createCategory({ name });
    setCategories(prev => [...prev, cat]);
  }

  async function handleUpdateCategory(id, name) {
    const updated = await api.updateCategory(id, { name });
    setCategories(prev => prev.map(c => c.id === id ? updated : c));
  }

  async function handleDeleteCategory(id) {
    await api.deleteCategory(id);
    setCategories(prev => prev.filter(c => c.id !== id));
    setTasks(prev => prev.map(t => ({
      ...t,
      categories: t.categories.filter(cid => cid !== id)
    })));
  }

  return (
    <div className="app">
      <TopBar
        view={view}
        onViewChange={setView}
        onOpenCategories={() => setShowCategories(true)}
      />
      <main className="main">
        {view === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            categories={categories}
            onReorder={handleReorder}
            onAddTask={handleAddTask}
            onCardClick={setSelectedTask}
          />
        )}
        {view === 'list' && (
          <ListView
            tasks={tasks}
            categories={categories}
            onCardClick={setSelectedTask}
            onUpdateTask={handleUpdateTask}
          />
        )}
      </main>
      {selectedTask && (
        <DetailPanel
          task={selectedTask}
          categories={categories}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
      {showCategories && (
        <CategoryModal
          categories={categories}
          onCreate={handleCreateCategory}
          onUpdate={handleUpdateCategory}
          onDelete={handleDeleteCategory}
          onClose={() => setShowCategories(false)}
        />
      )}
    </div>
  );
}

export { STATUSES };
```

- [ ] **Step 4: Verify category management**

Run: `npm run dev`
Click gear icon. Add categories, rename, delete. Verify categories appear in detail panel and as filter chips.

- [ ] **Step 5: Commit**

```bash
git add client/src/components/CategoryModal.jsx client/src/App.jsx client/src/App.css
git commit -m "feat: add CategoryModal for managing categories"
```

---

## Task 12: PWA Setup & Final Polish

**Files:**
- Create: `client/public/icon-192.png`
- Create: `client/public/icon-512.png`
- Modify: `client/src/App.css`
- Create: `.gitignore`

- [ ] **Step 1: Create .gitignore**

```
node_modules/
client/dist/
.superpowers/
```

- [ ] **Step 2: Generate simple PWA icons**

Create placeholder SVG-based icons using a simple canvas script or use solid-color PNGs. For now, create minimal placeholder files:

Run:
```bash
node -e "
import('fs').then(fs => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPj/HwADBwIAMCbHYQAAAABJRU5ErkJggg==', 'base64');
  fs.writeFileSync('client/public/icon-192.png', png);
  fs.writeFileSync('client/public/icon-512.png', png);
  console.log('Icons created');
});
"
```

Note: Replace these with proper icons before shipping. Placeholder is sufficient for PWA registration during development.

- [ ] **Step 3: Add final CSS polish**

Append to `client/src/App.css`:

```css
/* Responsive */
@media (max-width: 768px) {
  .kanban-board {
    padding: 16px;
    gap: 12px;
  }

  .kanban-column {
    min-width: 200px;
  }

  .detail-panel {
    width: 100%;
  }

  .topbar {
    padding: 12px 16px;
  }
}
```

- [ ] **Step 4: Verify full app**

Run: `npm run dev`

Verify:
1. Kanban: 4 columns, add tasks, drag between/within columns
2. List: table with sorting, filtering, inline status change
3. Detail: side panel with edit/delete
4. Categories: modal to add/rename/delete, reflected in detail panel and filters
5. PWA: browser should show install prompt (or check DevTools > Application > Manifest)

- [ ] **Step 5: Build for production**

Run: `npm run build && npm start`
Expected: App served on `http://localhost:3001` from static build.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add PWA support, responsive styles, and gitignore"
```

---

## Summary

| Task | Description | Key Files |
|------|-------------|-----------|
| 1 | Project scaffolding | package.json, server/store.js, server/index.js, client setup |
| 2 | Task API routes | server/routes/tasks.js |
| 3 | Category API routes | server/routes/categories.js |
| 4 | API client | client/src/api.js |
| 5 | TopBar component | client/src/components/TopBar.jsx |
| 6 | TaskCard component | client/src/components/TaskCard.jsx |
| 7 | KanbanColumn component | client/src/components/KanbanColumn.jsx |
| 8 | KanbanBoard + wiring | client/src/components/KanbanBoard.jsx |
| 9 | DetailPanel | client/src/components/DetailPanel.jsx |
| 10 | FilterBar + ListView | client/src/components/FilterBar.jsx, ListView.jsx |
| 11 | CategoryModal | client/src/components/CategoryModal.jsx |
| 12 | PWA + polish | icons, responsive CSS, gitignore |
