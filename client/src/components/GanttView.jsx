import { useMemo, useRef, useState } from 'react';

const DAY_WIDTH = 36;
const ROW_HEIGHT = 40;
const HEADER_HEIGHT = 52;
const LABEL_WIDTH = 240;

const PROGRESS_COLORS = {
  not_started: '#9C9590',
  in_progress: '#1A8A7A',
  completed: '#5A9A6A',
};

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function daysBetween(a, b) {
  return Math.round((b - a) / 86400000);
}

function formatMonth(date) {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function GanttView({ tasks, plans, onCardClick }) {
  const scrollRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  // Determine date range
  const { startDate, endDate, tasksWithDates } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter to tasks that have a due date or we'll give them a default
    const items = tasks.map(t => {
      const start = t.startDate
        ? new Date(t.startDate)
        : t.createdAt ? new Date(t.createdAt) : today;
      start.setHours(0, 0, 0, 0);
      let end;
      if (t.dueDate) {
        end = new Date(t.dueDate);
        end.setHours(0, 0, 0, 0);
      } else {
        // No due date: show as 7-day bar from creation
        end = addDays(start, 7);
      }
      // Ensure at least 1 day width
      if (end <= start) end = addDays(start, 1);
      return { ...t, barStart: start, barEnd: end };
    });

    if (items.length === 0) {
      return { startDate: addDays(today, -7), endDate: addDays(today, 30), tasksWithDates: [] };
    }

    let minDate = items.reduce((m, t) => t.barStart < m ? t.barStart : m, items[0].barStart);
    let maxDate = items.reduce((m, t) => t.barEnd > m ? t.barEnd : m, items[0].barEnd);

    // Add padding
    minDate = addDays(minDate, -3);
    maxDate = addDays(maxDate, 7);

    // Ensure today is visible
    if (today < minDate) minDate = addDays(today, -3);
    if (today > maxDate) maxDate = addDays(today, 7);

    return { startDate: minDate, endDate: maxDate, tasksWithDates: items };
  }, [tasks]);

  const totalDays = daysBetween(startDate, endDate);
  const chartWidth = totalDays * DAY_WIDTH;
  const todayOffset = daysBetween(startDate, new Date()) * DAY_WIDTH;

  // Build month headers
  const months = useMemo(() => {
    const result = [];
    let current = new Date(startDate);
    current.setDate(1);
    if (current < startDate) current.setMonth(current.getMonth() + 1);

    // Include first partial month
    const firstMonth = new Date(startDate);
    const nextMonth = new Date(startDate);
    nextMonth.setDate(1);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    result.push({
      label: formatMonth(firstMonth),
      offset: 0,
      width: daysBetween(startDate, nextMonth < endDate ? nextMonth : endDate) * DAY_WIDTH,
    });

    current = nextMonth;
    while (current < endDate) {
      const next = new Date(current);
      next.setMonth(next.getMonth() + 1);
      const mEnd = next < endDate ? next : endDate;
      result.push({
        label: formatMonth(current),
        offset: daysBetween(startDate, current) * DAY_WIDTH,
        width: daysBetween(current, mEnd) * DAY_WIDTH,
      });
      current = next;
    }
    return result;
  }, [startDate, endDate]);

  // Build day columns
  const days = useMemo(() => {
    const result = [];
    for (let i = 0; i < totalDays; i++) {
      const d = addDays(startDate, i);
      result.push({
        date: d,
        day: d.getDate(),
        isWeekend: d.getDay() === 0 || d.getDay() === 6,
        offset: i * DAY_WIDTH,
      });
    }
    return result;
  }, [startDate, totalDays]);

  return (
    <div className="gantt-container">
      {/* Left labels */}
      <div className="gantt-labels">
        <div className="gantt-labels-header">Task</div>
        {tasksWithDates.map(task => {
          const plan = plans.find(p => p.id === task.planId);
          return (
            <div
              key={task.id}
              className={`gantt-label-row ${hoveredId === task.id ? 'gantt-label-row--hover' : ''}`}
              onMouseEnter={() => setHoveredId(task.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onCardClick(task)}
              style={{ height: ROW_HEIGHT }}
            >
              <span className="gantt-label-title">{task.title}</span>
              {plan && <span className="gantt-label-plan" style={{ color: plan.color }}>{plan.name}</span>}
            </div>
          );
        })}
        {tasksWithDates.length === 0 && (
          <div className="gantt-empty">No tasks to display. Add due dates to see the Gantt chart.</div>
        )}
      </div>

      {/* Chart area */}
      <div className="gantt-chart-scroll" ref={scrollRef}>
        <div className="gantt-chart" style={{ width: chartWidth }}>
          {/* Month headers */}
          <div className="gantt-months" style={{ height: 24 }}>
            {months.map((m, i) => (
              <div key={i} className="gantt-month" style={{ left: m.offset, width: m.width }}>
                {m.label}
              </div>
            ))}
          </div>

          {/* Day headers */}
          <div className="gantt-days-header" style={{ height: HEADER_HEIGHT - 24 }}>
            {days.map((d, i) => (
              <div
                key={i}
                className={`gantt-day-header ${d.isWeekend ? 'gantt-day-header--weekend' : ''}`}
                style={{ left: d.offset, width: DAY_WIDTH }}
              >
                {d.day}
              </div>
            ))}
          </div>

          {/* Grid + bars */}
          <div className="gantt-body" style={{ height: tasksWithDates.length * ROW_HEIGHT }}>
            {/* Day grid lines */}
            {days.map((d, i) => (
              <div
                key={i}
                className={`gantt-day-col ${d.isWeekend ? 'gantt-day-col--weekend' : ''}`}
                style={{ left: d.offset, width: DAY_WIDTH, height: '100%' }}
              />
            ))}

            {/* Today line */}
            {todayOffset >= 0 && todayOffset <= chartWidth && (
              <div className="gantt-today" style={{ left: todayOffset }} />
            )}

            {/* Task bars */}
            {tasksWithDates.map((task, idx) => {
              const left = daysBetween(startDate, task.barStart) * DAY_WIDTH;
              const width = Math.max(daysBetween(task.barStart, task.barEnd) * DAY_WIDTH, DAY_WIDTH);
              const color = PROGRESS_COLORS[task.progress] || PROGRESS_COLORS.not_started;
              const plan = plans.find(p => p.id === task.planId);

              return (
                <div
                  key={task.id}
                  className={`gantt-bar ${hoveredId === task.id ? 'gantt-bar--hover' : ''}`}
                  style={{
                    left,
                    width,
                    top: idx * ROW_HEIGHT + 8,
                    height: ROW_HEIGHT - 16,
                    background: plan ? plan.color + '30' : color + '30',
                    borderLeft: `3px solid ${plan ? plan.color : color}`,
                  }}
                  onMouseEnter={() => setHoveredId(task.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onCardClick(task)}
                  title={`${task.title}\n${task.barStart.toLocaleDateString()} - ${task.barEnd.toLocaleDateString()}`}
                >
                  <span className="gantt-bar-text">{task.title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
