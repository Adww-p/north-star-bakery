'use strict';
const products = ['Signature Loaf', 'Croissants', 'Cinnamon rolls', 'Cookies', 'Celebration cake'];
const storageKeys = { favorites: 'northstar-favorites' };
function loadFavorites() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKeys.favorites) || '[]');
    return Array.isArray(data) ? products.filter(item => data.includes(item)) : [];
  } catch { return []; }
}
let favorites = loadFavorites();
function saveFavorites() {
  try { localStorage.setItem(storageKeys.favorites, JSON.stringify(favorites)); return true; }
  catch { return false; }
}
function renderFavorites(message = '') {
  const list = document.querySelector('#favorite-list');
  if (!list) return;
  list.replaceChildren();
  favorites.forEach(item => { const li = document.createElement('li'); li.textContent = item; list.append(li); });
  document.querySelectorAll('[data-product]').forEach(button => {
    const selected = favorites.includes(button.dataset.product);
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = `${selected ? 'Remove' : 'Save'} ${button.dataset.product}`;
  });
  document.querySelector('#favorite-status').textContent = `${favorites.length} favorite(s). ${message}`;
}
function initFavorites() {
  const container = document.querySelector('#favorite-buttons');
  if (!container) return;
  products.forEach(item => {
    const button = document.createElement('button'); button.type = 'button'; button.dataset.product = item;
    button.addEventListener('click', () => {
      favorites = favorites.includes(item) ? favorites.filter(value => value !== item) : [...favorites, item];
      renderFavorites(saveFavorites() ? 'Selection saved.' : 'Storage unavailable; selection is temporary.');
    });
    container.append(button);
  });
  renderFavorites(favorites.length ? 'Saved selections restored.' : 'Choose items to save for later.');
}
function validateField(field, message) {
  document.getElementById(`${field.id}-error`).textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
function initForm() {
  const form = document.querySelector('#request-form');
  if (!form) return;
  const fields = Object.fromEntries(['name','email','type','pickup','details'].map(id => [id, document.getElementById(id)]));
  if (favorites.length) {
    fields.details.value = favorites.join(', ');
    fields.type.value = 'preorder';
    document.querySelector('#restored').textContent = 'Saved favorites restored into item details. Edit them as needed.';
  }
  form.noValidate = true;
  function validate() {
    const checks = [
      [fields.name, fields.name.value.trim() ? '' : 'Enter your name.'],
      [fields.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim()) ? '' : 'Enter a valid email address.'],
      [fields.type, fields.type.value ? '' : 'Choose a request type.'],
      [fields.pickup, fields.type.value === 'preorder' && !fields.pickup.value ? 'Choose a pickup date for your preorder.' : ''],
      [fields.details, fields.details.value.trim().length >= 5 ? '' : 'Enter at least five characters of item details or a question.']
    ];
    return checks.filter(([field,message]) => !validateField(field,message)).map(([field]) => field);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = validate();
    document.querySelector('#form-status').textContent = invalid.length ? 'Please correct the highlighted fields.' : 'Practice request validated. No order was sent.';
    if (invalid.length) invalid[0].focus();
  });
  form.addEventListener('input', event => { if (event.target.getAttribute('aria-invalid') === 'true') validate(); });
}
initFavorites();
initForm();
