let recipeSection = document.querySelector(".recipe-section")
let recipeSlider = document.querySelector(".trending-recipes-slider")

let cuisineDropdown = document.getElementById("cuisines")
let mealsDropdown = document.getElementById("meals")
let levelsDropdown = document.getElementById("levels")
let ratingsDropdown = document.getElementById("ratings")
let searchField = document.getElementById("search-field")


let api = "https://dummyjson.com/recipes?limit=50"

let allRecipes = []
let favouriteRecipes = []

async function extractingRecipeData() {
  try {
    let res = await fetch(api)
    let { recipes } = await res.json()
    allRecipes = recipes
    recipeSection.innerHTML = allRecipes.map(item => createCard(item)).join(" ")
    recipeSlider.innerHTML = allRecipes.map(item => createCard(item)).join(" ")
    dropdownOptions()
  } catch (error) {
    recipeSection.innerHTML = error
  }
}

function createCard(item) {
  return `
       <div class="card" onclick="displaySoloRecipe(${item.id})">
        <div class="img-section">
          <p class="recipe-level">${item.difficulty}</p>
          <img src=${item.image} alt=${item.name}>
          <p class="wishlist" onclick="event.stopPropagation(); addToFavourites(${item.id})">
            <i class="fa-solid fa-heart"></i>
          </p>
        </div>
        <div class="cuisine-rating">
          <p class="recipe-cuisine">${item.cuisine}</p>
          <p class="recipe-rating"><i class="fa-solid fa-star"></i> ${item.rating}</p>
        </div>
        <h1 class="recipe-title">${item.name}</h1>
        <div class="duration">
          <p>${item.prepTimeMinutes + item.cookTimeMinutes}m <br> Total</p>
          <p>${item.caloriesPerServing} <br> Cal</p>
          <p>${item.mealType[0]} <br> Meal</p>
        </div>
        <div class="tags">
          <p>${item.tags[0]}</p>
            <p>${item.tags[1]}</p>
        </div>
      </div>
      `
}

function displaySoloRecipe(id) {
  let selectedRecipe = allRecipes.find((item) => item.id === id)
  let soloRecipeSection = document.getElementById("solo-recipe");
  soloRecipeSection.innerHTML = `
       <div class="solo-recipe-image-section">
      <img src=${selectedRecipe.image} alt=${selectedRecipe.name}>
      <p id="close-btn">x</p>
      <div class="solo-recipe-title">
        <p>${selectedRecipe.cuisine} - ${selectedRecipe.difficulty}</p>
        <h1>${selectedRecipe.name}</h1>
      </div>
    </div>
    <div class="solo-recipe-numbers">
      <aside>
        <h1>${selectedRecipe.prepTimeMinutes}m</h1>
        <p>PREP</p>
      </aside>
      <aside>
        <h1>${selectedRecipe.cookTimeMinutes}m</h1>
        <p>COOK</p>
      </aside>
      <aside>
        <h1>${selectedRecipe.servings}</h1>
        <p>SERVINGS</p>
      </aside>
      <aside>
        <h1>${selectedRecipe.caloriesPerServing}</h1>
        <p>CALORIES</p>
      </aside>
      <aside>
        <h1><i class="fa-solid fa-star"></i> ${selectedRecipe.rating}</h1>
        <p>${selectedRecipe.reviewCount}</p>
      </aside>
    </div>
    <div class="solo-ingredients-instructions">
      <aside class="ingredients">
        <h1>Ingredients</h1>
        <ul type="disc">
         ${selectedRecipe.ingredients.map(ing =>`<li>${ing}</li>`).join(" ")}
        </ul>
      </aside>
      <aside class="instructions">
        <h1>Instructions</h1>
        <ol type="1">
             ${selectedRecipe.instructions.map((ins) =>`<li>${ins}</li>`).join(" ")}
        </ol>
      </aside>
    </div>
    <div class="tags-fav">
      <aside>
           ${selectedRecipe.tags.map((tag) =>`<p>${tag}</p>`).join(" ")}
      </aside>
    </div>
  `
  soloRecipeSection.classList.add("show-recipe")
  
  document.getElementById("close-btn").addEventListener("click", () => {
    soloRecipeSection.classList.remove("show-recipe")
  })
}

function addToFavourites(id) {
  let selectedRecipe = allRecipes.find((item) => item.id === id)
  let alreadyExists = favouriteRecipes.find((item) => item.id === id)
  if (alreadyExists) {
    favouriteRecipes = favouriteRecipes.filter((item) => item.id !== id)
  } else {
    favouriteRecipes.push(selectedRecipe)
  }
  displayFavouriteRecipes()
}

function displayFavouriteRecipes() {
  let favRecipeSection = document.querySelector(".fav-item-section")
  if (favouriteRecipes.length === 0) {
    favRecipeSection.innerHTML = `
      <p id="empty-icon">♥</p>
      <p id="empty-fav-caption">No favorites yet. Tap the heart on any recipe to save it.</p>
    `
  } else {
    favRecipeSection.innerHTML = favouriteRecipes.map((item) => createCard(item)).join(" ")
  }
}
displayFavouriteRecipes()


function dropdownOptions() {
  let cuisineList = [...new Set(allRecipes.map((item) => item.cuisine))]
  cuisineList.map((cuisine) => {
    cuisineDropdown.innerHTML += `
    <option value=${cuisine}>${cuisine}</option>
    `
  })
  let mealsList = [...new Set(allRecipes.map((item) => item.mealType[0]))]
  mealsList.map((meals) => {
    mealsDropdown.innerHTML += `
    <option value=${meals}>${meals}</option>
    `
  })
  let levelsList = [...new Set(allRecipes.map(item => item.difficulty))]
  levelsList.map((levels) => {
    levelsDropdown.innerHTML += `
    <option value=${levels}>${levels}</option>
    `
  })
  ratingsDropdown.innerHTML += `
  <option value="5">5⭐</option>
  <option value="4.5">4.5+⭐</option>
  <option value="4">4+⭐</option>
  `
}

function filterRecipes() {
  let searchValue = searchField.value.toLowerCase()
  let cuisineValue = cuisineDropdown.value
  let mealValue = mealsDropdown.value
  let levelValue = levelsDropdown.value
  let ratingsValue = ratingsDropdown.value
  let matchingRecipes = allRecipes.filter((item) => {
    let searchMatch = item.name.toLowerCase().includes(searchValue)
    let cuisineMatch = cuisineValue === "NA" || item.cuisine === cuisineValue
    let mealMatch = mealValue === "NA" || item.mealType[0] === mealValue
    let levelMatch = levelValue === "NA" || item.difficulty === levelValue
    let ratingsMatch = ratingsValue === "NA" || item.rating >= Number(ratingsValue)
    return searchMatch && cuisineMatch && mealMatch && levelMatch && ratingsMatch
  })
  if (matchingRecipes.length === 0) {
    recipeSection.innerHTML = "<h2>NO RECIPES FOUND</h2>"
  } else {
    recipeSection.innerHTML = ""
    matchingRecipes.forEach((item) => {
      recipeSection.innerHTML += createCard(item)
    })
  }
}

searchField.addEventListener("input", filterRecipes)
cuisineDropdown.addEventListener("change", filterRecipes)
mealsDropdown.addEventListener("change", filterRecipes)
levelsDropdown.addEventListener("change", filterRecipes)
ratingsDropdown.addEventListener("change", filterRecipes)

extractingRecipeData()