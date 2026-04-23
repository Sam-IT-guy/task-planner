import { useState, useEffect } from 'react';
import SubtaskList from './SubtaskList';
import { PRIORITIES, PROGRESS_STATES } from '../constants';

const PROGRESS_LABELS = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' };

export default function DetailPanel({
  task,
  labels,
  plans,
  users,
  onUpdate,
  onDelete,
  onAddSubtask,
  onUpdateSubtask,
  onDeleteSubtask,
  onClose,
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority || '');
  const [startDate, setStartDate] = useState(task.startDate || '');
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [progress, setProgress] = useState(task.progress || 'not_started');
  const [assignee, setAssignee] = useState(task.assignee || '');
  const [isPrivate, setIsPrivate] = useState(task.isPrivate || false);
  const [selectedLabels, setSelectedLabels] = useState(task.labels || []);
  const [planId, setPlanId] = useState(task.planId || '');
  const [bucketId, setBucketId] = useState(task.bucketId || '');

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority || '');
    setStartDate(task.startDate || '');
    setDueDate(task.dueDate || '');
    setProgress(task.progress || 'not_started');
    setAssignee(task.assignee || '');
    setIsPrivate(task.isPrivate || false);
    setSelectedLabels(task.labels || []);
    setPlanId(task.planId || '');
    setBucketId(task.bucketId || '');
  }, [task]);

  const currentPlan = plans.find(p => p.id === planId);
  const buckets = currentPlan?.buckets || [];

  function handleSave() {
    onUpdate(task.id, {
      title,
      description,
      priority: priority || null,
      startDate: startDate || null,
      dueDate: dueDate || null,
      progress,
      assignee: assignee || null,
      isPrivate,
      labels: selectedLabels,
      planId,
      bucketId,
    });
  }

  function handleLabelToggle(labelId) {
    setSelectedLabels(prev =>
      prev.includes(labelId) ? prev.filter(id => id !== labelId) : [...prev, labelId]
    );
  }

  function handleDelete() {
    if (confirm('Delete this task?')) onDelete(task.id);
  }

  function handlePlanChange(newPlanId) {
    setPlanId(newPlanId);
    const plan = plans.find(p => p.id === newPlanId);
    if (plan && plan.buckets.length > 0) {
      setBucketId(plan.buckets[0].id);
    }
  }

  const hasChanges =
    title !== task.title ||
    description !== (task.description || '') ||
    (priority || null) !== (task.priority || null) ||
    (startDate || null) !== (task.startDate || null) ||
    (dueDate || null) !== (task.dueDate || null) ||
    progress !== (task.progress || 'not_started') ||
    (assignee || null) !== (task.assignee || null) ||
    isPrivate !== (task.isPrivate || false) ||
    JSON.stringify([...selectedLabels].sort()) !== JSON.stringify([...(task.labels || [])].sort()) ||
    planId !== (task.planId || '') ||
    bucketId !== (task.bucketId || '');

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={e => e.stopPropagation()}>
        <div className="detail-header">
          <h2 className="detail-heading">Task Details</h2>
          <button className="icon-btn" onClick={onClose}>{'\u2715'}</button>
        </div>

        <div className="detail-body">
          <label className="detail-label">Title</label>
          <input className="detail-input" value={title} onChange={e => setTitle(e.target.value)} />

          <label className="detail-label">Description</label>
          <textarea
            className="detail-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            placeholder="Add a description..."
          />

          <div className="detail-row">
            <div className="detail-field">
              <label className="detail-label">Plan</label>
              <select className="detail-select" value={planId} onChange={e => handlePlanChange(e.target.value)}>
                {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="detail-field">
              <label className="detail-label">Bucket</label>
              <select className="detail-select" value={bucketId} onChange={e => setBucketId(e.target.value)}>
                {buckets.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-field">
              <label className="detail-label">Progress</label>
              <select className="detail-select" value={progress} onChange={e => setProgress(e.target.value)}>
                {PROGRESS_STATES.map(s => <option key={s} value={s}>{PROGRESS_LABELS[s]}</option>)}
              </select>
            </div>
            <div className="detail-field">
              <label className="detail-label">Priority</label>
              <select className="detail-select" value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="">None</option>
                {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
              </select>
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-field">
              <label className="detail-label">Start Date</label>
              <input
                type="date"
                className="detail-input"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>
            <div className="detail-field">
              <label className="detail-label">Due Date</label>
              <input
                type="date"
                className="detail-input"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="detail-row">
            <div className="detail-field">
              <label className="detail-label">Assignee</label>
              <select className="detail-select" value={assignee} onChange={e => setAssignee(e.target.value)}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>

          <label className="detail-category-item" style={{ marginTop: 4 }}>
            <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} />
            Private task
          </label>

          <label className="detail-label">Labels</label>
          <div className="detail-categories">
            {labels.length === 0 && <span className="detail-empty">No labels yet</span>}
            {labels.map(label => (
              <label key={label.id} className="detail-category-item">
                <input
                  type="checkbox"
                  checked={selectedLabels.includes(label.id)}
                  onChange={() => handleLabelToggle(label.id)}
                />
                <span className="detail-label-color" style={{ background: label.color }} />
                {label.name}
              </label>
            ))}
          </div>

          <label className="detail-label">Checklist</label>
          <SubtaskList
            subtasks={task.subtasks || []}
            onAdd={(data) => onAddSubtask(task.id, data)}
            onUpdate={(subId, data) => onUpdateSubtask(task.id, subId, data)}
            onDelete={(subId) => onDeleteSubtask(task.id, subId)}
          />

          <div className="detail-meta">
            <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
            <span>Updated: {new Date(task.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="detail-footer">
          <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!hasChanges}>Save</button>
        </div>
      </div>
    </div>
  );
}
