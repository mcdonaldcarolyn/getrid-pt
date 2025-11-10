import React, { useEffect, useState } from 'react';
import './LoadingPage.css';

/**
 * LoadingPage Component
 *
 * Purpose: Displays animated loading screen while API processes image
 *
 * Props: None required (purely presentational)
 *
 * Design decisions:
 * - 3-step animation shows process stages
 * - Steps activate sequentially (1 second apart)
 * - Uses internal state for animation timing
 * - Pure CSS animations for smooth performance
 * - Gives user feedback about what's happening
 * - Reduces perceived wait time
 *
 * Steps shown:
 * 1. 📸 Processing image...
 * 2. 🤖 Identifying item...
 * 3. 🗺️ Finding local options...
 */
const LoadingPage = () => {
  // Track which steps are active (for sequential animation)
  const [activeSteps, setActiveSteps] = useState([]);

  useEffect(() => {
    // Activate step 1 immediately
    setActiveSteps([0]);

    // Activate step 2 after 1 second
    const timer1 = setTimeout(() => {
      setActiveSteps([0, 1]);
    }, 1000);

    // Activate step 3 after 2 seconds
    const timer2 = setTimeout(() => {
      setActiveSteps([0, 1, 2]);
    }, 2000);

    // Cleanup timers on unmount
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []); // Run once on mount

  const steps = [
    {
      icon: '📸',
      text: 'Processing image...'
    },
    {
      icon: '🤖',
      text: 'Identifying item...'
    },
    {
      icon: '🗺️',
      text: 'Finding local options...'
    }
  ];

  return (
    <div className="loading-page">
      <div className="loading-container">
        <h2>Analyzing Your Item...</h2>

        <div className="loading-steps">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`loading-step ${activeSteps.includes(index) ? 'active' : ''}`}
            >
              <span className="step-icon">{step.icon}</span>
              <span className="step-text">{step.text}</span>
            </div>
          ))}
        </div>

        {/* Animated spinner */}
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;
