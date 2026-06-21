const axios = require('axios');

async function test() {
  try {
    // First login to get a token
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@iot-sentinel.com',
      password: 'Admin123!'
    });
    const token = loginRes.data.token;
    console.log('Login Succeeded, Token Obtained');

    // Call /me
    const meRes = await axios.get('http://localhost:5000/api/v1/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('Me Response:', meRes.status, meRes.data);
  } catch (err) {
    console.error('Test Failed:', err.response ? err.response.status : err.message, err.response ? err.response.data : '');
  }
}

test();
