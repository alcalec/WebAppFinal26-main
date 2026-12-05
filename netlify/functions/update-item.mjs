
// UPDATE: changes the information of one recipe.
// The browser calls this at /api/update-item and sends recipe information.

// Connect to the Netlify database
import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  // Get the updated recipe information from the browser
  const data = await req.json();

  // Update the recipe with the matching ID
  await db.sql`
    UPDATE items
    SET
      title = ${data.title},
      category = ${data.category},
      ingredients = ${data.ingredients},
      instructions = ${data.instructions},
      servings = ${data.servings}
    WHERE id = ${data.id}
  `;

  return Response.json({ message: "Recipe updated" });
}

// Set the URL path for this function
export const config = { path: "/api/update-item" };