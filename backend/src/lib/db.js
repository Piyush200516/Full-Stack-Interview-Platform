import { getDBPool } from "../config/db.js";

export const connectDB = async () => {
  try {
    await getDBPool();
    console.log("✅ Connected to MySQL");
  } catch (error) {
    console.error("❌ Error connecting to MySQL", error);
    process.exit(1);
  }
};

