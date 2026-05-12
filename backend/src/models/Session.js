import { withConnection } from "../config/db.js";

function toUserProjection(row) {
  if (!row) return null;
  return {
    _id: row.id,
    name: row.name,
    email: row.email,
    profileImage: row.profile_image,
    clerkId: row.clerk_id,
  };
}

function toSession(row, opts = {}) {
  // Keep a Mongoose-ish doc shape used by controllers
  const host = opts.host || null;
  const participant = opts.participant || null;

  return {
    _id: row.id,
    problem: row.problem,
    difficulty: row.difficulty,
    host,
    participant,
    status: row.status,
    callId: row.call_id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    // mimic mongoose doc methods used in controllers
    async save() {
      if (!this._id) return;
      const nextParticipantId = this.participant?._id ?? this.participant?._id ?? null;
      await withConnection(async (conn) => {
        await conn.execute(
          `UPDATE sessions
           SET participant_user_id = ?, status = ? , updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [nextParticipantId, this.status, this._id]
        );
      });
    },
  };
}

function sessionIdToString(session) {
  // used for Stream custom payload: session._id.toString()
  // with our shape, _id is numeric/string already.
  return String(session._id);
}

export default {
  async create({ problem, difficulty, host, callId }) {
    return withConnection(async (conn) => {
      const [result] = await conn.execute(
        `INSERT INTO sessions (problem, difficulty, host_user_id, participant_user_id, status, call_id)
         VALUES (?, ?, ?, NULL, 'active', ?)`,
        [problem, difficulty, host, callId]
      );

      const sessionId = result.insertId;
      const [rows] = await conn.execute(
        `SELECT s.id, s.problem, s.difficulty, s.status, s.call_id,
                s.created_at as createdAt, s.updated_at as updatedAt,
                u_host.id as host_id, u_host.name as host_name, u_host.email as host_email,
                u_host.profile_image as host_profile_image, u_host.clerk_id as host_clerk_id,
                u_part.id as participant_id, u_part.name as participant_name, u_part.email as participant_email,
                u_part.profile_image as participant_profile_image, u_part.clerk_id as participant_clerk_id
         FROM sessions s
         LEFT JOIN users u_host ON u_host.id = s.host_user_id
         LEFT JOIN users u_part ON u_part.id = s.participant_user_id
         WHERE s.id = ?`,
        [sessionId]
      );

      const row = rows[0];
      const hostUser = row ? toUserProjection({
        id: row.host_id,
        name: row.host_name,
        email: row.host_email,
        profile_image: row.host_profile_image,
        clerk_id: row.host_clerk_id,
      }) : null;

      const participantUser = row ? toUserProjection({
        id: row.participant_id,
        name: row.participant_name,
        email: row.participant_email,
        profile_image: row.participant_profile_image,
        clerk_id: row.participant_clerk_id,
      }) : null;

      return toSession(row, { host: hostUser, participant: participantUser });
    });
  },

  async find({ status, $or }) {
    return withConnection(async (conn) => {
      // handle only the query patterns used in controllers
      if (status && $or) {
        const hostId = $or[0].host ?? null;
        const participantId = $or[1].participant ?? null;
        const [rows] = await conn.execute(
          `SELECT s.id, s.problem, s.difficulty, s.status, s.call_id,
                  s.created_at as createdAt, s.updated_at as updatedAt,
                  u_host.id as host_id, u_host.name as host_name, u_host.email as host_email,
                  u_host.profile_image as host_profile_image, u_host.clerk_id as host_clerk_id,
                  u_part.id as participant_id, u_part.name as participant_name, u_part.email as participant_email,
                  u_part.profile_image as participant_profile_image, u_part.clerk_id as participant_clerk_id
           FROM sessions s
           LEFT JOIN users u_host ON u_host.id = s.host_user_id
           LEFT JOIN users u_part ON u_part.id = s.participant_user_id
           WHERE s.status = ? AND (s.host_user_id = ? OR s.participant_user_id = ?)
           ORDER BY s.created_at DESC
           LIMIT 20`,
          [status, hostId, participantId]
        );

        return rows.map((row) =>
          toSession(row, {
            host: toUserProjection({
              id: row.host_id,
              name: row.host_name,
              email: row.host_email,
              profile_image: row.host_profile_image,
              clerk_id: row.host_clerk_id,
            }),
            participant: toUserProjection({
              id: row.participant_id,
              name: row.participant_name,
              email: row.participant_email,
              profile_image: row.participant_profile_image,
              clerk_id: row.participant_clerk_id,
            }),
          })
        );
      }

      if (status) {
        const [rows] = await conn.execute(
          `SELECT s.id, s.problem, s.difficulty, s.status, s.call_id,
                  s.created_at as createdAt, s.updated_at as updatedAt,
                  u_host.id as host_id, u_host.name as host_name, u_host.email as host_email,
                  u_host.profile_image as host_profile_image, u_host.clerk_id as host_clerk_id,
                  u_part.id as participant_id, u_part.name as participant_name, u_part.email as participant_email,
                  u_part.profile_image as participant_profile_image, u_part.clerk_id as participant_clerk_id
           FROM sessions s
           LEFT JOIN users u_host ON u_host.id = s.host_user_id
           LEFT JOIN users u_part ON u_part.id = s.participant_user_id
           WHERE s.status = ?
           ORDER BY s.created_at DESC
           LIMIT 20`,
          [status]
        );

        return rows.map((row) =>
          toSession(row, {
            host: toUserProjection({
              id: row.host_id,
              name: row.host_name,
              email: row.host_email,
              profile_image: row.host_profile_image,
              clerk_id: row.host_clerk_id,
            }),
            participant: toUserProjection({
              id: row.participant_id,
              name: row.participant_name,
              email: row.participant_email,
              profile_image: row.participant_profile_image,
              clerk_id: row.participant_clerk_id,
            }),
          })
        );
      }

      return [];
    });
  },

  async findById(id) {
    return withConnection(async (conn) => {
      const [rows] = await conn.execute(
        `SELECT s.id, s.problem, s.difficulty, s.status, s.call_id,
                s.created_at as createdAt, s.updated_at as updatedAt,
                u_host.id as host_id, u_host.name as host_name, u_host.email as host_email,
                u_host.profile_image as host_profile_image, u_host.clerk_id as host_clerk_id,
                u_part.id as participant_id, u_part.name as participant_name, u_part.email as participant_email,
                u_part.profile_image as participant_profile_image, u_part.clerk_id as participant_clerk_id
         FROM sessions s
         LEFT JOIN users u_host ON u_host.id = s.host_user_id
         LEFT JOIN users u_part ON u_part.id = s.participant_user_id
         WHERE s.id = ? LIMIT 1`,
        [id]
      );

      const row = rows[0];
      if (!row) return null;

      return toSession(row, {
        host: toUserProjection({
          id: row.host_id,
          name: row.host_name,
          email: row.host_email,
          profile_image: row.host_profile_image,
          clerk_id: row.host_clerk_id,
        }),
        participant: toUserProjection({
          id: row.participant_id,
          name: row.participant_name,
          email: row.participant_email,
          profile_image: row.participant_profile_image,
          clerk_id: row.participant_clerk_id,
        }),
      });
    });
  },
};

