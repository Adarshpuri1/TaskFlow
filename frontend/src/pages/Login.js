import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Auth.module.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.grid}></div>
      <div className={styles.container}>
        <div className={styles.logo}>
          <span className={styles.logoBracket}>[</span>
          <span className={styles.logoText}>TASKFLOW</span>
          <span className={styles.logoBracket}>]</span>
        </div>
        <p className={styles.subtitle}>// task management system v1.0</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <span className={styles.prompt}>$</span>
            <span className={styles.cmd}>authenticate --user</span>
          </div>

          {error && <div className={styles.error}><span className={styles.errIcon}>✗</span> {error}</div>}

          <div className={styles.field}>
            <label className={styles.label}>EMAIL</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputPrefix}>&gt;</span>
              <input
                className={styles.input}
                type="email"
                name="email"
                placeholder="user@domain.com"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>PASSWORD</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputPrefix}>&gt;</span>
              <input
                className={styles.input}
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          <button className={styles.btn} type="submit" disabled={loading}>
            {loading ? <span className={styles.spinner}></span> : null}
            {loading ? 'AUTHENTICATING...' : 'LOGIN →'}
          </button>
        </form>

        <p className={styles.footer}>
          No account? <Link to="/register">REGISTER</Link>
        </p>
      </div>
    </div>
  );
}
