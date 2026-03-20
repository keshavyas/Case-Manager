import { authenticate, authorizeRole } from '../hooks/authenticate.js';
import {
  createMatterBodySchema,
  updateMatterBodySchema,
  transitionMatterSchema,
  matterQuerySchema,
} from '../schemas/matter.schema.js';
import {
  getMatters,
  getMatter,
  createMatterHandler,
  updateMatterHandler,
  transitionMatterHandler,
  deleteMatterHandler,
} from '../controllers/matter.controller.js';

export default async function matterRoutes(fastify) {
it=20
  fastify.get('/cases/:caseId/matters', {
    preHandler: [authenticate],
    schema:     { querystring: matterQuerySchema },
  }, getMatters);

  fastify.post('/cases/:caseId/matters', {
    preHandler: [authenticate, authorizeRole('lawyer')],
    schema:     { body: createMatterBodySchema },
  }, createMatterHandler);

  fastify.get('/matters/:matterId', {
    preHandler: [authenticate],
  }, getMatter);

  fastify.patch('/matters/:matterId', {
    preHandler: [authenticate, authorizeRole('lawyer')],
    schema:     { body: updateMatterBodySchema },
  }, updateMatterHandler);

  fastify.patch('/matters/:matterId/transition', {
    preHandler: [authenticate, authorizeRole('lawyer')],
    schema:     { body: transitionMatterSchema },
  }, transitionMatterHandler);

  fastify.delete('/matters/:matterId', {
    preHandler: [authenticate, authorizeRole('lawyer')],
  }, deleteMatterHandler);
}