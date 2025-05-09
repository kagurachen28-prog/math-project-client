// Mock for virtual modules imported by Vite
// This mock is used in Jest tests to simulate Vite's virtual modules

// Mock import.meta.env
const env = {
  MODE: 'test',
  BASE_URL: '/',
  PROD: false,
  DEV: true,
  SSR: false,
  // Add your environment variables here
  VITE_APP_API_URL: 'http://localhost:8888'
};

// Export mock modules
module.exports = {
  // Mock for Vite's CSS modules
  'virtual:css': {},
  
  // Mock for import.meta.env
  'virtual:env': env,
  
  // Mock for Vite's glob imports
  'virtual:glob': (pattern) => ({}),
  
  // Mock for other possible virtual modules
  'virtual:react-refresh': { refreshReg: () => {}, executeRefresh: () => {} }
};
