const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
app.use('/api', createProxyMiddleware({ target: 'http://localhost:5000', changeOrigin: true }));
app.listen(5501, () => console.log("Proxy running on port 5501"));
