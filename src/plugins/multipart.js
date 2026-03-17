// src/plugins/multipart.js
// ─────────────────────────────────────────────────────────────────
// MULTIPART PLUGIN
// Enables multipart/form-data so routes can receive file uploads.
// Adds request.file() to route handlers.
// ─────────────────────────────────────────────────────────────────
'use strict';

var fp               = require('fastify-plugin');
var fastifyMultipart = require('@fastify/multipart');

async function multipartPlugin(fastify) {
  fastify.register(fastifyMultipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10 MB per file
      files:    1,                 // 1 file per request
    },
  });
}

module.exports = fp(multipartPlugin);