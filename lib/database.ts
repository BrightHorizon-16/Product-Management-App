import "server-only";
import PocketBase from "pocketbase";

const db = new PocketBase(process.env.POCKETBASE_URL!);
db.autoCancellation(false); // allow several requests at the same time

async function authenticate() {
  if (db.authStore.isValid) return;
  await db.collection("_superusers").authWithPassword(
    process.env.POCKETBASE_SUPERUSER_EMAIL!,
    process.env.POCKETBASE_SUPERUSER_PASSWORD!
  );
}

// PocketBase throws an error with a status; "not found" stays 404, anything else is a bad request
function errorStatus(error: unknown) {
  return (error as { status?: number }).status === 404 ? 404 : 400;
}

export { db, authenticate, errorStatus };
