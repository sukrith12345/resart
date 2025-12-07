// --- DATA ---
const defaultItems = [
    { id: 1, name: 'Idly (2pcs)', price: 40, image: 'baji.webp' },
    { id: 2, name: 'Masala Dosa', price: 80, image: 'https://source.unsplash.com/200x200/?dosa' },
    { id: 3, name: 'Medu Vadai', price: 30, image: 'https://source.unsplash.com/200x200/?vada' },
    { id: 4, name: 'Filter Coffee', price: 25, image: 'https://source.unsplash.com/200x200/?coffee' },
    { id: 5, name: 'Onion Bajji', price: 35, image: 'baji.webp' }
];

let menu = JSON.parse(localStorage.getItem('menuItems')) || defaultItems;
let cart = [];
let sales = JSON.parse(localStorage.getItem('salesHistory')) || [];
let editId = null;

// --- INIT ---
function init() {
    renderMenu();
    renderManageTable();
}

// --- NAVIGATION ---
function switchView(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    document.getElementById(`${view}-view`).classList.add('active');

    // Find button to activate
    const buttons = document.querySelectorAll('.nav-btn');
    if (view === 'home') buttons[0].classList.add('active');
    if (view === 'manage') buttons[1].classList.add('active');
}

// --- MENU & POS ---
function renderMenu() {
    const grid = document.getElementById('menu-grid');
    const query = document.getElementById('search-input').value.toLowerCase();

    const filtered = menu.filter(item => item.name.toLowerCase().includes(query));

    grid.innerHTML = filtered.map(item => `
        <div class="menu-item" onclick="addToCart(${item.id})">
            <img src="${item.image}" onerror="this.src='https://via.placeholder.com/200?text=Food'">
            <div class="item-details">
                <h4>${item.name}</h4>
                <p>₹${item.price}</p>
                <button class="add-btn">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function filterMenu() { renderMenu(); }

// --- CART ---
function addToCart(id) {
    const item = menu.find(i => i.id === id);
    const existing = cart.find(i => i.id === id);

    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...item, qty: 1 });
    }

    updateCartDisplay();
    showToast(`Added ${item.name}`);
}

function updateCartDisplay() {
    const container = document.getElementById('cart-items');

    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-state" style="text-align:center; padding:20px; color:#666;">Cart is empty</div>';
    } else {
        container.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div>
                    <div>${item.name}</div>
                    <div style="font-size:0.8rem; color:#888;">₹${item.price} x ${item.qty}</div>
                </div>
                <div class="qty-controls">
                    <button onclick="changeQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
        `).join('');
    }

    calculateTotals();
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
        updateCartDisplay();
    }
}

function clearCart() {
    if (confirm('Clear cart?')) {
        cart = [];
        updateCartDisplay();
    }
}

function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const total = subtotal; // No GST

    document.getElementById('bill-subtotal').innerText = `₹${subtotal.toFixed(2)}`;
    // document.getElementById('bill-gst').innerText = ... (Removed from HTML)
    document.getElementById('bill-total').innerText = `₹${total.toFixed(2)}`;
}

// --- PAY & PRINT ---
function openPayModal() {
    if (cart.length === 0) return showToast("Cart is empty!");
    const total = document.getElementById('bill-total').innerText;
    document.getElementById('pay-total-display').innerText = total;
    document.getElementById('pay-modal').style.display = 'flex';
}

function confirmPayment() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const total = subtotal;

    const order = {
        id: Date.now(),
        items: [...cart],
        total: total,
        date: new Date().toISOString()
    };

    sales.push(order);
    localStorage.setItem('salesHistory', JSON.stringify(sales));

    cart = [];
    updateCartDisplay();
    closeModal('pay-modal');
    showToast("Payment Successful!");
}

function printBill() {
    let itemsToPrint = cart;
    let totalToPrint = document.getElementById('bill-total').innerText;

    // Fallback to last order if cart is empty
    if (itemsToPrint.length === 0 && sales.length > 0) {
        const lastOrder = sales[sales.length - 1];
        itemsToPrint = lastOrder.items;
        totalToPrint = `₹${lastOrder.total.toFixed(2)}`;
    }

    if (itemsToPrint.length === 0) return showToast("Nothing to print!");

    const container = document.getElementById('print-items');
    container.innerHTML = itemsToPrint.map(item => `
        <div class="row" style="display:flex; justify-content:space-between; margin:5px 0;">
            <span>${item.name} x${item.qty}</span>
            <span>₹${item.price * item.qty}</span>
        </div>
    `).join('');

    document.getElementById('print-date').innerText = new Date().toLocaleString();
    document.getElementById('print-total').innerText = totalToPrint;

    window.print();
}

function downloadBill() {
    let itemsToPrint = cart;
    let totalToPrint = document.getElementById('bill-total').innerText;

    // Fallback to last order if cart is empty
    if (itemsToPrint.length === 0 && sales.length > 0) {
        const lastOrder = sales[sales.length - 1];
        itemsToPrint = lastOrder.items;
        totalToPrint = `₹${lastOrder.total.toFixed(2)}`;
    }

    if (itemsToPrint.length === 0) return showToast("Nothing to download!");

    const container = document.getElementById('print-items');
    container.innerHTML = itemsToPrint.map(item => `
        <div class="row" style="display:flex; justify-content:space-between; margin:5px 0;">
            <span>${item.name} x${item.qty}</span>
            <span>₹${item.price * item.qty}</span>
        </div>
    `).join('');

    document.getElementById('print-date').innerText = new Date().toLocaleString();
    document.getElementById('print-total').innerText = totalToPrint;

    const element = document.getElementById('receipt-print');
    // Ensure visibility for PDF capture (clone it or temp show)
    element.style.display = 'block';
    element.style.position = 'static'; // Reset for capture
    element.style.width = '300px';
    element.style.margin = '20px auto';
    element.style.background = 'white';
    element.style.color = 'black';
    element.style.padding = '20px';

    const opt = {
        margin: 0.5,
        filename: `bill_${Date.now()}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        // Reset styles after download
        element.style = '';
        element.classList.add('hidden-print');
        showToast("Bill Downloaded");
    });
}

// --- REPORTS ---
// --- REPORTS ---
function renderReport() {
    // Defaults to current month if not set
    const monthInput = document.getElementById('report-month');
    if (!monthInput.value) {
        monthInput.value = new Date().toISOString().slice(0, 7);
    }
    const selectedMonth = monthInput.value;

    // Filter sales by selected month
    const filteredSales = sales.filter(order => order.date.startsWith(selectedMonth));

    const totalRevenue = filteredSales.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filteredSales.length;

    // Best Seller
    const itemCount = {};
    filteredSales.forEach(order => {
        order.items.forEach(item => {
            itemCount[item.name] = (itemCount[item.name] || 0) + item.qty;
        });
    });

    let best = '-';
    let max = 0;
    for (const [name, qty] of Object.entries(itemCount)) {
        if (qty > max) { max = qty; best = name; }
    }

    document.getElementById('report-total').innerText = `₹${totalRevenue.toFixed(2)}`;
    document.getElementById('report-orders').innerText = totalOrders;
    document.getElementById('report-best').innerText = best;

    updateChart(itemCount);
}

function initChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');
    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: { labels: [], datasets: [] },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

function updateChart(dataMap) {
    if (!chartInstance) return;

    const labels = Object.keys(dataMap);
    const data = Object.values(dataMap);

    chartInstance.data = {
        labels: labels,
        datasets: [{
            label: 'Initial Quantity Sold',
            data: data,
            backgroundColor: '#ff6b6b',
            borderRadius: 5
        }]
    };
    chartInstance.update();
}

function downloadPDF() {
    const element = document.getElementById('report-content');
    html2pdf().from(element).save('monthly_report.pdf');
}

// --- MANAGE MENU ---
function renderManageTable() {
    const tbody = document.querySelector('#menu-table tbody');
    tbody.innerHTML = menu.map(item => `
        <tr>
            <td style="display:flex; gap:10px; align-items:center;">
                <img src="${item.image}" style="width:40px;height:40px;border-radius:4px;">
                ${item.name}
            </td>
            <td>₹${item.price}</td>
            <td>
                <button class="action-btn secondary" onclick="editItem(${item.id})"><i class="ph ph-pencil"></i></button>
                <button class="action-btn danger" onclick="deleteItem(${item.id})"><i class="ph ph-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function openAddModal() {
    editId = null;
    document.getElementById('item-form').reset();
    document.getElementById('modal-title').innerText = "Add New Item";
    document.getElementById('item-modal').style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

function saveItem(e) {
    e.preventDefault();
    const name = document.getElementById('item-name').value;
    const price = Number(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value;

    if (editId) {
        const index = menu.findIndex(i => i.id === editId);
        menu[index] = { ...menu[index], name, price, image };
        showToast("Item Updated");
    } else {
        const newItem = { id: Date.now(), name, price, image };
        menu.push(newItem);
        showToast("Item Added");
    }

    localStorage.setItem('menuItems', JSON.stringify(menu));
    renderMenu();
    renderManageTable();
    closeModal('item-modal');
}

function editItem(id) {
    const item = menu.find(i => i.id === id);
    if (!item) return;

    editId = id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image;
    document.getElementById('modal-title').innerText = "Edit Item";
    document.getElementById('item-modal').style.display = 'flex';
}

function deleteItem(id) {
    if (confirm("Delete this item?")) {
        menu = menu.filter(i => i.id !== id);
        localStorage.setItem('menuItems', JSON.stringify(menu));
        renderMenu();
        renderManageTable();
        showToast("Item Deleted");
    }
}

// --- UTIL ---
function showToast(msg) {
    const box = document.getElementById('snackbar');
    box.innerText = msg;
    box.className = 'show';
    setTimeout(() => box.className = '', 3000);
}

// Window Click for Modal Close
window.onclick = function (e) {
    if (e.target.className === 'modal') e.target.style.display = "none";
}

// RUN
init();
