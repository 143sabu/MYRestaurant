// ====== DATA: CAFETERIA MENU ITEMS ======
const MENU_ITEMS = [
    {
        id: 1,
        name: "Egg & Toast Breakfast",
        category: "Breakfast",
        price: 3500,
        calories: 420,
        description: "Toasted bread with fried egg and salad."
    },
    {
        id: 2,
        name: "Chicken Kimchi Fried Rice",
        category: "Mains",
        price: 5500,
        calories: 680,
        description: "Stir-fried rice with chicken, kimchi and egg."
    },
    {
        id: 3,
        name: "Classic Chicken Burger",
        category: "Mains",
        price: 6000,
        calories: 720,
        description: "Grilled chicken patty with lettuce and sauce."
    },
    {
        id: 4,
        name: "Veggie Kimbap Roll",
        category: "Snacks",
        price: 3000,
        calories: 350,
        description: "Seaweed rice roll with vegetables."
    },
    {
        id: 5,
        name: "French Fries",
        category: "Snacks",
        price: 2500,
        calories: 400,
        description: "Crispy golden fries, cafeteria style."
    },
    {
        id: 6,
        name: "Iced Americano",
        category: "Drinks",
        price: 2500,
        calories: 15,
        description: "Freshly brewed coffee with ice."
    },
    {
        id: 7,
        name: "Hot Latte",
        category: "Drinks",
        price: 3000,
        calories: 120,
        description: "Espresso with steamed milk."
    },
    {
        id: 8,
        name: "Spicy Ramyeon Bowl",
        category: "Mains",
        price: 4500,
        calories: 650,
        description: "Instant noodle with egg, vegetables and soup."
    }
];

// Cart structure: [{ id, name, price, qty }]
let cart = [];

// ====== HELPERS ======
const formatCurrency = (amount) =>
    "₩" + amount.toLocaleString("ko-KR");

// ====== RENDER MENU ======
function renderMenu(filterCategory = "All") {
    const container = document.getElementById("menuItems");
    container.innerHTML = "";

    const filtered = MENU_ITEMS.filter((item) =>
        filterCategory === "All" ? true : item.category === filterCategory
    );

    if (!filtered.length) {
        container.innerHTML =
            "<p>No items found for this category.</p>";
        return;
    }

    filtered.forEach((item) => {
        const card = document.createElement("article");
        card.className = "food-card";
        card.innerHTML = `
            <div class="food-header">
                <div>
                    <div class="food-name">${item.name}</div>
                    <div class="food-desc">${item.description}</div>
                </div>
                <span class="food-tag">${item.category}</span>
            </div>
            <div class="food-footer">
                <div class="food-price">
                    ${formatCurrency(item.price)}
                    <small>${item.calories} kcal</small>
                </div>
                <button class="primary-btn" onclick="addToCart(${item.id})">
                    Add
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// ====== CART LOGIC ======
function addToCart(itemId) {
    const item = MENU_ITEMS.find((m) => m.id === itemId);
    if (!item) return;

    const existing = cart.find((c) => c.id === itemId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
    }
    renderCart();
}

function changeQty(itemId, delta) {
    const item = cart.find((c) => c.id === itemId);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter((c) => c.id !== itemId);
    }
    renderCart();
}

function removeFromCart(itemId) {
    cart = cart.filter((c) => c.id !== itemId);
    renderCart();
}

function clearCart() {
    if (!cart.length) return;
    if (!confirm("Clear all items from your cart?")) return;
    cart = [];
    renderCart();
}

function getCartTotals() {
    const items = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.qty,
        0
    );
    const service = Math.round(subtotal * 0.05); // 5% service charge
    const total = subtotal + service;
    return { items, subtotal, service, total };
}

function renderCart() {
    const container = document.getElementById("cartItems");
    const emptyMsg = document.getElementById("emptyCartMsg");
    container.innerHTML = "";

    if (!cart.length) {
        emptyMsg.style.display = "block";
    } else {
        emptyMsg.style.display = "none";
    }

    cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "cart-item-row";
        row.innerHTML = `
            <div class="cart-name">${item.name}</div>
            <div class="cart-qty">
                <div class="cart-qty-controls">
                    <button onclick="changeQty(${item.id}, -1)">−</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="cart-line-total">${formatCurrency(
                item.price * item.qty
            )}</div>
            <div class="cart-remove">
                <button class="cart-remove-btn" onclick="removeFromCart(${item.id})">
                    Remove
                </button>
            </div>
        `;
        container.appendChild(row);
    });

    const { items, subtotal, service, total } = getCartTotals();
    document.getElementById("summaryItems").textContent = items;
    document.getElementById("summarySubtotal").textContent =
        formatCurrency(subtotal);
    document.getElementById("summaryService").textContent =
        formatCurrency(service);
    document.getElementById("summaryTotal").textContent =
        formatCurrency(total);
}

// ====== ORDER FORM ======
function handleOrderSubmit(event) {
    event.preventDefault();

    if (!cart.length) {
        alert("Your cart is empty. Please add some items before ordering.");
        return;
    }

    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const department = document.getElementById("department").value.trim();
    const pickupTime = document.getElementById("pickupTime").value;
    const payment = document.getElementById("paymentMethod").value;
    const notes = document.getElementById("notes").value.trim();

    if (!name || !id || !pickupTime || !payment) {
        alert("Please fill in all required fields (Name, ID, Pickup Time, Payment).");
        return;
    }

    const totals = getCartTotals();

    // Here in a real system you would send data to backend using fetch()
    // For project demo we just show summary in modal & clear cart
    const summaryLines = cart
        .map((item) => `${item.qty} x ${item.name}`)
        .join(", ");

    const message = `
Student: ${name} (${id})
Department: ${department || "N/A"}
Pickup Time: ${pickupTime}
Payment: ${payment}

Items: ${summaryLines}
Order Total: ${formatCurrency(totals.total)}

Notes: ${notes || "None"}
    `.trim();

    document.getElementById("orderSuccessText").textContent =
        "Your order has been placed successfully. Please show this screen or remember your total at the cafeteria pickup counter.";
    console.log("Order Submitted (Demo):\n", message);

    // Reset
    cart = [];
    renderCart();
    event.target.reset();
    openSuccessModal();
}

// ====== MODAL CONTROL ======
function openSuccessModal() {
    document.getElementById("orderSuccessModal").classList.remove("hidden");
}

function closeSuccessModal() {
    document.getElementById("orderSuccessModal").classList.add("hidden");
}

// ====== SCROLL HELPERS FOR BUTTONS ======
function scrollToMenu() {
    document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
}

function scrollToOrder() {
    document.getElementById("order").scrollIntoView({ behavior: "smooth" });
}

// ====== INITIALIZE PAGE ======
document.addEventListener("DOMContentLoaded", () => {
    // Render menu initially
    renderMenu("All");
    renderCart();

    // Hook up category filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document
                .querySelectorAll(".filter-btn")
                .forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const category = btn.getAttribute("data-category");
            renderMenu(category);
        });
    });

    // Hook form submit
    const orderForm = document.getElementById("orderForm");
    orderForm.addEventListener("submit", handleOrderSubmit);
});

// Expose some functions to HTML buttons
window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
window.scrollToMenu = scrollToMenu;
window.scrollToOrder = scrollToOrder;
window.closeSuccessModal = closeSuccessModal;