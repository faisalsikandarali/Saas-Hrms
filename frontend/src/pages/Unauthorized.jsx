import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Unauthorized.css';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="unauthorized-page">
      <div className="unauthorized-container">
        <div className="unauthorized-icon">
          <i className="fas fa-exclamation-triangle"></i>
        </div>
        <h1>Unauthorized Access</h1>
        <p>You don't have permission to access this page.</p>
        <p className="unauthorized-hint">Please contact your administrator if you believe this is an error.</p>
        <button 
          className="btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Go to Dashboard
        </button>
        <button 
          className="btn-secondary"
          onClick={() => navigate('/')}
        >
          Go to Home
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;