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
