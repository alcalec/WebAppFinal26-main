
// app.js runs in the browser.
// It uses fetch() to communicate with our Netlify Functions.

// Store recipes, the recipe being edited, and serving adjustments
let recipes = [];
let editingId = null;
let servingScales = {};


// HELPER: safely display recipe text
function escapeHTML(text) {
  // Replace special HTML characters to prevent unsafe code from displaying
  return String(text ?? "").replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}


// HELPER: convert a fraction into a number
function parseFraction(value) {
  // Convert fractions like 1/2 into decimal numbers
  if (value.includes("/")) {
    const parts = value.split("/");
    return Number(parts[0]) / Number(parts[1]);
  }

  return Number(value);
}


// HELPER: display numbers as fractions when possible
function formatQuantity(value) {
  // Convert decimal quantities into easier-to-read cooking measurements
  if (value === 0) return "0";

  const whole = Math.floor(value);
  const remainder = value - whole;

  let numerator = Math.round(remainder * 16);
  let denominator = 16;

  if (numerator === 16) {
    return String(whole + 1);
  }

  if (numerator === 0) {
    return String(whole);
  }

  // Simplify the fraction
  while (numerator % 2 === 0 && denominator % 2 === 0) {
    numerator /= 2;
    denominator /= 2;
  }

  if (whole === 0) {
    return `${numerator}/${denominator}`;
  }

  return `${whole} ${numerator}/${denominator}`;
}


// HELPER: adjust the quantity at the beginning of an ingredient line
function adjustIngredient(line, scale) {
  // Check for mixed numbers like 1 1/2 cups
  const mixedNumber = line.match(/^(\d+)\s+(\d+\/\d+)(?=\s|$)/);

  let quantity;
  let remaining;

  if (mixedNumber) {
    quantity = Number(mixedNumber[1]) +
      parseFraction(mixedNumber[2]);

    remaining = line.slice(mixedNumber[0].length);
  } else {
    // Check for regular numbers or fractions
    const match = line.match(/^(\d+\/\d+|\d+(?:\.\d+)?)(?=\s|$)/);

    // Leave ingredients without a recognizable quantity unchanged
    if (!match) {
      return line;
    }

    quantity = parseFraction(match[1]);
    remaining = line.slice(match[0].length);
  }

  // Multiply the ingredient quantity by the selected serving scale
  return formatQuantity(quantity * scale) + remaining;
}


// READ: get all recipes and display them
async function loadItems() {
  // Request all recipes from the database
  const response = await fetch("/api/get-items");
  recipes = await response.json();

  // Display the recipes on the page
  renderRecipes();
}


// DISPLAY: build each recipe card
function renderRecipes() {
  const list = document.getElementById("item-list");

  // Clear the current recipe list before displaying it again
  list.innerHTML = "";

  // Create a recipe card for every saved recipe
  for (const item of recipes) {
    const scale = servingScales[item.id] ?? 1;

    // Adjust ingredient quantities and safely display the text
    const ingredients = String(item.ingredients ?? "")
      .split("\n")
      .map(line => adjustIngredient(line, scale))
      .map(line => escapeHTML(line))
      .join("<br>");

    const instructions = escapeHTML(item.instructions)
      .replace(/\n/g, "<br>");

    // Add the recipe information and buttons to the page
    list.innerHTML += `
      <li>
        <h3>${escapeHTML(item.title)}</h3>
        <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>

        <div class="serving-controls">
          <strong>Servings: ${formatQuantity(Number(item.servings) * scale)}</strong>
          <div>
            <button onclick="changeServing(${item.id}, 0.5)">Half</button>
            <button onclick="changeServing(${item.id}, 1)">Original</button>
            <button onclick="changeServing(${item.id}, 2)">Double</button>
          </div>
        </div>

        <div class="recipe-details">
          <strong>Ingredients:</strong>
          <p>${ingredients}</p>

          <strong>Instructions:</strong>
          <p>${instructions}</p>
        </div>

        <button onclick="editItem(${item.id})">Edit</button>
        <button onclick="deleteItem(${item.id})">Delete</button>
      </li>
    `;
  }
}


// SERVINGS: adjust one recipe without changing the saved recipe
function changeServing(id, scale) {
  // Save the selected serving adjustment for this recipe
  servingScales[id] = scale;

  // Refresh the recipe display with the new quantities
  renderRecipes();
}


// CREATE or UPDATE: save a recipe using the form
async function addItem() {
  // Collect the information entered into the recipe form
  const title = document.getElementById("title-input").value;
  const category = document.getElementById("category-input").value;
  const ingredients = document.getElementById("ingredients-input").value;
  const instructions = document.getElementById("instructions-input").value;
  const servings = Number(document.getElementById("servings-input").value);

  // Make sure all required fields have valid information
  if (
    title === "" ||
    category === "" ||
    ingredients === "" ||
    instructions === "" ||
    !Number.isInteger(servings) ||
    servings < 1
  ) {
    alert("Please complete all recipe fields!");
    return;
  }

  // Group the recipe information into one object
  const recipe = {
    title: title,
    category: category,
    ingredients: ingredients,
    instructions: instructions,
    servings: servings
  };

  // Use the add function unless an existing recipe is being edited
  let url = "/api/add-item";

  if (editingId !== null) {
    url = "/api/update-item";
    recipe.id = editingId;
  }

  // Send the recipe information to the appropriate Netlify Function
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(recipe),
  });

  // Show an error if the recipe could not be saved
  if (!response.ok) {
    alert("Something went wrong while saving the recipe.");
    return;
  }

  // Reset serving adjustment if an existing recipe was edited
  if (editingId !== null) {
    delete servingScales[editingId];
  }

  // Clear the form and reload the updated recipe list
  resetForm();
  await loadItems();
}


// UPDATE: fill the form with an existing recipe
function editItem(id) {
  // Find the recipe that matches the selected ID
  const item = recipes.find(recipe => recipe.id === id);

  if (!item) return;

  // Remember which recipe is being edited
  editingId = id;

  // Fill the form with the recipe's existing information
  document.getElementById("title-input").value = item.title;
  document.getElementById("category-input").value = item.category;
  document.getElementById("ingredients-input").value = item.ingredients;
  document.getElementById("instructions-input").value = item.instructions;
  document.getElementById("servings-input").value = item.servings;

  // Change the form buttons to editing mode
  document.getElementById("submit-button").textContent = "Save Changes";
  document.getElementById("cancel-edit-button").hidden = false;

  // Scroll back to the recipe form
  document.querySelector(".add-box").scrollIntoView({
    behavior: "smooth"
  });
}


// CANCEL: stop editing
function cancelEdit() {
  // Reset the form without saving changes
  resetForm();
}


// RESET: return the form to its original state
function resetForm() {
  // Clear the editing ID and all form fields
  editingId = null;

  document.getElementById("title-input").value = "";
  document.getElementById("category-input").value = "";
  document.getElementById("ingredients-input").value = "";
  document.getElementById("instructions-input").value = "";
  document.getElementById("servings-input").value = 4;

  // Restore the original form buttons
  document.getElementById("submit-button").textContent = "Add Recipe";
  document.getElementById("cancel-edit-button").hidden = true;
}


// DELETE: remove a recipe
async function deleteItem(id) {
  // Ask the user to confirm before deleting the recipe
  if (!confirm("Are you sure you want to delete this recipe?")) {
    return;
  }

  // Send the selected recipe ID to the delete function
  await fetch("/api/delete-item", {
    method: "POST",
    body: JSON.stringify({ id: id }),
  });

  // Remove its temporary serving adjustment and reload the recipes
  delete servingScales[id];
  await loadItems();
}


// Load and display recipes as soon as the page opens
loadItems();