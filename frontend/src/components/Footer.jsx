import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} Cà Phê AI — Project Foundation Phase</p>
      <p style={{ fontSize: '0.8rem', marginTop: '0.25rem', color: '#a67c52' }}>
        React SPA → Python REST API → MySQL Architecture
      </p>
    </footer>
  );
}
