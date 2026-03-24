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
