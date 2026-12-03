// CREATE: adds a new recipe to the database.
// The browser calls this at /api/add-item and sends recipe information.

import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  const data = await req.json();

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

export const config = { path: "/api/add-item" };