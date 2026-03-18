import { authenticate, authorizeRole } from "../hooks/authenticate.js";
import { createCaseBodySchema, updateCaseBodySchema, caseQuerySchema }
  from "../schemas/case.schema.js";
import {
  getStats,
  getCases,
  getCase,
  createCaseHandler,
  updateCaseHandler,
  uploadDocument,
} from "../controllers/cases.controller.js";

export default async function casesRoutes(fastify) {

  fastify.get("/stats",
    { preHandler: [authenticate, authorizeRole("lawyer")] },
    getStats
  );

  fastify.get("/",
    { preHandler: [authenticate], schema: { querystring: caseQuerySchema } },
    getCases
  );

  fastify.post("/",
    { preHandler: [authenticate, authorizeRole("client")], schema: { body: createCaseBodySchema } },
    createCaseHandler
  );

  fastify.get("/:id",
    { preHandler: [authenticate] },
    getCase
  );

  fastify.patch("/:id",
    { preHandler: [authenticate, authorizeRole("lawyer")], schema: { body: updateCaseBodySchema } },
    updateCaseHandler
  );

  fastify.post("/:id/documents",
    { preHandler: [authenticate] },
    uploadDocument
  );
}

