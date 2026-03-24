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
