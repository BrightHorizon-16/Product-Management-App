import "server-only";
import { createClient } from "redis";

const client = createClient({ url: process.env.REDIS_URL });
client.on("error", (error) => console.error("Redis error:", error.message));

async function redis() {
  if (!client.isOpen) await client.connect();
  return client;
}

// All the text shown on the home page lives in the Redis hash called "home".
const defaultText = {
  title: "Laptop Product Manager",
  welcome: "Welcome to the Laptop Product Management App",
  intro: "Browse, add, update and delete the laptops in our catalogue.",
  viewText: "See every laptop we stock on the Products page.",
  addText: "Add a new laptop on the Add Product page.",
  updateText: "Update a laptop individually with Edit on the Products page.",
  deleteText: "Delete a laptop individually with Delete on the Products page.",
};

export async function getHomeText() {
  const cache = await redis();
  let text = await cache.hGetAll("home");
  if (Object.keys(text).length === 0) {
    await cache.hSet("home", defaultText); // first load: fill the cache
    text = defaultText;
  }
  return text;
}
