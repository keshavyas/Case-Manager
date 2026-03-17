// src/app.js
// ─────────────────────────────────────────────────────────────────
// APP FACTORY
//
// Builds and configures the Fastify instance.
// Does NOT start the server (.listen is in server.js).
//
// ORDER:
//   1. Create Fastify with pino logger
//   2. Register plugins  → CORS, JWT, Multipart
//   3. Register routes   → health, auth, cases, users
//   4. Set error handlers → global 500 + 404
// ─────────────────────────────────────────────────────────────────
'use strict';

var Fastify = require('fastify');

// Plugins
var corsPlugin      = require('./plugins/cors');
var jwtPlugin       = require('./plugins/jwt');
var multipartPlugin = require('./plugins/multipart');

// Routes
var healthRoutes = require('./routes/health.routes');
var authRoutes   = require('./routes/auth.routes');
var casesRoutes  = require('./routes/cases.routes');
var usersRoutes  = require('./routes/users.routes');

// Utils
var errors   = require('./utils/errors');
var sendError = errors.sendError;

async function buildApp() {

  // ── Create Fastify instance ──────────────────────────────────
  // pino logger: structured JSON in production, pretty-printed in dev
  var fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'warn' : 'info',
      transport: process.env.NODE_ENV !== 'production'
        ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
        : undefined,
    },
  });

  // ── Step 1: Plugins ──────────────────────────────────────────
  // Must be registered BEFORE routes that use them
  await fastify.register(corsPlugin);
  await fastify.register(jwtPlugin);
  await fastify.register(multipartPlugin);

  // ── Step 2: Routes ───────────────────────────────────────────
  // prefix prepends to every URL inside that route file
  await fastify.register(healthRoutes);                              // /health, /health/ready
  await fastify.register(authRoutes,  { prefix: '/api/auth'  });    // /api/auth/login, /register
  await fastify.register(casesRoutes, { prefix: '/api/cases' });    // /api/cases, /api/cases/:id
  await fastify.register(usersRoutes, { prefix: '/api/users' });    // /api/users/me

  // Root discovery endpoint
  fastify.get('/', async function(request, reply) {
    return reply.send({
      success: true,
      data: {
        name:      'LexCase API',
        version:   '1.0.0',
        health:    '/health',
        endpoints: {
          login:    'POST /api/auth/login',
          register: 'POST /api/auth/register',
          me:       'GET  /api/users/me',
          cases:    'GET  /api/cases',
          stats:    'GET  /api/cases/stats',
        },
      },
    });
  });

  // ── Step 3: Error Handlers ───────────────────────────────────

  // Global error handler — catches anything not caught by route try/catch
  // Ensures ALL errors match the standard contract shape
  fastify.setErrorHandler(function(error, request, reply) {
    fastify.log.error({ err: error, url: request.url, method: request.method });

    // Fastify schema validation errors → 400 with details array
    if (error.validation) {
      return reply.status(400).send({
        success: false,
        error: {
          code:    'VALIDATION_ERROR',
          message: 'Request validation failed',
          status:  400,
          details: error.validation,
        },
      });
    }

    sendError(reply, error);
  });

  // 404 handler — override Fastify default to match error contract
  fastify.setNotFoundHandler(function(request, reply) {
    reply.status(404).send({
      success: false,
      error: {
        code:    'NOT_FOUND',
        message: 'Cannot ' + request.method + ' ' + request.url,
        status:  404,
      },
    });
  });

  return fastify;
}

module.exports = { buildApp: buildApp };