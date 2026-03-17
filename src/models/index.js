// ─────────────────────────────────────────────────────────────────
// src/models/index.js  ← MODEL REGISTRY + ASSOCIATIONS
//
// RESPONSIBILITY:
//   1. Import all models
//   2. Define relationships between them (associations)
//   3. Export everything from one place
//
// WHY A CENTRAL INDEX?
// User.model.js importing Case and Case.model.js importing User
// creates a circular dependency → Node.js deadlock.
// Both models import only sequelize. This file imports both and
// wires their relationship after both are fully loaded.
//
// ALWAYS import models from here, never directly from model files.
//   ✅  import { User, Case } from "../models/index.js"
//   ❌  import User from "../models/User.model.js"
// ─────────────────────────────────────────────────────────────────
import sequelize from "../config/database.js";
import User      from "./User.model.js";
import Case      from "./Case.model.js";

// One user (as client) can file many cases
User.hasMany(Case, { foreignKey: "clientId", as: "filedCases" });

// Each case belongs to one client (user)
Case.belongsTo(User, { foreignKey: "clientId", as: "client" });

export { sequelize, User, Case };
export default sequelize;