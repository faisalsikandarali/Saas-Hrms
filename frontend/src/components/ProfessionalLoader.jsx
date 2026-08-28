import React, { useState, useEffect } from 'react';
import './ProfessionalLoader.css';

const ProfessionalLoader = ({ loading = true, minDuration = 1000 }) => {
  const [showLoader, setShowLoader] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loadingPhase, setLoadingPhase] = useState('initializing');

  useEffect(() => {
    if (!loading) {
      // When loading is complete, still show loader for minimum duration
      const timer = setTimeout(() => {
        setShowLoader(false);
      }, minDuration);
      
      return () => clearTimeout(timer);
    } else {
      setShowLoader(true);
      setProgress(0);
      setLoadingPhase('initializing');
      
      // Simulate progress and phase changes
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) return 100;
          const increment = Math.random() * 15;
          const newProgress = prev + increment;
          
          // Update loading phase based on progress
          if (newProgress < 30) {
            setLoadingPhase('initializing');
          } else if (newProgress < 60) {
            setLoadingPhase('loading');
          } else if (newProgress < 90) {
            setLoadingPhase('processing');
          } else {
            setLoadingPhase('finalizing');
          }
          
          return newProgress;
        });
      }, 50);
      
      return () => clearInterval(progressInterval);
    }
  }, [loading, minDuration]);

  if (!showLoader) return null;

  const phaseMessages = {
    initializing: 'Initializing your workspace...',
    loading: 'Loading your data...',
    processing: 'Processing information...',
    finalizing: 'Almost there...'
  };

  return (
    <div className="professional-loader-overlay">
      <div className="professional-loader">
        <div className="loader-logo">
          <div className="logo-icon">
            <i className="fas fa-users-cog"></i>
          </div>
          <div className="logo-text">
            <span className="logo-name">HRMS</span>
            <span className="logo-tagline">Human Resource Management</span>
          </div>
        </div>
        
        <div className="loader-animation">
          <div className="spinner-container">
            <div className="spinner-ring"></div>
            <div className="spinner-ring spinner-ring-secondary"></div>
            <div className="spinner-ring spinner-ring-tertiary"></div>
            <div className="spinner-dot"></div>
          </div>
        </div>
        
        <div className="loader-text">
          <p className="loader-message">{phaseMessages[loadingPhase]}</p>
          <div className="loader-progress-container">
            <div className="loader-progress-bar">
              <div 
                className="loader-progress-fill" 
                style={{ width: `${Math.min(progress, 100)}%` }}
              ></div>
            </div>
            <span className="loader-percentage">{Math.round(Math.min(progress, 100))}%</span>
          </div>
        </div>
        
        <div className="loader-status">
          <div className="status-item">
            <div className={`status-dot ${loadingPhase === 'initializing' ? 'active' : progress > 30 ? 'completed' : ''}`}></div>
            <span>Initialize</span>
          </div>
          <div className="status-item">
            <div className={`status-dot ${loadingPhase === 'loading' ? 'active' : progress > 60 ? 'completed' : ''}`}></div>
            <span>Load Data</span>
          </div>
          <div className="status-item">
            <div className={`status-dot ${loadingPhase === 'processing' ? 'active' : progress > 90 ? 'completed' : ''}`}></div>
            <span>Process</span>
          </div>
          <div className="status-item">
            <div className={`status-dot ${loadingPhase === 'finalizing' ? 'active' : progress >= 100 ? 'completed' : ''}`}></div>
            <span>Complete</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalLoader;