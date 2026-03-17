// Used by: authenticate hook, auth routes
'use strict';

var fp         = require('fastify-plugin');
var fastifyJwt = require('@fastify/jwt');
async function jwtPlugin(fastify) {
  fastify.register(fastifyJwt, {
    secret: process.env.JWT_SECRET || 'fallback_secret_CHANGE_IN_PRODUCTION',
    sign:   { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  });
}

module.exports = fp(jwtPlugin);