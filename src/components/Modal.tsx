import React from 'react';
import styles from './Modal.module.css';
import { Icons } from './Icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
    danger?: boolean;
    loading?: boolean;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  primaryAction,
  secondaryAction
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>{title}</h3>
          <button className={styles.closeBtn} onClick={onClose}>
            <Icons.Close size={20} />
          </button>
        </div>
        
        <div className={styles.content}>
          {description && <p className={styles.description}>{description}</p>}
          {children}
        </div>

        <div className={styles.footer}>
          {secondaryAction && (
            <button 
              className={styles.secondaryBtn} 
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </button>
          )}
          {primaryAction && (
            <button
              className={`${styles.primaryBtn} ${primaryAction.danger ? styles.danger : ''}`}
              onClick={primaryAction.onClick}
              disabled={primaryAction.loading}
            >
              {primaryAction.loading ? 'Processing...' : primaryAction.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
