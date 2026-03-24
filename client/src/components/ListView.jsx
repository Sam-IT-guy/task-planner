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
