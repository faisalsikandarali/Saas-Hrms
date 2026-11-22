import React from 'react';
import './LoadingSkeleton.css';

const LoadingSkeleton = ({ type = 'card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className="skeleton-card">
            <div className="skeleton-header">
              <div className="skeleton-avatar"></div>
              <div className="skeleton-title"></div>
            </div>
            <div className="skeleton-content">
              <div className="skeleton-line"></div>
              <div className="skeleton-line short"></div>
            </div>
          </div>
        );
      case 'table':
        return (
          <div className="skeleton-table">
            <div className="skeleton-table-header">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton-th"></div>
              ))}
            </div>
            {[...Array(count)].map((_, rowIndex) => (
              <div key={rowIndex} className="skeleton-table-row">
                {[...Array(5)].map((_, colIndex) => (
                  <div key={colIndex} className="skeleton-td"></div>
                ))}
              </div>
            ))}
          </div>
        );
      case 'stat':
        return (
          <div className="skeleton-stat">
            <div className="skeleton-stat-icon"></div>
            <div className="skeleton-stat-content">
              <div className="skeleton-stat-value"></div>
              <div className="skeleton-stat-label"></div>
            </div>
          </div>
        );
      case 'chart':
        return (
          <div className="skeleton-chart">
            <div className="skeleton-chart-header"></div>
            <div className="skeleton-chart-body"></div>
          </div>
        );
      case 'list':
        return (
          <div className="skeleton-list">
            {[...Array(count)].map((_, i) => (
              <div key={i} className="skeleton-list-item">
                <div className="skeleton-list-icon"></div>
                <div className="skeleton-list-content">
                  <div className="skeleton-list-title"></div>
                  <div className="skeleton-list-subtitle"></div>
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return <div className="skeleton-box"></div>;
    }
  };

  return (
    <div className="loading-skeleton">
      {Array(count).fill(null).map((_, i) => (
        <React.Fragment key={i}>{renderSkeleton()}</React.Fragment>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
