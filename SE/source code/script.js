// ---------- Data ----------
const MENU = [
  { id: 1, name: "Veg Burger",    category: "Burgers", price: 100 },
  { id: 2, name: "Cheese Burger", category: "Burgers", price: 120 },
  { id: 3, name: "French Fries",  category: "Sides",   price: 80 },
  { id: 4, name: "Onion Rings",   category: "Sides",   price: 70 },
  { id: 5, name: "Margherita",    category: "Pizza",   price: 180 },
  { id: 6, name: "Paneer Pizza",  category: "Pizza",   price: 220 },
  { id: 7, name: "Cold Coffee",   category: "Drinks",  price: 90 },
  { id: 8, name: "Lemon Soda",    category: "Drinks",  price: 50 }
];
const DELIVERY_CHARGE = 30;
const DISCOUNT = 10;
const STATUSES = [
  "Order Placed", "Order Accepted by Restaurant", "Food Being Prepared",
  "Ready for Pickup", "Out for Delivery", "Delivered"
];

let cart = {};          // { itemId: quantity }
let orderCount = 1000;  // ORD1001, ORD1002, ...
let statusIndex = 0;

const $ = (id) => document.getElementById(id);

// ---------- Menu: search and category filter ----------
function renderMenu() {
  const text = $("search").value.trim().toLowerCase();
  const cat = $("category").value;
  const items = MENU.filter(m =>
    (cat === "All" || m.category === cat) && m.name.toLowerCase().includes(text));

  $("menu").innerHTML = items.length
    ? items.map(m => `
        <div class="card">
          <h3>${m.name}</h3>
          <small>${m.category}</small>
          <div class="price">₹${m.price}</div>
          <button onclick="addToCart(${m.id})">Add to cart</button>
        </div>`).join("")
    : "<p>No matching food items found.</p>";
}

// ---------- Cart management ----------
function addToCart(id) { cart[id] = (cart[id] || 0) + 1; renderCart(); }
function changeQty(id, delta) {
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

// Item Total = sum(price x quantity); Grand Total = Item Total + Delivery - Discount
function calculateTotals() {
  const itemTotal = Object.entries(cart).reduce(
    (sum, [id, qty]) => sum + MENU.find(m => m.id == id).price * qty, 0);
  const delivery = itemTotal > 0 ? DELIVERY_CHARGE : 0;
  const discount = itemTotal > 0 ? DISCOUNT : 0;
  return { itemTotal, delivery, discount, grand: itemTotal + delivery - discount };
}

function renderCart() {
  const ids = Object.keys(cart);
  $("empty-msg").hidden = ids.length > 0;
  $("cart-items").innerHTML = ids.map(id => {
    const m = MENU.find(x => x.id == id);
    return `<li>
      <span>${m.name} (${cart[id]} × ₹${m.price})</span>
      <span class="qty">
        <button onclick="changeQty(${id}, -1)" aria-label="Remove one">-</button>
        <button onclick="changeQty(${id}, 1)" aria-label="Add one">+</button>
      </span></li>`;
  }).join("");

  const t = calculateTotals();
  $("item-total").textContent = "₹" + t.itemTotal;
  $("delivery").textContent = "₹" + t.delivery;
  $("discount").textContent = "₹" + t.discount;
  $("grand-total").textContent = "₹" + t.grand;
}

// ---------- Order placement with validation ----------
function placeOrder() {
  const address = $("address").value.trim();
  $("error").textContent = "";

  if (Object.keys(cart).length === 0) {
    $("error").textContent = "Add at least one item before placing an order.";
    return;
  }
  if (address.length < 5) {
    $("error").textContent = "Enter a delivery address to continue.";
    return;
  }

  orderCount++;
  statusIndex = 0;
  $("order-id").textContent = "ORD" + orderCount;
  $("tracker").hidden = false;
  renderStatus();
  cart = {};
  renderCart();
  $("tracker").scrollIntoView({ behavior: "smooth" });
}

// ---------- Order status flow ----------
function renderStatus() {
  $("status-flow").innerHTML = STATUSES.map((s, i) =>
    `<li class="${i <= statusIndex ? "done" : ""}">${s}</li>`).join("");
  const finished = statusIndex === STATUSES.length - 1;
  $("next-status").disabled = finished;
  $("next-status").textContent = finished ? "Order delivered" : "Update status (restaurant / delivery)";
}
function nextStatus() {
  if (statusIndex < STATUSES.length - 1) { statusIndex++; renderStatus(); }
}

// ---------- Events ----------
$("search").addEventListener("input", renderMenu);
$("category").addEventListener("change", renderMenu);
$("place-order").addEventListener("click", placeOrder);
$("next-status").addEventListener("click", nextStatus);

renderMenu();
renderCart();
