import sequelize from "../config/database.js";
import User      from "./User.model.js";
import Case      from "./Case.model.js";

// One user (as client) can file many cases
User.hasMany(Case, { foreignKey: "clientId", as: "filedCases" });

// Each case belongs to one client (user)
Case.belongsTo(User, { foreignKey: "clientId", as: "client" });

export { sequelize, User, Case };
export default sequelize;
