const SUPABASE_URL = "https://etbebgjkxcdfxezfrvnr.supabase.co";
const SUPABASE_KEY = "sb_publishable_d4IPPvIwlo_KmGzonuhchw_mDgmjt-x";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const $ = (id) => document.getElementById(id);
let drinks = [];
let cart = {};
try {
  cart = JSON.parse(localStorage.getItem("cart")) || {};
} catch (e) {
  cart = {};
}

// one line in the menu or cart
function makeRow(text, buttonText, onClick) {
  const li = document.createElement("li");
  const span = document.createElement("span");
  const button = document.createElement("button");
  span.textContent = text;
  button.textContent = buttonText;
  button.addEventListener("click", onClick);
  li.append(span, button);
  return li;
}

function showMenu(filter = "all") {
  $("drinks").replaceChildren();
  drinks
    .filter((d) => filter === "all" || d.category === filter)
    .forEach((d) => {
      $("drinks").append(makeRow(`${d.name}, GH₵${d.price}`, "Add", () => changeCart(d.id, 1)));
    });
}

function changeCart(id, amount) {
  cart[id] = (cart[id] || 0) + amount;
  if (cart[id] <= 0) delete cart[id];
  localStorage.setItem("cart", JSON.stringify(cart));
  showCart();
}

function cartItems() {
  return drinks
    .filter((d) => cart[d.id])
    .map((d) => ({ id: d.id, name: d.name, price: d.price, quantity: cart[d.id] }));
}

function cartTotal() {
  return cartItems().reduce((sum, i) => sum + i.price * i.quantity, 0);
}

function showCart() {
  $("cart").replaceChildren();
  cartItems().forEach((i) => {
    $("cart").append(makeRow(`${i.name} x ${i.quantity}`, "Remove one", () => changeCart(i.id, -1)));
  });
  $("total").textContent = cartTotal();
}

// get the drinks from Supabase
async function loadMenu() {
  const { data, error } = await db.from("drinks").select("*").order("id");
  if (error) {
    $("menu-status").textContent = "The menu could not load. Refresh the page to try again.";
    return;
  }
  drinks = data;
  $("menu-status").textContent = "";
  showMenu();
  showCart();
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => showMenu(button.dataset.filter));
});

// check the form and save the order
$("order-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = $("name").value.trim();
  const time = $("time").value;

  if (name.length < 2) return ($("message").textContent = "Enter your name.");
  if (time < "08:00" || time > "21:00") return ($("message").textContent = "Choose a time from 8am to 9pm.");
  if (cartItems().length === 0) return ($("message").textContent = "Add a drink first.");

  const button = event.target.querySelector("button");
  button.disabled = true;
  const { error } = await db.from("orders").insert({
    customer_name: name,
    pickup_time: time,
    items: cartItems(),
    total: cartTotal(),
  });
  button.disabled = false;

  if (error) {
    $("message").textContent = "Your order was not sent. Please try again.";
    return;
  }
  cart = {};
  localStorage.removeItem("cart");
  showCart();
  event.target.reset();
  $("message").textContent = "Order placed. See you at pickup!";
});

loadMenu();