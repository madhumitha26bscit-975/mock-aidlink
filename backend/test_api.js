const http = require('http');

function check(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${path}`, res => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ path, status: res.statusCode });
        } else {
          reject(new Error(`${path} returned ${res.statusCode}`));
        }
      });
    }).on('error', reject);
  });
}

async function runTests() {
  const endpoints = [
    '/api/health',
    '/api/stats',
    '/api/categories',
    '/api/resources',
    '/api/lawyers',
    '/api/directory',
    '/api/indian-rights',
    '/api/updates',
    '/api/notifications',
    '/api/feedback',
    '/api/admin/overview',
    '/api/aid-requests',
    '/api/users'
  ];

  for (const ep of endpoints) {
    const result = await check(ep);
    console.log(`PASS ${result.status} ${result.path}`);
  }
  console.log(`\nAll ${endpoints.length} Aidlink API endpoints passed!`);
}

runTests().catch(err => {
  console.error('TEST FAILED:', err.message);
  process.exit(1);
});
