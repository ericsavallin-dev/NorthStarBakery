/* North Star Bakery: favorites, form validation, and browser storage. */
"use strict";

const bakeryProducts = [
  { id: "artisan-bread", name: "Breads", description: "Daily artisan loaves and sandwich breads" },
  { id: "pastries", name: "Pastries", description: "Morning pastries, muffins, and sweet treats" },
  { id: "cakes", name: "Cakes and special orders", description: "Celebration cakes for gatherings" },
  { id: "signature-loaf", name: "Signature Loaf", description: "The bakery's small-batch signature bread" }
];
const requestTypes = [
  { value: "pre-order", label: "Pre-order" },
  { value: "general-question", label: "General question" },
  { value: "custom-cake", label: "Custom cake inquiry" }
];

const FAVORITES_KEY = "northStarBakeryFavorites";
const FORM_DRAFT_KEY = "northStarBakeryFormDraft";

function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favoriteIds) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
}

function renderFavorites() {
  const list = document.getElementById("favorites-list");
  if (!list) return;
  const savedIds = readStoredArray(FAVORITES_KEY);
  list.innerHTML = "";
  savedIds.forEach((id) => {
    const product = bakeryProducts.find((item) => item.id === id);
    if (!product) return;
    const li = document.createElement("li");
    li.textContent = product.name;
    list.appendChild(li);
  });
  const empty = document.getElementById("favorites-empty");
  const count = document.getElementById("favorites-count");
  if (empty) empty.hidden = savedIds.length > 0;
  if (count) count.textContent = `${savedIds.length} saved ${savedIds.length === 1 ? "item" : "items"}`;
  document.querySelectorAll(".favorite-toggle").forEach((button) => {
    const selected = savedIds.includes(button.dataset.productId);
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = `${selected ? "♥ Saved" : "♡ Save"} ${bakeryProducts.find(p => p.id === button.dataset.productId)?.name || "item"}`;
  });
}

function toggleFavorite(productId) {
  const savedIds = readStoredArray(FAVORITES_KEY);
  const updated = savedIds.includes(productId)
    ? savedIds.filter((id) => id !== productId)
    : [...savedIds, productId];
  saveFavorites(updated);
  renderFavorites();
}

function initializeFavorites() {
  document.querySelectorAll(".favorite-toggle").forEach((button) => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.productId));
  });
  renderFavorites();
}

function saveFormDraft(form) {
  const draft = {};
  new FormData(form).forEach((value, key) => { draft[key] = value; });
  localStorage.setItem(FORM_DRAFT_KEY, JSON.stringify(draft));
}

function restoreFormDraft(form) {
  try {
    const draft = JSON.parse(localStorage.getItem(FORM_DRAFT_KEY) || "{}");
    Object.entries(draft).forEach(([name, value]) => {
      const field = form.elements.namedItem(name);
      if (field && typeof value === "string") field.value = value;
    });
  } catch (error) {
    localStorage.removeItem(FORM_DRAFT_KEY);
  }
}

function showFieldError(field, message) {
  const error = document.getElementById(`${field.id}-error`);
  if (error) error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateForm(form) {
  const name = form.elements["customer-name"];
  const email = form.elements["customer-email"];
  const date = form.elements["pickup-date"];
  const type = form.elements["request-type"];
  const details = form.elements["item-details"];
  const checks = [
    [name, name.value.trim().length >= 2 ? "" : "Please enter a name with at least 2 characters."],
    [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Please enter a valid email address."],
    [date, date.value && date.value >= new Date().toISOString().slice(0, 10) ? "" : "Please choose today or a future pickup date."],
    [type, type.value ? "" : "Please choose a request type."],
    [details, details.value.trim().length >= 10 ? "" : "Please provide at least 10 characters of item details."]
  ];
  let valid = true;
  checks.forEach(([field, message]) => {
    showFieldError(field, message);
    if (message) valid = false;
  });
  return valid;
}

function initializeContactForm() {
  const form = document.getElementById("preorder-form");
  if (!form) return;
  restoreFormDraft(form);
  form.addEventListener("input", () => saveFormDraft(form));
  form.addEventListener("change", () => saveFormDraft(form));
  form.querySelectorAll("input, select, textarea").forEach((field) => {
    field.addEventListener("input", () => showFieldError(field, ""));
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(form)) {
      saveFormDraft(form);
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const success = document.getElementById("form-success");
    success.textContent = "Your request is ready. This demonstration form does not send orders; please contact the bakery directly to confirm availability.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeFavorites();
  initializeContactForm();
});
