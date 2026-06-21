const axios = require('axios');

async function test() {
  try {
    const res = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email: 'admin@iot-sentinel.com',
      password: 'Admin123!'
    });
    console.log('Login Response:', res.status, res.data);
  } catch (err) {
    console.error('Login Failed:', err.response ? err.response.status : err.message, err.response ? err.response.data : '');
  }
}

test();
