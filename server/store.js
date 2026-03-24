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
