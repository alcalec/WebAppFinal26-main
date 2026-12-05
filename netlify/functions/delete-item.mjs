
// DELETE: removes one recipe from the database.
// The browser calls this at /api/delete-item and sends the recipe ID.

// Connect to the Netlify database
import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  // Get the recipe ID sent by the browser
  const data = await req.json();

  // Delete the recipe with the matching ID
  await db.sql`DELETE FROM items WHERE id = ${data.id}`;

  return Response.json({ message: "Recipe deleted" });
}

// Set the URL path for this function
export const config = { path: "/api/delete-item" };