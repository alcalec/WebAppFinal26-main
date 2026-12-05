
// CREATE: adds a new recipe to the database.
// The browser calls this at /api/add-item and sends recipe information.

// Import and connect to the Netlify database
import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  // Get the recipe information sent by the browser
  const data = await req.json();

  // Insert the new recipe into the items table
  await db.sql`
    INSERT INTO items (title, category, ingredients, instructions, servings)
    VALUES (
      ${data.title},
      ${data.category},
      ${data.ingredients},
      ${data.instructions},
      ${data.servings}
    )
  `;

  return Response.json({ message: "Recipe added" });
}

// Set the URL path used to access this function
export const config = { path: "/api/add-item" };
