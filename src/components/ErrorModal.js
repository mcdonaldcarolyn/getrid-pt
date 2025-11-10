import React from 'react';
import './ErrorModal.css';

/**
 * ErrorModal Component
 *
 * Purpose: Displays error messages in a modal overlay
 *
 * Props:
 * - isOpen (boolean): Controls modal visibility
 * - message (string): Error message to display
 * - onClose (function): Callback when user closes modal
 */
const ErrorModal = ({ isOpen, message, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="error-modal-overlay" onClick={onClose}>
      <div className="error-modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>⚠️ Error</h3>
        <p className="error-message">{message}</p>
        <button className="error-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};

export default ErrorModal;