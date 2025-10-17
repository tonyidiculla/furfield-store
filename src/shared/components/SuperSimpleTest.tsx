import React from 'react';

const SuperSimpleTest = () => {
  console.log('SuperSimpleTest rendering');
  
  return (
    <div>
      <h1>Super Simple Test</h1>
      <p>If you can see this, the routing works!</p>
      <p>Current time: {new Date().toString()}</p>
    </div>
  );
};

export default SuperSimpleTest;