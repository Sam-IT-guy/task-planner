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
