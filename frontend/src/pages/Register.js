import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Auth.module.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
        <p className={styles.subtitle}>// create new account</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <span className={styles.prompt}>$</span>
            <span className={styles.cmd}>register --new-user</span>
          </div>

          {error && <div className={styles.error}><span className={styles.errIcon}>✗</span> {error}</div>}

          {[
            { label: 'FULL NAME', name: 'name', type: 'text', placeholder: 'John Doe' },
            { label: 'EMAIL', name: 'email', type: 'email', placeholder: 'user@domain.com' },
            { label: 'PASSWORD', name: 'password', type: 'password', placeholder: '••••••••' },
            { label: 'CONFIRM PASSWORD', name: 'confirm', type: 'password', placeholder: '••••••••' }
          ].map(f => (
            <div className={styles.field} key={f.name}>
              <label className={styles.label}>{f.label}</label>
              <div className={styles.inputWrap}>
                <span className={styles.inputPrefix}>&gt;</span>
                <input
                  className={styles.input}
                  type={f.type}
                  name={f.name}
                  placeholder={f.placeholder}
                  value={form[f.name]}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          ))}

          <button className={styles.btn} type="submit" disabled={loading}>
            {loading ? <span className={styles.spinner}></span> : null}
            {loading ? 'CREATING ACCOUNT...' : 'REGISTER →'}
          </button>
        </form>

        <p className={styles.footer}>
          Already registered? <Link to="/login">LOGIN</Link>
        </p>
      </div>
    </div>
  );
}
