let user = null;
let cars = [];
let compareSelection = [];
let authMode = 'login';

window.addEventListener('DOMContentLoaded', () => {
  const savedUser = localStorage.getItem('hydUser');
  if (savedUser) {
    user = JSON.parse(savedUser);
    showApp();
  }
});

async function handleAuth() {
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value.trim();
  const message = document.getElementById('auth-message');
  message.innerText = '';

  if (!email || !password) {
    message.innerText = 'Email and password are required.';
    return;
  }

  if (authMode === 'login') {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        message.innerText = data.error || 'Login failed';
        return;
      }
      user = data;
      localStorage.setItem('hydUser', JSON.stringify(user));
      showApp();
    } catch (error) {
      message.innerText = 'Network error during login.';
    }
  } else {
    const name = document.getElementById('auth-name').value.trim();
    const phone = document.getElementById('auth-phone').value.trim();
    const role = document.getElementById('auth-role').value;
    const brand = document.getElementById('auth-brand').value.trim();
    const showroomID = document.getElementById('auth-showroom').value.trim();
    const payload = { name, email, password, phone, role, brand, showroomID, location: 'Hyderabad' };
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        message.innerText = data.error || 'Signup failed';
        return;
      }
      message.innerText = 'Account created successfully. Please login.';
      toggleSignup();
      document.getElementById('auth-email').value = email;
      document.getElementById('auth-password').value = '';
    } catch (error) {
      message.innerText = 'Network error during signup.';
    }
  }
}

function toggleSignup() {
  authMode = authMode === 'login' ? 'signup' : 'login';
  document.getElementById('auth-submit').innerText = authMode === 'login' ? 'Login' : 'Sign Up';
  document.getElementById('auth-toggle').innerText = authMode === 'login' ? 'Create account' : 'Back to login';
  document.getElementById('signup-fields').classList.toggle('hidden', authMode === 'login');
  document.getElementById('auth-message').innerText = '';
  document.getElementById('brand-field').classList.add('hidden');
  document.getElementById('dealer-field').classList.add('hidden');
}

function toggleRoleFields() {
  const role = document.getElementById('auth-role').value;
  document.getElementById('brand-field').classList.toggle('hidden', role !== 'brand');
  document.getElementById('dealer-field').classList.toggle('hidden', role !== 'dealer');
}

function showApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('menu-panel').classList.remove('hidden');
  document.getElementById('viewport').classList.remove('hidden');
  document.getElementById('top-actions').classList.remove('hidden');
  renderMenu();
  loadDefaultView();
}

function logout() {
  localStorage.removeItem('hydUser');
  user = null;
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('menu-panel').classList.add('hidden');
  document.getElementById('viewport').classList.add('hidden');
  document.getElementById('top-actions').classList.add('hidden');
  document.getElementById('auth-message').innerText = '';
}

function renderMenu() {
  const menu = document.getElementById('menu-panel');
  menu.innerHTML = '';
  const buttons = [];
  if (user.role === 'brand') {
    buttons.push({ label: 'Statistical Analysis', action: brandAnalytics });
    buttons.push({ label: 'Models / Production', action: manageModels });
    buttons.push({ label: 'Reviews / Ratings', action: brandReviews });
  } else if (user.role === 'dealer') {
    buttons.push({ label: 'Stock Analysis', action: dealerInventory });
    buttons.push({ label: 'Test Drive Requests', action: manageBookings });
    buttons.push({ label: 'Service Pending List', action: serviceList });
    buttons.push({ label: 'Profit / Loss Analysis', action: dealerGraph });
  } else {
    buttons.push({ label: 'View Cars', action: showCatalog });
    buttons.push({ label: 'Compare Cars', action: openCompare });
    buttons.push({ label: 'Nearest Showrooms', action: showShowrooms });
    buttons.push({ label: 'My Cart', action: viewCart });
  }
  buttons.forEach((btn) => {
    const el = document.createElement('button');
    el.innerText = btn.label;
    el.onclick = btn.action;
    menu.appendChild(el);
  });
}

function loadDefaultView() {
  if (user.role === 'customer') showCatalog();
  if (user.role === 'dealer') dealerInventory();
  if (user.role === 'brand') brandAnalytics();
}

function showProfile() {
  document.getElementById('p-name').value = user.name || '';
  document.getElementById('p-phone').value = user.phone || '';
  document.getElementById('p-pass').value = '';
  document.getElementById('profile-modal').classList.remove('hidden');
  document.getElementById('modal-mask').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('profile-modal').classList.add('hidden');
  document.getElementById('modal-mask').classList.add('hidden');
}

async function saveProfile() {
  const name = document.getElementById('p-name').value.trim();
  const phone = document.getElementById('p-phone').value.trim();
  const password = document.getElementById('p-pass').value.trim();
  try {
    await fetch('/api/user/update', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, name, phone, password: password || user.password }),
    });
    user.name = name;
    user.phone = phone;
    if (password) user.password = password;
    localStorage.setItem('hydUser', JSON.stringify(user));
    closeModal();
    alert('Profile updated successfully');
  } catch (error) {
    alert('Failed to update profile: ' + error.message);
  }
}

async function brandAnalytics() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/brand/summary?brand=${encodeURIComponent(user.brand)}`);
  const data = await res.json();
  const profitLabels = Object.keys(data.profitByModel);
  const profitValues = profitLabels.map((model) => data.profitByModel[model]);
  viewport.innerHTML = `
    <div class="section-header"><h2>${user.brand} Brand Dashboard</h2></div>
    <div class="stats-row">
      <div class="stat-card green">Production Count<br><strong>${data.productionCount}</strong></div>
      <div class="stat-card ${data.totalProfit >= 0 ? 'green' : 'red'}">Total Profit/Loss<br><strong>${data.totalProfit}</strong></div>
    </div>
    <div class="analytics-grid">
      <div class="analysis-panel"><h3>Profit / Loss per Model</h3><canvas id="brand-profit-chart"></canvas></div>
      <div class="analysis-panel"><h3>Hyderabad Showroom Map</h3><div id="brand-map" style="height: 300px;"></div></div>
    </div>
    <div id="showroom-details" class="analysis-panel" style="display: none;"><h3>Showroom Sales Details</h3><table id="sales-table"></table></div>
    <div class="analysis-panel"><h3>Production / Stock Overview</h3>${data.vehicles
      .map((vehicle) => `
        <div class="card small-card">
          <img src="${vehicle.image}" alt="${vehicle.model}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjYwIiBoZWlnaHQ9IjE2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjY2NjIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMwMDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5DYXI8L3RleHQ+PC9zdmc+'">
          <strong>${vehicle.model}</strong>
          <p>${vehicle.engine} | ${vehicle.fuel}</p>
          <p>Stock: ${vehicle.stock}</p>
          <p>Price: ₹${vehicle.price.toLocaleString()}</p>
        </div>
      `)
      .join('')}</div>
  `;
  const ctx = document.getElementById('brand-profit-chart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: profitLabels,
      datasets: [{
        label: 'Profit / Loss',
        data: profitValues,
        borderColor: profitValues.map((value) => (value < 0 ? '#ff4d4d' : '#2ecc71')),
        backgroundColor: profitValues.map((value) => (value < 0 ? 'rgba(255, 77, 77, 0.1)' : 'rgba(46, 204, 113, 0.1)')),
        fill: true,
        tension: 0.4,
      }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true },
      },
    },
  });

  // Initialize map
  const map = L.map('brand-map').setView([17.3850, 78.4867], 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);
  setTimeout(() => map.invalidateSize(), 0);

  // Add showroom markers only for showrooms that have sales for this brand
  const showroomsRes = await fetch(`/api/brand/showrooms?brand=${encodeURIComponent(user.brand)}`);
  const showrooms = await showroomsRes.json();
  showrooms.forEach(showroom => {
    if (showroom.lat && showroom.lng) {
      const marker = L.marker([showroom.lat, showroom.lng]).addTo(map);
      marker.bindPopup(`<strong>${showroom.name}</strong><br>${showroom.location}`);
      marker.on('click', () => showShowroomDetails(showroom.name));
    }
  });
}

async function showShowroomDetails(showroomName) {
  const detailsPanel = document.getElementById('showroom-details');
  detailsPanel.style.display = 'block';
  detailsPanel.innerHTML = `<h3>Showroom Sales Details</h3><p>Loading ${showroomName}...</p>`;

  const res = await fetch(
    `/api/brand/showroom-sales/${encodeURIComponent(showroomName)}?brand=${encodeURIComponent(user.brand)}`
  );
  const data = await res.json();

  if (!res.ok) {
    detailsPanel.innerHTML = `
      <h3>Showroom Sales Details</h3>
      <p>Unable to load details for ${showroomName}.</p>
    `;
    return;
  }

  const salesRows = Object.entries(data.salesByModel || {}).map(([model, stats]) => `
    <tr>
      <td>${model}</td>
      <td>${stats.count}</td>
      <td>₹${stats.amount.toLocaleString()}</td>
      <td>₹${stats.profit.toLocaleString()}</td>
    </tr>
  `).join('');

  detailsPanel.innerHTML = `
    <h3>Showroom Sales Details - ${showroomName}</h3>
    <div class="stats-row">
      <div class="stat-card">Total Sales<br><strong>₹${data.totalSales.toLocaleString()}</strong></div>
      <div class="stat-card ${data.totalProfit >= 0 ? 'green' : 'red'}">Total Profit<br><strong>₹${data.totalProfit.toLocaleString()}</strong></div>
    </div>
    <table class="data-table">
      <thead>
        <tr>
          <th>Model</th>
          <th>Units Sold</th>
          <th>Revenue</th>
          <th>Profit</th>
        </tr>
      </thead>
      <tbody>
        ${salesRows || `<tr><td colspan="4">No sales data available for this showroom.</td></tr>`}
      </tbody>
    </table>
  `;
}

async function manageModels() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/brand/models?brand=${encodeURIComponent(user.brand)}`);
  const vehicles = await res.json();
  window.currentVehicles = vehicles;
  viewport.innerHTML = `
    <div class="section-header"><h2>Manage Models</h2><button class="small" onclick="openAddModel()">Add Model</button></div>
    <div class="grid-list">${vehicles
      .map((v) => `
        <div class="card">
          <h4>${v.brand} ${v.model}</h4>
          <p>${v.description}</p>
          <p><strong>Price:</strong> ₹${v.price.toLocaleString()}</p>
          <p><strong>Stock:</strong> ${v.stock}</p>
          <button onclick="openEditModel('${v._id}')">Update</button>
        </div>
      `)
      .join('')}</div>
    <div id="model-form" class="card form-card hidden"></div>
  `;
}

function openAddModel() {
  renderModelForm();
}

function openEditModel(id) {
  const vehicle = window.currentVehicles.find(v => v._id === id);
  renderModelForm(vehicle);
}

function renderModelForm(vehicle = {}) {
  const form = document.getElementById('model-form');
  form.classList.remove('hidden');
  form.innerHTML = `
    <h3>${vehicle._id ? 'Update' : 'Add'} Model</h3>
    <div class="form-group"><label>Model</label><input id="model-name" value="${vehicle.model || ''}"></div>
    <div class="form-group"><label>Price</label><input id="model-price" type="number" value="${vehicle.price || ''}"></div>
    <div class="form-group"><label>Engine</label><input id="model-engine" value="${vehicle.engine || ''}"></div>
    <div class="form-group"><label>Fuel</label><input id="model-fuel" value="${vehicle.fuel || ''}"></div>
    <div class="form-group"><label>Type</label><input id="model-type" value="${vehicle.type || ''}"></div>
    <div class="form-group"><label>Rating</label><input id="model-rating" type="number" step="0.1" min="0" max="5" value="${vehicle.rating || ''}"></div>
    <div class="form-group"><label>Stock</label><input id="model-stock" type="number" value="${vehicle.stock || ''}"></div>
    <div class="form-group"><label>Image URL</label><input id="model-image" value="${vehicle.image || ''}"></div>
    <div class="form-group"><label>Description</label><textarea id="model-description">${vehicle.description || ''}</textarea></div>
    <div class="action-row">
      <button onclick="saveModel('${vehicle._id || ''}')">Save</button>
      <button class="ghost" onclick="document.getElementById('model-form').classList.add('hidden')">Cancel</button>
    </div>
  `;
}

async function saveModel(id) {
  const payload = {
    brand: user.brand,
    model: document.getElementById('model-name').value.trim(),
    price: Number(document.getElementById('model-price').value),
    engine: document.getElementById('model-engine').value.trim(),
    fuel: document.getElementById('model-fuel').value.trim(),
    type: document.getElementById('model-type').value.trim(),
    rating: Number(document.getElementById('model-rating').value),
    stock: Number(document.getElementById('model-stock').value),
    image: document.getElementById('model-image').value.trim(),
    description: document.getElementById('model-description').value.trim(),
  };
  if (id) {
    await fetch('/api/brand/models', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...payload }),
    });
  } else {
    await fetch('/api/brand/models', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }
  manageModels();
}

async function brandReviews() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/brand/reviews?brand=${encodeURIComponent(user.brand)}`);
  const reviews = await res.json();
  viewport.innerHTML = `
    <div class="section-header"><h2>${user.brand} Reviews & Ratings</h2></div>
    <div class="grid-list">${reviews
      .map((review) => `
        <div class="card">
          <strong>${review.model}</strong>
          <p>${review.comment}</p>
          <p>Rating: ${review.rating} / 5</p>
          <p>By: ${review.userEmail}</p>
        </div>
      `)
      .join('')}</div>
  `;
}

async function dealerInventory() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/dealer/panel?showroomID=${encodeURIComponent(user.showroomID)}`);
  const data = await res.json();
  viewport.innerHTML = `
    <div class="section-header"><h2>Dealer Stock Analysis</h2></div>
    <div class="stats-row">
      <div class="stat-card">Total Stock Items<br><strong>${data.stock.length}</strong></div>
      <div class="stat-card ${data.profit >= 0 ? 'green' : 'red'}">Current Profit/Loss<br><strong>${data.profit}</strong></div>
    </div>
    <button class="small" onclick="openAddStock()">Add Stock</button>
    <div class="grid-list">${data.stock
      .map((item) => `
        <div class="card">
          <h4>${item.brand} ${item.model}</h4>
          <p>Qty: ${item.quantity}</p>
          <p>Sale: ₹${item.salePrice}</p>
          <p>Purchase: ₹${item.purchasePrice}</p>
        </div>
      `)
      .join('')}</div>
  `;
}

function openAddStock() {
  const viewport = document.getElementById('viewport');
  viewport.innerHTML = `
    <div class="section-header"><h2>Add Stock from Brands</h2></div>
    <div class="form-card card">
      <div class="form-group"><label>Brand</label><input id="stock-brand"></div>
      <div class="form-group"><label>Model</label><input id="stock-model"></div>
      <div class="form-group"><label>Quantity</label><input id="stock-qty" type="number"></div>
      <div class="form-group"><label>Purchase Price</label><input id="stock-purchase" type="number"></div>
      <div class="form-group"><label>Sale Price</label><input id="stock-sale" type="number"></div>
      <div class="action-row">
        <button onclick="saveStock()">Save Stock</button>
        <button class="ghost" onclick="dealerInventory()">Cancel</button>
      </div>
    </div>
  `;
}

async function saveStock() {
  const brand = document.getElementById('stock-brand').value.trim();
  const model = document.getElementById('stock-model').value.trim();
  const quantity = Number(document.getElementById('stock-qty').value);
  const purchasePrice = Number(document.getElementById('stock-purchase').value);
  const salePrice = Number(document.getElementById('stock-sale').value);
  await fetch('/api/dealer/stock', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ showroomID: user.showroomID, brand, model, quantity, purchasePrice, salePrice }),
  });
  dealerInventory();
}

async function manageBookings() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/dealer/panel?showroomID=${encodeURIComponent(user.showroomID)}`);
  const data = await res.json();
  viewport.innerHTML = `
    <div class="section-header"><h2>Test Drive Requests</h2></div>
    <div class="grid-list">${data.requests
      .map((req) => `
        <div class="card">
          <strong>${req.customerEmail}</strong>
          <p>${req.brand} ${req.model}</p>
          <p>Status: ${req.status}</p>
          <div class="action-row">
            <button onclick="updateBooking('${req._id}', 'Accepted')">Accept</button>
            <button class="ghost" onclick="updateBooking('${req._id}', 'Rejected')">Reject</button>
          </div>
        </div>
      `)
      .join('')}</div>
  `;
}

async function updateBooking(id, status) {
  await fetch('/api/dealer/request', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId: id, status }),
  });
  manageBookings();
}

async function serviceList() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/dealer/panel?showroomID=${encodeURIComponent(user.showroomID)}`);
  const data = await res.json();
  viewport.innerHTML = `
    <div class="section-header"><h2>Pending Services</h2></div>
    <div class="grid-list">${data.services
      .map((service) => `
        <div class="card">
          <strong>${service.task}</strong>
          <p>Status: ${service.status}</p>
        </div>
      `)
      .join('')}</div>
  `;
}

async function dealerGraph() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/dealer/panel?showroomID=${encodeURIComponent(user.showroomID)}`);
  const data = await res.json();
  const labels = data.sales.map((sale) => new Date(sale.createdAt).toLocaleDateString());
  const values = data.sales.map((sale) => sale.profitLoss);
  viewport.innerHTML = `
    <div class="section-header"><h2>Dealer Profit & Loss Graph</h2></div>
    <div class="analysis-panel"><canvas id="dealer-graph"></canvas></div>
  `;
  const ctx = document.getElementById('dealer-graph').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Profit / Loss',
        data: values,
        borderColor: '#2ecc71',
        backgroundColor: values.map((v) => (v < 0 ? '#ff4d4d55' : '#2ecc7155')),
        fill: true,
      }],
    },
  });
}

async function showCatalog() {
  const viewport = document.getElementById('viewport');
  viewport.innerHTML = `
    <div class="section-header">
      <h2>Customer Catalog</h2>
      <div class="search-row">
        <input id="search-query" placeholder="Search brands, models, descriptions" oninput="searchCars()">
        <input id="filter-brand" placeholder="Brand" oninput="searchCars()">
        <input id="filter-engine" placeholder="Engine" oninput="searchCars()">
        <input id="filter-price-min" type="number" placeholder="Min Price" oninput="searchCars()">
        <input id="filter-price-max" type="number" placeholder="Max Price" oninput="searchCars()">
        <input id="filter-rating" type="number" min="0" max="5" step="0.1" placeholder="Min rating" oninput="searchCars()">
      </div>
    </div>
    <div id="car-grid" class="grid-list"></div>
  `;
  await loadCars();
}

async function loadCars() {
  const query = document.getElementById('search-query')?.value.trim() || '';
  const brand = document.getElementById('filter-brand')?.value.trim() || '';
  const engine = document.getElementById('filter-engine')?.value.trim() || '';
  const priceMin = document.getElementById('filter-price-min')?.value || '';
  const priceMax = document.getElementById('filter-price-max')?.value || '';
  const ratingMin = document.getElementById('filter-rating')?.value || '';
  const params = new URLSearchParams();
  if (query) params.append('q', query);
  if (brand) params.append('brand', brand);
  if (engine) params.append('engine', engine);
  if (priceMin) params.append('priceMin', priceMin);
  if (priceMax) params.append('priceMax', priceMax);
  if (ratingMin) params.append('ratingMin', ratingMin);
  const res = await fetch(`/api/customer/cars?${params.toString()}`);
  cars = await res.json();
  const grid = document.getElementById('car-grid');
  grid.innerHTML = cars
    .map((car) => `
      <div class="car-card card">
        <img src="${car.image}" alt="${car.model}" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjYwIiBoZWlnaHQ9IjE2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjY2NjIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiMwMDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5DYXI8L3RleHQ+PC9zdmc+'">
        <div class="card-content">
          <h3>${car.brand} ${car.model}</h3>
          <p>${car.description}</p>
          <p><strong>Price:</strong> ₹${car.price.toLocaleString()}</p>
          <p><strong>Engine:</strong> ${car.engine} | <strong>Fuel:</strong> ${car.fuel}</p>
          <p><strong>Rating:</strong> ${car.rating}</p>
          <div class="action-row">
            <button onclick='addToCompare("${car._id}")'>Compare</button>
            <button onclick='addToCart("${car._id}")'>Add Cart</button>
            <button onclick='openTestdrive("${car.brand}", "${car.model}")' class="small">Request Test Drive</button>
          </div>
        </div>
      </div>
    `)
    .join('');
}

function searchCars() {
  loadCars();
}

function addToCompare(vehicleId) {
  const car = cars.find((c) => c._id === vehicleId);
  if (!car) return;
  if (!compareSelection.some((item) => item._id === vehicleId)) {
    if (compareSelection.length >= 4) return alert('You can compare up to 4 cars.');
    compareSelection.push(car);
  }
  openCompare();
}

function openCompare() {
  const viewport = document.getElementById('viewport');
  viewport.innerHTML = `
    <div class="section-header"><h2>Compare Cars</h2></div>
    <div class="card form-card">
      <p>Select up to 4 cars from the catalog to compare.</p>
      <div id="compare-selection"></div>
      <div id="compare-table"></div>
    </div>
  `;
  renderCompareTable();
}

function renderCompareTable() {
  const selection = document.getElementById('compare-selection');
  selection.innerHTML = compareSelection
    .map((car) => `<button class="tiny" onclick='removeFromCompare("${car._id}")'>${car.brand} ${car.model} ✕</button>`) 
    .join('');
  const table = document.getElementById('compare-table');
  if (compareSelection.length < 2) {
    table.innerHTML = '<p>Select at least 2 cars to compare.</p>';
    return;
  }
  const cols = compareSelection.length;
  const headers = compareSelection.map((car) => `<th>${car.brand} ${car.model}</th>`).join('');
  const rows = ['price', 'engine', 'fuel', 'type', 'rating', 'stock'].map((field) => `
    <tr><td>${field}</td>${compareSelection.map((car) => `<td>${car[field]}</td>`).join('')}</tr>
  `).join('');
  table.innerHTML = `<table class="compare-table"><tr><th>Feature</th>${headers}</tr>${rows}</table>`;
}

function removeFromCompare(vehicleId) {
  compareSelection = compareSelection.filter((car) => car._id !== vehicleId);
  renderCompareTable();
}

async function addToCart(vehicleId) {
  if (!user) return alert('Login first');
  await fetch('/api/customer/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user.email, vehicleId }),
  });
  alert('Added to cart');
}

async function viewCart() {
  const viewport = document.getElementById('viewport');
  const res = await fetch(`/api/customer/cart?email=${encodeURIComponent(user.email)}`);
  const cart = await res.json();
  viewport.innerHTML = `
    <div class="section-header"><h2>My Cart</h2></div>
    <div class="grid-list">${cart
      .map((item) => `
        <div class="card">
          <h4>${item.brand} ${item.model}</h4>
          <p>Price: ₹${item.price.toLocaleString()}</p>
          <button onclick='removeFromCart("${item._id}")' class="ghost">Remove</button>
        </div>
      `)
      .join('')}</div>
  `;
}

async function removeFromCart(vehicleId) {
  await fetch('/api/customer/cart', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user.email, vehicleId }),
  });
  viewCart();
}

let selectedTestDrive = { brand: '', model: '' };
function openTestdrive(brand, model) {
  selectedTestDrive = { brand, model };
  const viewport = document.getElementById('viewport');
  viewport.innerHTML = `
    <div class="section-header"><h2>Request Test Drive</h2></div>
    <div class="form-card card">
      <p><strong>Model:</strong> ${brand} ${model}</p>
      <div class="form-group"><label>Showroom</label><select id="testdrive-showroom"></select></div>
      <div class="action-row"><button onclick="submitTestdrive()">Send Request</button></div>
    </div>
  `;
  loadShowroomsForTestdrive();
}

async function loadShowroomsForTestdrive() {
  const res = await fetch('/api/customer/showrooms');
  const showrooms = await res.json();
  const select = document.getElementById('testdrive-showroom');
  select.innerHTML = '<option value="">Select a showroom</option>' + showrooms.map(s => `<option value="${s.name}">${s.name} - ${s.location}</option>`).join('');
}

async function submitTestdrive() {
  const showroomName = document.getElementById('testdrive-showroom').value;
  if (!showroomName) return alert('Please select a showroom');
  const res = await fetch('/api/customer/showrooms');
  const showrooms = await res.json();
  const showroom = showrooms.find(s => s.name === showroomName);
  if (!showroom) return alert('Showroom not found');
  await fetch('/api/customer/testdrive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user.email, ...selectedTestDrive, showroomID: showroom.name }),
  });
  alert('Test drive request sent');
}

async function showShowrooms() {
  const viewport = document.getElementById('viewport');
  const res = await fetch('/api/customer/showrooms');
  const showrooms = await res.json();
  viewport.innerHTML = `
    <div class="section-header"><h2>Nearest Showrooms</h2></div>
    <div id="showroom-map" style="height: 420px; margin-bottom: 20px;"></div>
    <div class="grid-list">${showrooms
      .map((shop) => `
        <div class="card">
          <h4>${shop.name}</h4>
          <p>${shop.address}</p>
          <p>${shop.city}</p>
          <p>Location: ${shop.location}</p>
        </div>
      `)
      .join('')}</div>
  `;

  const map = L.map('showroom-map').setView([17.3850, 78.4867], 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);
  showrooms.forEach((shop) => {
    if (shop.lat && shop.lng) {
      const marker = L.marker([shop.lat, shop.lng]).addTo(map);
      marker.bindPopup(`<strong>${shop.name}</strong><br>${shop.location}<br>${shop.address}`);
    }
  });
  setTimeout(() => map.invalidateSize(), 0);
}

function closeModal() {
  const profileModal = document.getElementById('profile-modal');
  const showroomModal = document.getElementById('showroom-modal');
  const mask = document.getElementById('modal-mask');
  if (profileModal) profileModal.classList.add('hidden');
  if (showroomModal) {
    showroomModal.classList.add('hidden');
    showroomModal.style.display = 'none';
  }
  if (mask) {
    mask.classList.add('hidden');
    mask.style.display = 'none';
  }
}
