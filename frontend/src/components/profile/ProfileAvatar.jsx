import React, { useState, useEffect } from 'react';

/**
 * Generates 1-2 letter initials from user's full name.
 * e.g., "Nguyen Van Chung" -> "NC", "Admin" -> "A"
 */
function getInitials(name) {
  if (!name || typeof name !== 'string') return 'GC';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Hiển thị ảnh đại diện người dùng hoặc chữ cái viết tắt nếu chưa có/lỗi ảnh
export default function ProfileAvatar({ name, src = '', size = 'large', className = '' }) {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(name);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const hasImage = Boolean(src && typeof src === 'string' && src.trim() && !imgError);

  return (
    <div className={`profile-avatar-badge profile-avatar--${size} ${className}`} aria-label={`Avatar đại diện cho ${name || 'người dùng'}`}>
      {hasImage ? (
        <img
          src={src}
          alt={name || 'Ảnh đại diện'}
          className="profile-avatar-img"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="avatar-initials">{initials}</span>
      )}
    </div>
  );
}
