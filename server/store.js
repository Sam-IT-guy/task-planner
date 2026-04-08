import { readFile, writeFile, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, '..', 'data.json');
const BACKUP_PATH = join(__dirname, '..', 'data.backup.json');

const DEFAULT_LABEL_COLORS = [
  '#E74C3C', '#E67E22', '#F1C40F', '#2ECC71', '#1ABC9C',
  '#3498DB', '#9B59B6', '#E91E63', '#795548', '#607D8B',
];

let data = {
  users: [],
  plans: [],
  tasks: [],
  labels: [],
  settings: { currentUserId: null, pinnedPlanIds: [], sidebarCollapsed: false },
};

let writeQueue = Promise.resolve();

function flush() {
  writeQueue = writeQueue.then(() =>
    writeFile(DATA_PATH, JSON.stringify(data, null, 2))
  );
  return writeQueue;
}

// Status-to-bucket mapping for migration
const STATUS_BUCKET_MAP = {
  backlog: 'Backlog',
  planning: 'Planning',
  doing: 'In Progress',
  done: 'Done',
};

const STATUS_PROGRESS_MAP = {
  backlog: 'not_started',
  planning: 'not_started',
  doing: 'in_progress',
  done: 'completed',
};

export async function init() {
  if (existsSync(DATA_PATH)) {
    const raw = await readFile(DATA_PATH, 'utf-8');
    const parsed = JSON.parse(raw);

    // Detect old format: has categories key and no plans key
    if (parsed.categories && !parsed.plans) {
      // Backup
      await copyFile(DATA_PATH, BACKUP_PATH);

      // Create default user
      const defaultUserId = uuidv4();
      const defaultUser = { id: defaultUserId, name: 'Me', initials: 'ME', color: '#C45D3E' };

      // Create default plan with buckets matching old statuses
      const defaultPlanId = uuidv4();
      const buckets = Object.entries(STATUS_BUCKET_MAP).map(([, name], i) => ({
        id: uuidv4(),
        name,
        order: i,
      }));

      const now = new Date().toISOString();
      const defaultPlan = {
        id: defaultPlanId,
        name: 'General',
        description: '',
        color: '#3498DB',
        templateId: null,
        buckets,
        pinned: false,
        createdBy: defaultUserId,
        createdAt: now,
        updatedAt: now,
      };

      // Build bucket lookup by old status name
      const statusToBucketId = {};
      Object.keys(STATUS_BUCKET_MAP).forEach((status, i) => {
        statusToBucketId[status] = buckets[i].id;
      });

      // Convert categories to labels
      const oldCategories = parsed.categories || [];
      const labels = oldCategories.map((cat, i) => ({
        id: cat.id,
        name: cat.name,
        color: DEFAULT_LABEL_COLORS[i % DEFAULT_LABEL_COLORS.length],
      }));

      // Migrate tasks
      const tasks = (parsed.tasks || []).map(t => {
        const status = t.status || 'backlog';
        const bucketId = statusToBucketId[status] || buckets[0].id;
        const { status: _status, categories: oldCats, ...rest } = t;
        return {
          ...rest,
          planId: defaultPlanId,
          bucketId,
          priority: null,
          dueDate: null,
          assignee: null,
          ownerId: defaultUserId,
          isPrivate: false,
          labels: oldCats || [],
          subtasks: [],
          progress: STATUS_PROGRESS_MAP[status] || 'not_started',
        };
      });

      data = {
        users: [defaultUser],
        plans: [defaultPlan],
        tasks,
        labels,
        settings: {
          currentUserId: defaultUserId,
          pinnedPlanIds: [],
          sidebarCollapsed: false,
        },
      };

      await flush();
    } else {
      // Already new format or empty
      data = {
        users: parsed.users || [],
        plans: parsed.plans || [],
        tasks: parsed.tasks || [],
        labels: parsed.labels || [],
        settings: parsed.settings || { currentUserId: null, pinnedPlanIds: [], sidebarCollapsed: false },
      };
    }
  } else {
    await flush();
  }
}

// ── Tasks ──────────────────────────────────────────────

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
  for (const { id, bucketId, order } of items) {
    const task = data.tasks.find(t => t.id === id);
    if (task) {
      task.bucketId = bucketId;
      task.order = order;
      task.updatedAt = new Date().toISOString();
    }
  }
  flush();
}

export function getNextOrder(bucketId) {
  const orders = data.tasks.filter(t => t.bucketId === bucketId).map(t => t.order);
  return orders.length === 0 ? 0 : Math.max(...orders) + 1;
}

// ── Plans ──────────────────────────────────────────────

export function getPlans() {
  return data.plans;
}

export function getPlan(id) {
  return data.plans.find(p => p.id === id);
}

export function createPlan(plan) {
  data.plans.push(plan);
  flush();
  return plan;
}

export function updatePlan(id, updates) {
  const idx = data.plans.findIndex(p => p.id === id);
  if (idx === -1) return null;
  data.plans[idx] = { ...data.plans[idx], ...updates, updatedAt: new Date().toISOString() };
  flush();
  return data.plans[idx];
}

export function deletePlan(id) {
  const idx = data.plans.findIndex(p => p.id === id);
  if (idx === -1) return false;
  data.plans.splice(idx, 1);
  // Delete all tasks in this plan
  data.tasks = data.tasks.filter(t => t.planId !== id);
  flush();
  return true;
}

export function addBucket(planId, bucket) {
  const plan = data.plans.find(p => p.id === planId);
  if (!plan) return null;
  plan.buckets.push(bucket);
  plan.updatedAt = new Date().toISOString();
  flush();
  return plan;
}

export function updateBucket(planId, bucketId, updates) {
  const plan = data.plans.find(p => p.id === planId);
  if (!plan) return null;
  const bucket = plan.buckets.find(b => b.id === bucketId);
  if (!bucket) return null;
  Object.assign(bucket, updates);
  plan.updatedAt = new Date().toISOString();
  flush();
  return plan;
}

export function deleteBucket(planId, bucketId) {
  const plan = data.plans.find(p => p.id === planId);
  if (!plan) return null;
  const bucketIdx = plan.buckets.findIndex(b => b.id === bucketId);
  if (bucketIdx === -1) return null;
  plan.buckets.splice(bucketIdx, 1);
  // Move tasks from deleted bucket to first bucket
  const firstBucketId = plan.buckets.length > 0 ? plan.buckets[0].id : null;
  if (firstBucketId) {
    for (const task of data.tasks) {
      if (task.planId === planId && task.bucketId === bucketId) {
        task.bucketId = firstBucketId;
        task.updatedAt = new Date().toISOString();
      }
    }
  }
  plan.updatedAt = new Date().toISOString();
  flush();
  return plan;
}

// ── Labels ─────────────────────────────────────────────

export function getLabels() {
  return data.labels;
}

export function createLabel(label) {
  data.labels.push(label);
  flush();
  return label;
}

export function updateLabel(id, updates) {
  const idx = data.labels.findIndex(l => l.id === id);
  if (idx === -1) return null;
  data.labels[idx] = { ...data.labels[idx], ...updates };
  flush();
  return data.labels[idx];
}

export function deleteLabel(id) {
  const idx = data.labels.findIndex(l => l.id === id);
  if (idx === -1) return false;
  data.labels.splice(idx, 1);
  // Remove label from all tasks
  for (const task of data.tasks) {
    task.labels = task.labels.filter(lid => lid !== id);
  }
  flush();
  return true;
}

// ── Users ──────────────────────────────────────────────

export function getUsers() {
  return data.users;
}

export function getUser(id) {
  return data.users.find(u => u.id === id);
}

export function createUser(user) {
  data.users.push(user);
  flush();
  return user;
}

export function updateUser(id, updates) {
  const idx = data.users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  data.users[idx] = { ...data.users[idx], ...updates };
  flush();
  return data.users[idx];
}

export function deleteUser(id) {
  const idx = data.users.findIndex(u => u.id === id);
  if (idx === -1) return false;
  data.users.splice(idx, 1);
  flush();
  return true;
}

// ── Settings ───────────────────────────────────────────

export function getSettings() {
  return data.settings;
}

export function updateSettings(updates) {
  data.settings = { ...data.settings, ...updates };
  flush();
  return data.settings;
}
