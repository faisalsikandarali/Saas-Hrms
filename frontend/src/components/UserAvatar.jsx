import React, { useState } from 'react';
import './UserAvatar.css';

/**
 * Enterprise User Avatar with automatic Base64 image support & initials fallback
 */
const UserAvatar = ({
  src,
  name = 'User',
  size = 'md',
  shape = 'circle',
  className = '',
  style = {},
  role,
  title
}) => {
  const [imgError, setImgError] = useState(false);

  // Compute initials
  const getInitials = (str) => {
    if (!str) return 'U';
    const parts = str.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Compute deterministic pleasant background color based on name string
  const getBgColor = (str) => {
    const palette = [
      '#4F46E5', '#2563EB', '#0D9488', '#059669', 
      '#D97706', '#E11D48', '#7C3AED', '#DB2777', 
      '#0284C7', '#475569'
    ];
    if (!str) return palette[0];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % palette.length;
    return palette[index];
  };

  // Convert size prop to pixel dimension
  const sizeMap = {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 54,
    xl: 72,
    hero: 96
  };
  const px = typeof size === 'number' ? size : (sizeMap[size] || 40);
  const fontSize = Math.max(10, Math.floor(px * 0.38));

  const hasValidImage = src && !imgError && typeof src === 'string' && src.trim().length > 10;
  const initials = getInitials(name);
  const bgColor = getBgColor(name);

  return (
    <div
      className={`evia-user-avatar size-${size} shape-${shape} ${className}`}
      style={{
        width: `${px}px`,
        height: `${px}px`,
        minWidth: `${px}px`,
        minHeight: `${px}px`,
        borderRadius: shape === 'circle' ? '50%' : '10px',
        backgroundColor: hasValidImage ? '#E2E8F0' : bgColor,
        fontSize: `${fontSize}px`,
        ...style
      }}
      title={title || name}
    >
      {hasValidImage ? (
        <img
          src={src}
          alt={name}
          className="avatar-img-element"
          onError={() => setImgError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: shape === 'circle' ? '50%' : '10px',
            display: 'block'
          }}
        />
      ) : (
        <span className="avatar-initials-text" style={{ fontSize: `${fontSize}px` }}>
          {initials}
        </span>
      )}
    </div>
  );
};

export default UserAvatar;
