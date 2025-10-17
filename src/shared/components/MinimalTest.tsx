import React from 'react';

const MinimalTest = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: 'white', minHeight: '100vh' }}>
      <h1 style={{ color: 'red', fontSize: '32px', marginBottom: '20px' }}>
        🚨 MINIMAL TEST PAGE 🚨
      </h1>
      <p style={{ fontSize: '18px', color: 'blue' }}>
        If you can see this, React is working!
      </p>
      <div style={{ backgroundColor: 'yellow', padding: '10px', margin: '20px 0' }}>
        <strong>Debug Info:</strong>
        <ul>
          <li>Route: /hms</li>
          <li>Component: MinimalTest</li>
          <li>No contexts used</li>
          <li>Inline styles only</li>
        </ul>
      </div>
    </div>
  );
};

export default MinimalTest;