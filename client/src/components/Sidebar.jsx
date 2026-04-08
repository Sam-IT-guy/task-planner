export default function Sidebar({
  plans,
  activePlanId,
  activeView,
  settings,
  onSelectPlan,
  onGoToMyTasks,
  onNewPlan,
  onToggleSidebar,
  onTogglePin,
}) {
  const collapsed = settings.sidebarCollapsed;
  const pinned = plans.filter(p => (settings.pinnedPlanIds || []).includes(p.id));
  const unpinned = plans.filter(p => !(settings.pinnedPlanIds || []).includes(p.id));

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar-top">
        <button className="sidebar-collapse-btn" onClick={onToggleSidebar} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? '\u2630' : '\u2190'}
        </button>
      </div>

      <nav className="sidebar-nav">
        <button
          className={`sidebar-nav-item ${activeView === 'myTasks' ? 'sidebar-nav-item--active' : ''}`}
          onClick={onGoToMyTasks}
          title="My Tasks"
        >
          <span className="sidebar-nav-icon">{'\u2611'}</span>
          {!collapsed && <span className="sidebar-nav-label">My Tasks</span>}
        </button>
      </nav>

      {!collapsed && (
        <>
          {pinned.length > 0 && (
            <div className="sidebar-section">
              <div className="sidebar-section-title">Pinned</div>
              {pinned.map(p => (
                <button
                  key={p.id}
                  className={`sidebar-plan-item ${activePlanId === p.id ? 'sidebar-plan-item--active' : ''}`}
                  onClick={() => onSelectPlan(p.id)}
                >
                  <span className="sidebar-plan-dot" style={{ background: p.color }} />
                  <span className="sidebar-plan-name">{p.name}</span>
                  <button
                    className="sidebar-pin-btn sidebar-pin-btn--pinned"
                    onClick={e => { e.stopPropagation(); onTogglePin(p.id); }}
                    title="Unpin"
                  >{'\u2605'}</button>
                </button>
              ))}
            </div>
          )}

          <div className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-section-title">My Plans</span>
              <button className="sidebar-add-btn" onClick={onNewPlan} title="New Plan">+</button>
            </div>
            {unpinned.map(p => (
              <button
                key={p.id}
                className={`sidebar-plan-item ${activePlanId === p.id ? 'sidebar-plan-item--active' : ''}`}
                onClick={() => onSelectPlan(p.id)}
              >
                <span className="sidebar-plan-dot" style={{ background: p.color }} />
                <span className="sidebar-plan-name">{p.name}</span>
                <button
                  className="sidebar-pin-btn"
                  onClick={e => { e.stopPropagation(); onTogglePin(p.id); }}
                  title="Pin"
                >{'\u2606'}</button>
              </button>
            ))}
            {unpinned.length === 0 && pinned.length === 0 && (
              <div className="sidebar-empty">No plans yet</div>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
