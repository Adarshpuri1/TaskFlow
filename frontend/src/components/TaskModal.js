import React, { useState, useEffect } from 'react';
import styles from './TaskModal.module.css';

const INITIAL = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '', tags: '' };

export default function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        tags: (task.tags || []).join(', ')
      });
    } else {
      setForm(INITIAL);
    }
  }, [task]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        dueDate: form.dueDate || undefined
      };
      delete payload.tagsStr;
      await onSave(payload, task?._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <div>
            <span className={styles.modalCmd}>$ task --{task ? 'edit' : 'create'}</span>
            <h2 className={styles.modalTitle}>{task ? 'Edit Task' : 'New Task'}</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>✗ {error}</div>}

          <div className={styles.field}>
            <label className={styles.label}>TITLE *</label>
            <input
              className={styles.input}
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Task title..."
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>DESCRIPTION</label>
            <textarea
              className={styles.textarea}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the task..."
              rows={3}
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>STATUS</label>
              <select className={styles.select} name="status" value={form.status} onChange={handleChange}>
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>PRIORITY</label>
              <select className={styles.select} name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>DUE DATE</label>
              <input
                className={styles.input}
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>TAGS (comma separated)</label>
              <input
                className={styles.input}
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="bug, frontend, urgent"
              />
            </div>
          </div>

          <div className={styles.btnRow}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>CANCEL</button>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? <span className={styles.spin}></span> : null}
              {loading ? 'SAVING...' : task ? 'UPDATE TASK' : 'CREATE TASK'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
