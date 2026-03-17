// ─────────────────────────────────────────────────────────────────
// src/hooks/authenticate.js  ← AUTH + RBAC HOOKS
//
// RESPONSIBILITY: Provide two preHandler hooks used by protected routes.
//
//   authenticate        → verifies JWT, attaches request.currentUser
//   authorizeRole(...r) → checks user role matches allowed roles
//
// USAGE IN ROUTES:
//   { preHandler: [authenticate] }                        → any logged-in user
//   { preHandler: [authenticate, authorizeRole("lawyer")] } → lawyers only
//
// FLOW:
//   Request → authenticate (verify JWT + fetch user) → authorizeRole (check role)
//           → route handler runs  (or 401/403 returned and handler skipped)
// ─────────────────────────────────────────────────────────────────
import { User }                         from "../models/index.js";
import { unauthorized, forbidden, sendError } from "../utils/errors.js";

// ── authenticate ──────────────────────────────────────────────────
export async function authenticate(request, reply) {
  try {
    // Reads Authorization: Bearer <token>
    // Verifies HMAC-SHA256 signature against JWT_SECRET
    // Sets request.user = decoded payload { id, role, iat, exp }
    await request.jwtVerify();

    // Fetch full user record from DB using id from token
    const user = await User.findByPk(request.user.id);
    if (!user) {
      return sendError(reply, unauthorized("User account not found"));
    }

    // Attach full user to request so route handlers can use it
    request.currentUser = user;

  } catch (err) {
    return sendError(reply, unauthorized("Invalid or expired token"));
  }
}

// ── authorizeRole ─────────────────────────────────────────────────
// Factory: returns a preHandler that checks the user's role.
// Must run AFTER authenticate (needs request.currentUser).
export function authorizeRole(...allowedRoles) {
  return async function (request, reply) {
    if (!allowedRoles.includes(request.currentUser?.role)) {
      return sendError(
        reply,
        forbidden(`Access denied. Required role: ${allowedRoles.join(" or ")}`)
      );
    }
  };
}

// ── RBAC policy reference ─────────────────────────────────────────
// Documents which role is allowed on each action.
// Routes enforce this using authorizeRole().
export const POLICIES = {
  "cases:read_all":   ["lawyer"],
  "cases:read_own":   ["client"],
  "cases:create":     ["client"],
  "cases:update":     ["lawyer"],
  "cases:stats":      ["lawyer"],
  "docs:upload":      ["lawyer", "client"],
  "users:read_self":  ["lawyer", "client"],
};