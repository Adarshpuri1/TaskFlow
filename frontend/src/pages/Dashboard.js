import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import TaskModal from '../components/TaskModal';
import TaskCard from '../components/TaskCard';
import Toast from '../components/Toast';
import styles from './Dashboard.module.css';

const FILTERS = ['all', 'todo', 'in-progress', 'completed'];
const PRIORITIES = ['all', 'high', 'medium', 'low'];

export default function Dashboard() {
  const { user, logout, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [stats, setStats] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchTasks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;
      if (search) params.search = search;
      const res = await taskAPI.getAll(params);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => { fetchTasks(1); }, [fetchTasks]);

  useEffect(() => {
    if (isAdmin) {
      taskAPI.getStats().then(r => setStats(r.data.data)).catch(() => {});
    }
  }, [isAdmin]);

  const handleSearch = e => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleCreate = () => { setEditTask(null); setShowModal(true); };
  const handleEdit = (task) => { setEditTask(task); setShowModal(true); };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      showToast('Task deleted');
      fetchTasks(pagination.page);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  const handleSave = async (formData, id) => {
    try {
      if (id) {
        await taskAPI.update(id, formData);
        showToast('Task updated');
      } else {
        await taskAPI.create(formData);
        showToast('Task created');
      }
      setShowModal(false);
      fetchTasks(id ? pagination.page : 1);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save task', 'error');
    }
  };

  const statusCounts = tasks.reduce((acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; }, {});

  return (
    <div className={styles.layout}>
      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <span className={styles.bracket}>[</span>TF<span className={styles.bracket}>]</span>
        </div>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div className={styles.userName}>{user?.name}</div>
            <div className={styles.userRole}>{user?.role?.toUpperCase()}</div>
          </div>
        </div>

        <nav className={styles.nav}>
          <div className={styles.navSection}>STATUS</div>
          {FILTERS.map(f => (
            <button
              key={f}
              className={`${styles.navItem} ${statusFilter === f ? styles.navActive : ''}`}
              onClick={() => { setStatusFilter(f); }}
            >
              <span className={styles.navDot} data-status={f}></span>
              {f === 'all' ? 'All Tasks' : f.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              {f !== 'all' && statusCounts[f] !== undefined && (
                <span className={styles.navCount}>{statusCounts[f]}</span>
              )}
            </button>
          ))}

          <div className={styles.navSection} style={{ marginTop: 16 }}>PRIORITY</div>
          {PRIORITIES.map(p => (
            <button
              key={p}
              className={`${styles.navItem} ${priorityFilter === p ? styles.navActive : ''}`}
              onClick={() => { setPriorityFilter(p); }}
            >
              <span className={styles.navDot} data-priority={p}></span>
              {p === 'all' ? 'All Priorities' : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </nav>

        <button className={styles.logoutBtn} onClick={logout}>
          ⏻ LOGOUT
        </button>
      </aside>

      {/* MAIN */}
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>
              <span className={styles.prompt}>~/</span>tasks
            </h1>
            <p className={styles.pageDesc}>
              {pagination.total} task{pagination.total !== 1 ? 's' : ''} found
            </p>
          </div>
          <div className={styles.headerRight}>
            <form className={styles.searchForm} onSubmit={handleSearch}>
              <span className={styles.searchIcon}>⌕</span>
              <input
                className={styles.searchInput}
                type="text"
                placeholder="search tasks..."
                value={searchInput}
                onChange={e => { setSearchInput(e.target.value); if (!e.target.value) setSearch(''); }}
              />
            </form>
            <button className={styles.createBtn} onClick={handleCreate}>
              + NEW TASK
            </button>
          </div>
        </header>

        {/* Admin stats strip */}
        {isAdmin && stats && (
          <div className={styles.statsBar}>
            <div className={styles.statItem}>
              <span className={styles.statNum}>{stats.totalTasks}</span>
              <span className={styles.statLabel}>TOTAL TASKS</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statNum}>{stats.totalUsers}</span>
              <span className={styles.statLabel}>TOTAL USERS</span>
            </div>
            {stats.byStatus?.map(s => (
              <div className={styles.statItem} key={s._id}>
                <span className={styles.statNum}>{s.count}</span>
                <span className={styles.statLabel}>{s._id?.toUpperCase()}</span>
              </div>
            ))}
          </div>
        )}

        {/* Task grid */}
        {loading ? (
          <div className={styles.loadingGrid}>
            {[...Array(6)].map((_, i) => <div key={i} className={styles.skeleton}></div>)}
          </div>
        ) : tasks.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>◫</div>
            <p className={styles.emptyTitle}>NO TASKS FOUND</p>
            <p className={styles.emptyDesc}>Create your first task to get started.</p>
            <button className={styles.createBtn} onClick={handleCreate}>+ CREATE TASK</button>
          </div>
        ) : (
          <div className={styles.taskGrid}>
            {tasks.map(task => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className={styles.pagination}>
            <button
              className={styles.pageBtn}
              disabled={pagination.page === 1}
              onClick={() => fetchTasks(pagination.page - 1)}
            >← PREV</button>
            <span className={styles.pageInfo}>
              {pagination.page} / {pagination.pages}
            </span>
            <button
              className={styles.pageBtn}
              disabled={pagination.page === pagination.pages}
              onClick={() => fetchTasks(pagination.page + 1)}
            >NEXT →</button>
          </div>
        )}
      </main>

      {showModal && (
        <TaskModal
          task={editTask}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
