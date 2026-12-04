import React from 'react';
import logoImg from '../../assets/images/logo.png';

/**
 * Logo component – hiển thị logo GOOD COFFEE từ ảnh thực tế.
 *
 * Props:
 *   size  – 'sm' | 'md' | 'lg' | 'xl'  (default: 'md')
 *   showText – boolean: có hiển thị tên thương hiệu bên cạnh logo không (default: false)
 *   className – className tuỳ chỉnh thêm vào wrapper
 */
export default function Logo({ size = 'md', showText = false, className = '' }) {
  // Ánh xạ kích thước logo (ảnh, tiêu đề, tagline) theo prop size
  const sizeMap = {
    sm:  { img: 32,  title: 'var(--font-size-label)', titleWeight: 'var(--font-weight-bold)', tagline: 'var(--font-size-caption-sm)' },
    md:  { img: 44,  title: 'var(--font-size-body)',  titleWeight: 'var(--font-weight-bold)', tagline: 'var(--font-size-caption-sm)' },
    lg:  { img: 64,  title: 'var(--font-size-h3)',    titleWeight: 'var(--font-weight-bold)', tagline: 'var(--font-size-caption)' },
    xl:  { img: 96,  title: 'var(--font-size-h2)',    titleWeight: 'var(--font-weight-bold)', tagline: 'var(--font-size-label)' },
  };

  const s = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`logo-component ${className}`}
      style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
    >
      <img
        src={logoImg}
        alt="GOOD COFFEE Logo"
        width={s.img}
        height={s.img}
        style={{
          objectFit: 'contain',
          borderRadius: '8px',
          display: 'block',
          flexShrink: 0,
        }}
      />
      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 'var(--line-height-tight)' }}>
          <span
            style={{
              fontFamily: 'var(--font-primary)',
              fontWeight: s.titleWeight,
              fontSize: s.title,
              color: '#c9a84c',
              letterSpacing: 'var(--letter-spacing-uppercase)',
              textTransform: 'uppercase',
            }}
          >
            GOOD COFFEE
          </span>
          <span
            style={{
              fontFamily: 'var(--font-primary)',
              fontWeight: 'var(--font-weight-medium)',
              fontSize: s.tagline,
              color: '#a08840',
              letterSpacing: 'var(--letter-spacing-label)',
            }}
          >
            Good Coffee - Good Day
          </span>
        </div>
      )}
    </div>
  );
}
