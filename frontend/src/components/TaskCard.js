import React from 'react';
import styles from './TaskCard.module.css';

const STATUS_COLORS = { 'todo': '#64748b', 'in-progress': '#eab308', 'completed': '#22c55e' };
const PRIORITY_COLORS = { 'high': '#ef4444', 'medium': '#f97316', 'low': '#22c55e' };

function formatDate(d) {
  if (!d) return null;
  const date = new Date(d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(d) {
  if (!d) return false;
  return new Date(d) < new Date() && true;
}

export default function TaskCard({ task, onEdit, onDelete, isAdmin }) {
  const statusColor = STATUS_COLORS[task.status] || '#64748b';
  const priorityColor = PRIORITY_COLORS[task.priority] || '#64748b';
  const overdue = task.status !== 'completed' && isOverdue(task.dueDate);

  return (
    <div className={styles.card} style={{ '--status-color': statusColor }}>
      <div className={styles.cardTop}>
        <span className={styles.priority} style={{ color: priorityColor, borderColor: priorityColor + '44', background: priorityColor + '11' }}>
          {task.priority}
        </span>
        <span className={styles.status} style={{ color: statusColor }}>
          <span className={styles.statusDot} style={{ background: statusColor }}></span>
          {task.status}
        </span>
      </div>

      <h3 className={styles.title}>{task.title}</h3>
      {task.description && <p className={styles.desc}>{task.description}</p>}

      {task.tags?.length > 0 && (
        <div className={styles.tags}>
          {task.tags.map((tag, i) => <span key={i} className={styles.tag}>#{tag}</span>)}
        </div>
      )}

      <div className={styles.meta}>
        {task.dueDate && (
          <span className={`${styles.due} ${overdue ? styles.overdue : ''}`}>
            {overdue ? '⚠ ' : '◷ '}{formatDate(task.dueDate)}
          </span>
        )}
        {isAdmin && task.user && (
          <span className={styles.owner} title={task.user.email}>
            ◉ {task.user.name || 'Unknown'}
          </span>
        )}
      </div>

      <div className={styles.actions}>
        <button className={styles.editBtn} onClick={() => onEdit(task)}>EDIT</button>
        <button className={styles.deleteBtn} onClick={() => onDelete(task._id)}>DELETE</button>
      </div>
    </div>
  );
}
