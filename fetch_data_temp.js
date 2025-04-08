const axios = require('axios');
const API_BASE = 'http://localhost:8888/api';
const AUTH = { username: 'admin', password: 'password' };

async function getData() {
  try {
    // 1. Authenticate
    const authRes = await axios.post(`${API_BASE}/login`, {}, { auth: AUTH });
    const token = authRes.data.token;
    
    // 2. Get first 100 formulas
    const formulasRes = await axios.get(`${API_BASE}/knowledge/points`, {
      params: {
        category: 'algebra',
        subcategory: 'equations',
        from: 0,
        to: 100
      },
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('First 100 formulas:', JSON.stringify(formulasRes.data, null, 2));

    // 3. Get first 100 problems  
    const problemsRes = await axios.get(`${API_BASE}/problems/list`, {
      params: {
        category: 'algebra',
        from: 0,
        to: 100  
      },
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('First 100 problems:', JSON.stringify(problemsRes.data, null, 2));

  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
  }
}

getData();
