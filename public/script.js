let allCars = [], selected = [], isSignup = false;

// --- 1. CATALOG & MATRIX ---
async function loadCars() {
    const res = await fetch('/api/cars');
    allCars = await res.json();
    document.getElementById('car-grid').innerHTML = allCars.map(c => `
        <div class="car-card">
            <img src="${c.image}" onerror="this.src='https://via.placeholder.com/200'">
            <div class="car-info">
                <h3>${c.brand} ${c.model}</h3>
                <p>₹${c.price.toLocaleString('en-IN')}</p>
                <button onclick="addToMatrix('${c._id}')">Compare</button>
                <button onclick="openBooking('${c.model}')" style="background:#28a745;">Book Drive</button>
            </div>
        </div>
    `).join('');
}

function addToMatrix(id) {
    const car = allCars.find(c => c._id === id);
    if(selected.length < 3 && !selected.includes(car)) {
        selected.push(car);
        document.getElementById('comp-names').innerText = selected.map(s => s.model).join(' vs ');
        document.getElementById('compare-btn').style.display = selected.length >= 2 ? 'inline' : 'none';
        generateMatrix();
    }
}

function generateMatrix() {
    let table = `<table border="1"><tr><th>Feature</th>` + selected.map(s => `<th>${s.model}</th>`).join('') + `</tr>`;
    ['brand', 'price', 'fuel', 'type'].forEach(attr => {
        table += `<tr><td>${attr.toUpperCase()}</td>` + selected.map(s => `<td>${s[attr]}</td>`).join('') + `</tr>`;
    });
    document.getElementById('matrix-output').innerHTML = table + `</table>`;
}

// --- 2. AUTH & BRANCHING ---
async function handleAuth() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const path = isSignup ? '/api/signup' : '/api/login';
    const res = await fetch(path, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password, name: document.getElementById('reg-name').value })
    });
    const data = await res.json();
    if(res.ok) {
        if(isSignup) return toggleAuth();
        localStorage.setItem('user', data.email);
        localStorage.setItem('showroom', data.showroomID);
        // Flow Branching
        if(data.role === 'brand') location.href = 'brand.html';
        else if(data.role === 'dealer') location.href = 'dealer.html';
        else { alert("Logged In!"); closeModal('auth-modal'); }
    }
}

// --- 3. BOOKING ---
let activeModel = "";
function openBooking(model) {
    activeModel = model;
    document.getElementById('book-model-display').innerText = model;
    openModal('booking-modal');
}

async function submitBooking() {
    const showroom = document.getElementById('showroom-select').value;
    await fetch('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ model: activeModel, showroomID: showroom, user: localStorage.getItem('user') })
    });
    alert("Request Sent to " + showroom);
    closeModal('booking-modal');
}

function openModal(id) { document.getElementById(id).style.display = 'block'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }
function toggleAuth() { isSignup = !isSignup; document.getElementById('reg-name').style.display = isSignup ? 'block' : 'none'; }
function resetComparison() { selected = []; document.getElementById('comp-names').innerText = "None"; document.getElementById('compare-btn').style.display = "none"; }

loadCars();