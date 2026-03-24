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
