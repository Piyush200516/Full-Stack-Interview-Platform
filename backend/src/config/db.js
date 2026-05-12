import mysql from "mysql2/promise";

import { ENV } from "../lib/env.js";

let pool;

export async function getDBPool() {
  if (pool) return pool;

  pool = mysql.createPool({
    host: ENV.DB_HOST,
    user: ENV.DB_USER,
    password: ENV.DB_PASSWORD,
    database: ENV.DB_NAME,
    port: ENV.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: "Z",
  });

  // warm up / validate connection
  const conn = await pool.getConnection();
  conn.release();

  return pool;
}

export async function withConnection(fn) {
  const p = await getDBPool();
  const conn = await p.getConnection();
  try {
    return await fn(conn);
  } finally {
    conn.release();
  }
}

