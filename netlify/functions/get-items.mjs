
// READ: sends back every item in the database.
// The browser calls this at /api/get-items

// Connect to the Netlify database
import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  // Retrieve all recipes from the items table, ordered by ID
  const items = await db.sql`SELECT * FROM items ORDER BY id`;

  // Send the recipes back to the browser as JSON
  return Response.json(items);
}

// Set the URL path for this function
export const config = { path: "/api/get-items" };