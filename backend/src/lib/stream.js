import { StreamChat } from "stream-chat";
import { StreamClient } from "@stream-io/node-sdk";
import { ENV } from "./env.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

const hasStreamCredentials = Boolean(apiKey && apiSecret);

if (!hasStreamCredentials) {
  console.error("STREAM_API_KEY or STREAM_API_SECRET is missing");
}

// Avoid crashing the server on startup when credentials are missing.
// When credentials exist, keep Stream initialization as-is.
export const chatClient = hasStreamCredentials
  ? StreamChat.getInstance(apiKey, apiSecret) // will be used chat features
  : null;

export const streamClient = hasStreamCredentials
  ? new StreamClient(apiKey, apiSecret) // will be used for video calls
  : null;

export const upsertStreamUser = async (userData) => {
  if (!chatClient) {
    // No-op to keep backend startup and event handling safe.
    return;
  }

  try {
    await chatClient.upsertUser(userData);
    console.log("Stream user upserted successfully:", userData);
  } catch (error) {
    console.error("Error upserting Stream user:", error);
  }
};

export const deleteStreamUser = async (userId) => {
  if (!chatClient) {
    // No-op to keep backend startup and event handling safe.
    return;
  }

  try {
    await chatClient.deleteUser(userId);
    console.log("Stream user deleted successfully:", userId);
  } catch (error) {
    console.error("Error deleting the Stream user:", error);
  }
};

