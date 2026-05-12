import { withConnection } from "../config/db.js";

function toUserRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    name: row.name,
    email: row.email,
    profileImage: row.profileImage,
    clerkId: row.clerkId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export default {
  async create({ clerkId, email, name, profileImage }) {
    return withConnection(async (conn) => {
      const [result] = await conn.execute(
        `INSERT INTO users (clerk_id, email, name, profile_image) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           email = VALUES(email),
           name = VALUES(name),
           profile_image = VALUES(profile_image),
           updated_at = CURRENT_TIMESTAMP`,
        [clerkId, email, name, profileImage || ""]
      );

      // fetch row to keep response shape consistent
      const [rows] = await conn.execute(
        `SELECT id, clerk_id, email, name, profile_image, created_at as createdAt, updated_at as updatedAt
         FROM users WHERE clerk_id = ? LIMIT 1`,
        [clerkId]
      );
      return toUserRow(rows[0]);
    });
  },

  async findOne({ clerkId }) {
    return withConnection(async (conn) => {
      const [rows] = await conn.execute(
        `SELECT id, clerk_id, email, name, profile_image, created_at as createdAt, updated_at as updatedAt
         FROM users WHERE clerk_id = ? LIMIT 1`,
        [clerkId]
      );
      return toUserRow(rows[0]);
    });
  },

  async deleteOne({ clerkId }) {
    return withConnection(async (conn) => {
      await conn.execute(`DELETE FROM users WHERE clerk_id = ?`, [clerkId]);
    });
  },
};

