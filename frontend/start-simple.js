const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'dist')));

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Proxy API requests to backend
app.use('/api', (req, res) => {
  const { method, url, headers, body } = req;
  const targetUrl = `http://localhost:8000${url}`;
  
  const http = require('http');
  const options = {
    hostname: 'localhost',
    port: 8000,
    path: url,
    method: method,
    headers: headers
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    res.status(500).json({ error: 'Proxy error', message: err.message });
  });

  if (body) {
    proxyReq.write(body);
  }
  proxyReq.end();
});

app.listen(port, () => {
  console.log(`Frontend server running at http://localhost:${port}`);
  console.log(`API proxy to http://localhost:8000`);
});
