
import { authenticate }                   from "../hooks/authenticate.js";
import { getUserById, getAllLawyers }      from "../services/user.service.js";
import { sendError, sendSuccess }         from "../utils/errors.js";

export default async function usersRoutes(fastify) {

  fastify.get("/me", {
    preHandler: [authenticate],
  }, async (request, reply) => {
    try {
      const user = await getUserById(request.currentUser.id);
      return sendSuccess(reply, { data: { user } });
    } catch (err) {
      return sendError(reply, err);
    }
  });

  fastify.get("/lawyers", {
    preHandler: [authenticate],
  }, async (request, reply) => {
    try {
      const lawyers = await getAllLawyers();
      return sendSuccess(reply, { data: { lawyers } });
    } catch (err) {
      return sendError(reply, err);
    }
  });
}