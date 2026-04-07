const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('🔍 Testing API endpoints...\n');
    
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:5000/api/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    
    // Test registration
    console.log('\n2. Testing user registration...');
    const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'test@example.com',
        username: 'testuser',
        password: 'testpass123'
      })
    });
    
    const registerData = await registerResponse.json();
    console.log('📝 Registration response:', registerData);
    
    if (registerResponse.ok) {
      // Test login
      console.log('\n3. Testing user login...');
      const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'testpass123'
        })
      });
      
      const loginData = await loginResponse.json();
      console.log('🔐 Login response:', loginData);
      
      if (loginResponse.ok && loginData.token) {
        // Test protected endpoint
        console.log('\n4. Testing protected endpoint...');
        const passwordsResponse = await fetch('http://localhost:5000/api/passwords', {
          headers: {
            'Authorization': `Bearer ${loginData.token}`
          }
        });
        
        const passwordsData = await passwordsResponse.json();
        console.log('🔒 Passwords response:', passwordsData);
      }
    }
    
  } catch (error) {
    console.error('❌ API Test Error:', error.message);
  }
}

testAPI();