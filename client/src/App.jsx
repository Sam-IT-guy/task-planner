import { useState, useEffect } from 'react';
import * as api from './api';
import Sidebar from './components/Sidebar';
import ContentHeader from './components/ContentHeader';
import PlanCreateModal from './components/PlanCreateModal';
import PlanView from './components/PlanView';
import MyTasksView from './components/MyTasksView';
import DetailPanel from './components/DetailPanel';
import LabelManager from './components/LabelManager';
import UserSettingsModal from './components/UserSettingsModal';

export default function App() {
  const [plans, setPlans] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [labels, setLabels] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({ currentUserId: null, pinnedPlanIds: [], sidebarCollapsed: false });
  const [activeView, setActiveView] = useState('myTasks');
  const [activePlanId, setActivePlanId] = useState(null);
  const [viewMode, setViewMode] = useState('board');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showLabelManager, setShowLabelManager] = useState(false);
  const [showPlanCreate, setShowPlanCreate] = useState(false);
  const [showUserSettings, setShowUserSettings] = useState(false);

  const activePlan = plans.find(p => p.id === activePlanId);
  const currentUser = users.find(u => u.id === settings.currentUserId);

  useEffect(() => {
    Promise.all([
      api.fetchPlans(),
      api.fetchTasks(),
      api.fetchLabels(),
      api.fetchUsers(),
      api.fetchSettings(),
    ]).then(([p, t, l, u, s]) => {
      setPlans(p);
      setTasks(t);
      setLabels(l);
      setUsers(u);
      setSettings(s);
    }).catch(console.error);
  }, []);

  // Navigation
  function handleSelectPlan(planId) {
    setActiveView('plan');
    setActivePlanId(planId);
  }

  function handleGoToMyTasks() {
    setActiveView('myTasks');
    setActivePlanId(null);
  }

  // Plan CRUD
  async function handleCreatePlan(data) {
    const plan = await api.createPlan(data);
    setPlans(prev => [...prev, plan]);
    handleSelectPlan(plan.id);
  }

  async function handleUpdatePlan(id, updates) {
    const updated = await api.updatePlan(id, updates);
    setPlans(prev => prev.map(p => p.id === id ? updated : p));
  }

  async function handleDeletePlan(id) {
    await api.deletePlan(id);
    setPlans(prev => prev.filter(p => p.id !== id));
    setTasks(prev => prev.filter(t => t.planId !== id));
    handleGoToMyTasks();
  }

  async function handleAddBucket(planId, data) {
    const updated = await api.addBucket(planId, data);
    setPlans(prev => prev.map(p => p.id === planId ? updated : p));
  }

  async function handleUpdateBucket(planId, bucketId, data) {
    const updated = await api.updateBucket(planId, bucketId, data);
    setPlans(prev => prev.map(p => p.id === planId ? updated : p));
  }

  async function handleDeleteBucket(planId, bucketId) {
    const updated = await api.deleteBucket(planId, bucketId);
    setPlans(prev => prev.map(p => p.id === planId ? updated : p));
    api.fetchTasks().then(setTasks).catch(console.error);
  }

  // Task CRUD
  async function handleAddTask(planId, bucketId, taskData) {
    const task = await api.createTask({
      ...taskData,
      planId,
      bucketId,
      ownerId: settings.currentUserId,
      progress: taskData.progress || 'not_started',
    });
    setTasks(prev => [...prev, task]);
  }

  async function handleUpdateTask(id, updates) {
    const updated = await api.updateTask(id, updates);
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
    if (selectedTask && selectedTask.id === id) setSelectedTask(updated);
  }

  async function handleDeleteTask(id) {
    await api.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    setSelectedTask(null);
  }

  async function handleReorder(items) {
    setTasks(prev => {
      const updated = [...prev];
      for (const { id, bucketId, order } of items) {
        const task = updated.find(t => t.id === id);
        if (task) { task.bucketId = bucketId; task.order = order; }
      }
      return updated;
    });
    await api.reorderTasks(items);
  }

  // Label handlers
  async function handleCreateLabel(data) {
    const label = await api.createLabel(data);
    setLabels(prev => [...prev, label]);
  }

  async function handleUpdateLabel(id, data) {
    const updated = await api.updateLabel(id, data);
    setLabels(prev => prev.map(l => l.id === id ? updated : l));
  }

  async function handleDeleteLabel(id) {
    await api.deleteLabel(id);
    setLabels(prev => prev.filter(l => l.id !== id));
    setTasks(prev => prev.map(t => ({ ...t, labels: (t.labels || []).filter(lid => lid !== id) })));
  }

  // User handlers
  async function handleCreateUser(data) {
    const user = await api.createUser(data);
    setUsers(prev => [...prev, user]);
  }

  async function handleUpdateUser(id, data) {
    const updated = await api.updateUser(id, data);
    setUsers(prev => prev.map(u => u.id === id ? updated : u));
  }

  async function handleDeleteUser(id) {
    await api.deleteUser(id);
    setUsers(prev => prev.filter(u => u.id !== id));
  }

  // Subtask handlers
  async function handleAddSubtask(taskId, data) {
    const updated = await api.addSubtask(taskId, data);
    setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
    if (selectedTask && selectedTask.id === taskId) setSelectedTask(updated);
  }

  async function handleUpdateSubtask(taskId, subtaskId, data) {
    const updated = await api.updateSubtask(taskId, subtaskId, data);
    setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
    if (selectedTask && selectedTask.id === taskId) setSelectedTask(updated);
  }

  async function handleDeleteSubtask(taskId, subtaskId) {
    const updated = await api.deleteSubtask(taskId, subtaskId);
    setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
    if (selectedTask && selectedTask.id === taskId) setSelectedTask(updated);
  }

  // Settings
  async function handleUpdateSettings(updates) {
    const updated = await api.updateSettings(updates);
    setSettings(updated);
  }

  async function handleToggleSidebar() {
    const updated = await api.updateSettings({ sidebarCollapsed: !settings.sidebarCollapsed });
    setSettings(updated);
  }

  function handleTogglePin(planId) {
    const pins = settings.pinnedPlanIds || [];
    const newPins = pins.includes(planId) ? pins.filter(id => id !== planId) : [...pins, planId];
    handleUpdateSettings({ pinnedPlanIds: newPins });
  }

  const headerTitle = activeView === 'myTasks' ? 'My Tasks' : (activePlan?.name || 'Plan');

  return (
    <div className={`app ${settings.sidebarCollapsed ? 'app--sidebar-collapsed' : ''}`}>
      <Sidebar
        plans={plans}
        activePlanId={activePlanId}
        activeView={activeView}
        settings={settings}
        onSelectPlan={handleSelectPlan}
        onGoToMyTasks={handleGoToMyTasks}
        onNewPlan={() => setShowPlanCreate(true)}
        onToggleSidebar={handleToggleSidebar}
        onTogglePin={handleTogglePin}
      />

      <main className="main-content">
        <ContentHeader
          title={headerTitle}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenLabels={() => setShowLabelManager(true)}
          onOpenUserSettings={() => setShowUserSettings(true)}
        />

        <div className="view-area">
          {activeView === 'myTasks' && (
            <MyTasksView
              tasks={tasks}
              labels={labels}
              plans={plans}
              users={users}
              viewMode={viewMode}
              onReorder={handleReorder}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onCardClick={setSelectedTask}
            />
          )}
          {activeView === 'plan' && activePlan && (
            <PlanView
              plan={activePlan}
              tasks={tasks}
              labels={labels}
              plans={plans}
              users={users}
              viewMode={viewMode}
              onReorder={handleReorder}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onCardClick={setSelectedTask}
            />
          )}
        </div>
      </main>

      {selectedTask && (
        <DetailPanel
          task={selectedTask}
          labels={labels}
          plans={plans}
          users={users}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          onAddSubtask={handleAddSubtask}
          onUpdateSubtask={handleUpdateSubtask}
          onDeleteSubtask={handleDeleteSubtask}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {showPlanCreate && (
        <PlanCreateModal
          onCreatePlan={handleCreatePlan}
          onClose={() => setShowPlanCreate(false)}
        />
      )}

      {showLabelManager && (
        <LabelManager
          labels={labels}
          onCreate={handleCreateLabel}
          onUpdate={handleUpdateLabel}
          onDelete={handleDeleteLabel}
          onClose={() => setShowLabelManager(false)}
        />
      )}

      {showUserSettings && (
        <UserSettingsModal
          users={users}
          currentUserId={settings.currentUserId}
          onCreate={handleCreateUser}
          onUpdate={handleUpdateUser}
          onDelete={handleDeleteUser}
          onSetCurrentUser={(id) => handleUpdateSettings({ currentUserId: id })}
          onClose={() => setShowUserSettings(false)}
        />
      )}
    </div>
  );
}
