import React from 'react';
import styles from './Toast.module.css';

export default function Toast({ message, type = 'success' }) {
  return (
    <div className={`${styles.toast} ${styles[type]}`}>
      <span className={styles.icon}>{type === 'success' ? '✓' : '✗'}</span>
      <span className={styles.message}>{message}</span>
    </div>
  );
}
