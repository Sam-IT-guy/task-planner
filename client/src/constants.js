export const PLAN_TEMPLATES = {
  basic: { name: "Basic", buckets: ["Not started", "In progress", "Completed"] },
  kanban: { name: "Kanban", buckets: ["To Do", "Doing", "Done"] },
  agile: { name: "Agile/Scrum", buckets: ["Backlog", "Sprint Backlog", "In Progress", "Review", "Done"] },
  waterfall: { name: "Waterfall/PMBOK", buckets: ["Initiating", "Planning", "Executing", "Monitoring & Controlling", "Closing"] },
};

export const PRIORITIES = ['high', 'medium', 'low'];

export const PROGRESS_STATES = ['not_started', 'in_progress', 'completed'];

export const DEFAULT_LABEL_COLORS = [
  '#E74C3C',
  '#E67E22',
  '#F1C40F',
  '#2ECC71',
  '#1ABC9C',
  '#3498DB',
  '#9B59B6',
  '#E91E63',
  '#795548',
  '#607D8B',
];
