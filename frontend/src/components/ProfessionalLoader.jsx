import React, { useState, useEffect } from 'react';
import './ProfessionalLoader.css';

const ProfessionalLoader = ({ loading = true, minDuration = 400, text = 'Synchronizing workspace...' }) => {
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setShowLoader(false);
      }, minDuration);
      return () => clearTimeout(timer);
    } else {
      setShowLoader(true);
    }
  }, [loading, minDuration]);

  if (!showLoader) return null;

  return (
    <div className="modern-luxury-loader-overlay">
      <div className="modern-luxury-loader-card">
        {/* Glow ambient circle */}
        <div className="modern-loader-ambient-glow"></div>

        {/* Orbit spinner with centered brand logo */}
        <div className="modern-loader-spinner-wrap">
          <div className="modern-loader-orbit-ring ring-outer"></div>
          <div className="modern-loader-orbit-ring ring-inner"></div>
          <div className="modern-loader-core-icon">
            <i className="fas fa-layer-group"></i>
          </div>
        </div>

        {/* Text & indeterminate shimmer bar */}
        <div className="modern-loader-content">
          <div className="modern-loader-brand">
            <span className="modern-loader-title">HRMS</span>
            <span className="modern-loader-badge">Enterprise</span>
          </div>
          <p className="modern-loader-status-text">{text}</p>
          <div className="modern-loader-line-track">
            <div className="modern-loader-line-shimmer"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalLoader;