import { loginBodySchema, registerBodySchema, authResponseSchema }
  from "../schemas/auth.schema.js";
import { registerUser, loginUser } from "../services/auth.service.js";
import { sendError, sendSuccess }  from "../utils/errors.js";

export default async function authRoutes(fastify) {

  fastify.post("/register", {
    schema: {
      body:     registerBodySchema,
      response: authResponseSchema,
    },
  }, async (request, reply) => {
    try {
      const user  = await registerUser(request.body);
      const token = fastify.jwt.sign({ id: user.id, role: user.role });
      return sendSuccess(reply, { data: { token, user } }, 201);
    } catch (err) {
      return sendError(reply, err);
    }
  });

  fastify.post("/login", {
    schema: {
      body:     loginBodySchema,
      response: authResponseSchema,
    },
  }, async (request, reply) => {
    try {
      const { email, password, role } = request.body;
      const user  = await loginUser(email, password, role);
      const token = fastify.jwt.sign({ id: user.id, role: user.role });
      return sendSuccess(reply, { data: { token, user } });
    } catch (err) {
      return sendError(reply, err);
    }
  });
}
