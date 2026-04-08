export default function ContentHeader({
  title,
  viewMode,
  onViewModeChange,
  onOpenLabels,
  onOpenUserSettings,
}) {
  return (
    <div className="content-header">
      <h1 className="content-header-title">{title}</h1>
      <div className="content-header-actions">
        <div className="view-switcher">
          <button
            className={`view-btn ${viewMode === 'board' ? 'active' : ''}`}
            onClick={() => onViewModeChange('board')}
          >Board</button>
          <button
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => onViewModeChange('grid')}
          >Grid</button>
          <button
            className={`view-btn ${viewMode === 'gantt' ? 'active' : ''}`}
            onClick={() => onViewModeChange('gantt')}
          >Gantt</button>
        </div>
        <button className="icon-btn" onClick={onOpenLabels} title="Manage Labels">{'\u{1F3F7}'}</button>
        <button className="icon-btn" onClick={onOpenUserSettings} title="User Settings">{'\u{1F464}'}</button>
      </div>
    </div>
  );
}
