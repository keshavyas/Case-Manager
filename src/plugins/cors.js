// src/plugins/cors.js
// ─────────────────────────────────────────────────────────────────
// CORS PLUGIN
// Allows the React frontend (port 5173) to call this API (port 3001).
// Without this, browsers block cross-origin requests.
// ─────────────────────────────────────────────────────────────────
'use strict';

var fp         = require('fastify-plugin');
var fastifyCors = require('@fastify/cors');

async function corsPlugin(fastify) {
  fastify.register(fastifyCors, {
    origin:         [process.env.FRONTEND_URL || 'http://localhost:5173', 'http://localhost:3000'],
    methods:        ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials:    true,
  });
}

// fp() makes this plugin's decorations available app-wide (not just scoped)
module.exports = fp(corsPlugin);