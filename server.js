const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/resources', express.static(path.join(__dirname, '..', 'java files', 'automobile_project', 'fixed', 'resources')));

mongoose.connect('mongodb://127.0.0.1:27017/hyderabad_auto_erp');

mongoose.connection.once('open', () => {
  seedData().catch((err) => console.error('Seed error:', err));
});

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  phone: String,
  role: { type: String, enum: ['customer', 'dealer', 'brand'] },
  brand: String,
  showroomID: String,
  location: String,
  cart: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
});

const vehicleSchema = new mongoose.Schema({
  brand: String,
  model: String,
  price: Number,
  engine: String,
  rating: Number,
  fuel: String,
  type: String,
  image: String,
  description: String,
  stock: Number,
});

const reviewSchema = new mongoose.Schema({
  userEmail: String,
  brand: String,
  model: String,
  rating: Number,
  comment: String,
  createdAt: { type: Date, default: Date.now },
});

const stockSchema = new mongoose.Schema({
  showroomID: String,
  brand: String,
  model: String,
  quantity: Number,
  purchasePrice: Number,
  salePrice: Number,
});

const bookingSchema = new mongoose.Schema({
  customerEmail: String,
  showroomID: String,
  brand: String,
  model: String,
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
  requestedAt: { type: Date, default: Date.now },
  reviewed: { type: Boolean, default: false },
});

const serviceSchema = new mongoose.Schema({
  showroomID: String,
  task: String,
  status: { type: String, enum: ['Pending', 'Done'], default: 'Pending' },
});

const operationSchema = new mongoose.Schema({
  type: String,
  showroomID: String,
  brand: String,
  model: String,
  amount: Number,
  profitLoss: Number,
  createdAt: { type: Date, default: Date.now },
});

const showroomSchema = new mongoose.Schema({
  name: String,
  address: String,
  city: String,
  location: String,
  lat: Number,
  lng: Number,
});

const User = mongoose.model('User', userSchema);
const Vehicle = mongoose.model('Vehicle', vehicleSchema);
const Review = mongoose.model('Review', reviewSchema);
const Stock = mongoose.model('Stock', stockSchema);
const Booking = mongoose.model('Booking', bookingSchema);
const Service = mongoose.model('Service', serviceSchema);
const Operation = mongoose.model('Operation', operationSchema);
const Showroom = mongoose.model('Showroom', showroomSchema);

async function seedData() {
  await Vehicle.deleteMany({});
  await User.deleteMany({ role: 'brand' });
  await User.deleteMany({ role: 'dealer' });
  const showrooms = [
    { name: 'Hyderabad Central Showroom', address: 'MG Road, Hyderabad', city: 'Hyderabad', location: 'Central', lat: 17.3850, lng: 78.4867 },
    { name: 'Banjara Hills Motors', address: 'Banjara Hills, Hyderabad', city: 'Hyderabad', location: 'Banjara Hills', lat: 17.4123, lng: 78.4578 },
    { name: 'Kukatpally Auto Plaza', address: 'Kukatpally, Hyderabad', city: 'Hyderabad', location: 'Kukatpally', lat: 17.4948, lng: 78.3996 },
    { name: 'Secunderabad BMW Center', address: 'Secunderabad, Hyderabad', city: 'Hyderabad', location: 'Secunderabad', lat: 17.4399, lng: 78.4983 },
    { name: 'Gachibowli Mercedes Hub', address: 'Gachibowli, Hyderabad', city: 'Hyderabad', location: 'Gachibowli', lat: 17.4401, lng: 78.3489 },
  ];

  for (const showroom of showrooms) {
    await Showroom.updateOne({ name: showroom.name }, { $set: showroom }, { upsert: true });
  }

  const dealers = showrooms.map((showroom, index) => ({
    name: `Dealer of ${showroom.name}`,
    email: `dealer${index + 1}@hyd.com`,
    password: 'dealer123',
    phone: `90000000${index + 10}`,
    role: 'dealer',
    showroomID: showroom.name,
    location: showroom.location,
  }));

  for (const dealer of dealers) {
    await User.updateOne({ email: dealer.email }, { $set: dealer }, { upsert: true });
  }

  const baseVehicles = [
    // Toyota
    { brand: 'Toyota', model: 'Camry', price: 2500000, engine: '2.5L Hybrid', rating: 4.5, fuel: 'Hybrid', type: 'Sedan', image: '/resources/camry.jpg', description: 'Reliable hybrid sedan with excellent fuel economy.', stock: 12 },
    { brand: 'Toyota', model: 'Fortuner', price: 3200000, engine: '2.8L Diesel', rating: 4.6, fuel: 'Diesel', type: 'SUV', image: '/resources/fortuner.jpg', description: 'Powerful SUV for off-road adventures.', stock: 10 },
    { brand: 'Toyota', model: 'Glanza', price: 800000, engine: '1.2L Petrol', rating: 4.3, fuel: 'Petrol', type: 'Hatchback', image: '/resources/glanza.jpg', description: 'Stylish hatchback with modern features.', stock: 15 },
    { brand: 'Toyota', model: 'Innova', price: 1800000, engine: '2.4L Diesel', rating: 4.4, fuel: 'Diesel', type: 'MPV', image: '/resources/innova.jpg', description: 'Spacious MPV for family trips.', stock: 8 },

    // Honda
    { brand: 'Honda', model: 'Amaze', price: 700000, engine: '1.2L Petrol', rating: 4.2, fuel: 'Petrol', type: 'Sedan', image: '/resources/amaze.jpg', description: 'Affordable sedan with good mileage.', stock: 14 },
    { brand: 'Honda', model: 'City', price: 1200000, engine: '1.5L Petrol', rating: 4.4, fuel: 'Petrol', type: 'Sedan', image: '/resources/city.jpg', description: 'Premium sedan with advanced features.', stock: 11 },
    { brand: 'Honda', model: 'Elevate', price: 1100000, engine: '1.5L Petrol', rating: 4.3, fuel: 'Petrol', type: 'SUV', image: '/resources/elevate.jpg', description: 'Compact SUV with Honda reliability.', stock: 9 },
    { brand: 'Honda', model: 'Jazz', price: 900000, engine: '1.2L Petrol', rating: 4.1, fuel: 'Petrol', type: 'Hatchback', image: '/resources/jazz.jpg', description: 'Fun-to-drive hatchback.', stock: 12 },
    { brand: 'Honda', model: 'WR-V', price: 1000000, engine: '1.2L Petrol', rating: 4.2, fuel: 'Petrol', type: 'SUV', image: '/resources/wrv.jpg', description: 'Compact crossover SUV.', stock: 10 },

    // Hyundai
    { brand: 'Hyundai', model: 'Creta', price: 1100000, engine: '1.5L Petrol', rating: 4.5, fuel: 'Petrol', type: 'SUV', image: '/resources/creta.jpg', description: 'Popular compact SUV with modern design.', stock: 13 },
    { brand: 'Hyundai', model: 'Hyryder', price: 1300000, engine: '1.5L Petrol', rating: 4.4, fuel: 'Petrol', type: 'SUV', image: '/resources/hyryder.jpg', description: 'Stylish SUV with hybrid options.', stock: 11 },
    { brand: 'Hyundai', model: 'i20', price: 800000, engine: '1.2L Petrol', rating: 4.3, fuel: 'Petrol', type: 'Hatchback', image: '/resources/i20.jpg', description: 'Sporty hatchback with great handling.', stock: 15 },
    { brand: 'Hyundai', model: 'Venue', price: 900000, engine: '1.2L Petrol', rating: 4.2, fuel: 'Petrol', type: 'SUV', image: '/resources/venue.jpg', description: 'Compact SUV for urban driving.', stock: 12 },
    { brand: 'Hyundai', model: 'Verna', price: 1000000, engine: '1.5L Petrol', rating: 4.4, fuel: 'Petrol', type: 'Sedan', image: '/resources/verna.jpg', description: 'Elegant sedan with comfort.', stock: 10 },

    // Tata
    { brand: 'Tata', model: 'Harrier', price: 1500000, engine: '2.0L Diesel', rating: 4.5, fuel: 'Diesel', type: 'SUV', image: '/resources/harrier.jpg', description: 'Bold SUV with strong performance.', stock: 9 },
    { brand: 'Tata', model: 'Nexon', price: 900000, engine: '1.2L Petrol', rating: 4.3, fuel: 'Petrol', type: 'SUV', image: '/resources/nexon.jpg', description: 'Compact SUV with advanced tech.', stock: 14 },
    { brand: 'Tata', model: 'Punch', price: 700000, engine: '1.2L Petrol', rating: 4.1, fuel: 'Petrol', type: 'SUV', image: '/resources/punch.jpg', description: 'Fun compact SUV.', stock: 16 },
    { brand: 'Tata', model: 'Safari', price: 1800000, engine: '2.0L Diesel', rating: 4.4, fuel: 'Diesel', type: 'SUV', image: '/resources/safari.jpg', description: 'Spacious SUV for families.', stock: 8 },
    { brand: 'Tata', model: 'Tiago', price: 600000, engine: '1.2L Petrol', rating: 4.0, fuel: 'Petrol', type: 'Hatchback', image: '/resources/tiago.jpg', description: 'Affordable hatchback.', stock: 18 },

    // Mahindra
    { brand: 'Mahindra', model: 'Bolero', price: 900000, engine: '1.5L Diesel', rating: 4.2, fuel: 'Diesel', type: 'SUV', image: '/resources/bolero.jpg', description: 'Rugged SUV for rough terrains.', stock: 12 },
    { brand: 'Mahindra', model: 'Scorpio', price: 1400000, engine: '2.2L Diesel', rating: 4.4, fuel: 'Diesel', type: 'SUV', image: '/resources/scorpio.jpg', description: 'Iconic SUV with power.', stock: 10 },
    { brand: 'Mahindra', model: 'Thar', price: 1600000, engine: '2.0L Diesel', rating: 4.6, fuel: 'Diesel', type: 'SUV', image: '/resources/thar.jpg', description: 'Off-road legend.', stock: 7 },
    { brand: 'Mahindra', model: 'XUV300', price: 1000000, engine: '1.2L Petrol', rating: 4.3, fuel: 'Petrol', type: 'SUV', image: '/resources/xuv300.jpg', description: 'Compact SUV with features.', stock: 13 },
    { brand: 'Mahindra', model: 'XUV700', price: 1500000, engine: '2.0L Petrol', rating: 4.5, fuel: 'Petrol', type: 'SUV', image: '/resources/xuv700.jpg', description: 'Premium SUV with luxury.', stock: 9 },

    // MG
    { brand: 'MG', model: 'Alcazar', price: 1600000, engine: '1.5L Petrol', rating: 4.4, fuel: 'Petrol', type: 'SUV', image: '/resources/alcazar.jpg', description: 'Stylish SUV with British heritage.', stock: 11 },
  ];

  for (const vehicle of baseVehicles) {
    await Vehicle.updateOne({ brand: vehicle.brand, model: vehicle.model }, { $set: vehicle }, { upsert: true });
  }

  const stocks = [
    { showroomID: 'Hyderabad Central Showroom', brand: 'Toyota', model: 'Camry', quantity: 5, purchasePrice: 2000000, salePrice: 2500000 },
    { showroomID: 'Hyderabad Central Showroom', brand: 'Honda', model: 'Civic', quantity: 6, purchasePrice: 1500000, salePrice: 1900000 },
    { showroomID: 'Banjara Hills Motors', brand: 'Ford', model: 'Mustang', quantity: 2, purchasePrice: 4500000, salePrice: 5500000 },
    { showroomID: 'Banjara Hills Motors', brand: 'BMW', model: '3 Series', quantity: 3, purchasePrice: 3500000, salePrice: 4500000 },
    { showroomID: 'Kukatpally Auto Plaza', brand: 'Mercedes-Benz', model: 'C-Class', quantity: 4, purchasePrice: 4000000, salePrice: 5000000 },
    { showroomID: 'Secunderabad BMW Center', brand: 'BMW', model: '5 Series', quantity: 2, purchasePrice: 5500000, salePrice: 6500000 },
    { showroomID: 'Secunderabad BMW Center', brand: 'BMW', model: 'X3', quantity: 3, purchasePrice: 4500000, salePrice: 5500000 },
    { showroomID: 'Gachibowli Mercedes Hub', brand: 'Mercedes-Benz', model: 'E-Class', quantity: 3, purchasePrice: 6000000, salePrice: 7000000 },
    { showroomID: 'Gachibowli Mercedes Hub', brand: 'Mercedes-Benz', model: 'GLC', quantity: 4, purchasePrice: 5000000, salePrice: 6000000 },
  ];

  for (const stock of stocks) {
    await Stock.updateOne({ showroomID: stock.showroomID, brand: stock.brand, model: stock.model }, { $set: stock }, { upsert: true });
  }

  const operations = [
    { type: 'sale', showroomID: 'Hyderabad Central Showroom', brand: 'Toyota', model: 'Camry', amount: 2500000, profitLoss: 500000 },
    { type: 'sale', showroomID: 'Hyderabad Central Showroom', brand: 'Toyota', model: 'Corolla', amount: 1800000, profitLoss: 300000 },
    { type: 'sale', showroomID: 'Hyderabad Central Showroom', brand: 'Toyota', model: 'Fortuner', amount: 3200000, profitLoss: 600000 },
    { type: 'sale', showroomID: 'Banjara Hills Motors', brand: 'Toyota', model: 'Innova', amount: 1800000, profitLoss: 400000 },
    { type: 'sale', showroomID: 'Banjara Hills Motors', brand: 'Toyota', model: 'Glanza', amount: 800000, profitLoss: 120000 },
    { type: 'sale', showroomID: 'Kukatpally Auto Plaza', brand: 'Honda', model: 'City', amount: 1200000, profitLoss: 300000 },
    { type: 'sale', showroomID: 'Kukatpally Auto Plaza', brand: 'Honda', model: 'Civic', amount: 1900000, profitLoss: 400000 },
    { type: 'sale', showroomID: 'Kukatpally Auto Plaza', brand: 'Honda', model: 'WR-V', amount: 1000000, profitLoss: 200000 },
    { type: 'sale', showroomID: 'Secunderabad BMW Center', brand: 'Honda', model: 'Jazz', amount: 900000, profitLoss: 150000 },
    { type: 'sale', showroomID: 'Secunderabad BMW Center', brand: 'Honda', model: 'Elevate', amount: 1100000, profitLoss: 220000 },
    { type: 'sale', showroomID: 'Gachibowli Mercedes Hub', brand: 'Hyundai', model: 'Creta', amount: 1100000, profitLoss: 220000 },
    { type: 'sale', showroomID: 'Gachibowli Mercedes Hub', brand: 'Hyundai', model: 'Venue', amount: 900000, profitLoss: 180000 },
    { type: 'sale', showroomID: 'Hyderabad Central Showroom', brand: 'Hyundai', model: 'i20', amount: 800000, profitLoss: 160000 },
    { type: 'sale', showroomID: 'Banjara Hills Motors', brand: 'Hyundai', model: 'Verna', amount: 1000000, profitLoss: 250000 },
    { type: 'sale', showroomID: 'Kukatpally Auto Plaza', brand: 'Hyundai', model: 'Hyryder', amount: 1300000, profitLoss: 260000 },
    { type: 'sale', showroomID: 'Secunderabad BMW Center', brand: 'Tata', model: 'Nexon', amount: 900000, profitLoss: 180000 },
    { type: 'sale', showroomID: 'Secunderabad BMW Center', brand: 'Tata', model: 'Punch', amount: 700000, profitLoss: 130000 },
    { type: 'sale', showroomID: 'Hyderabad Central Showroom', brand: 'Tata', model: 'Harrier', amount: 1500000, profitLoss: 300000 },
    { type: 'sale', showroomID: 'Banjara Hills Motors', brand: 'Tata', model: 'Safari', amount: 1800000, profitLoss: 360000 },
    { type: 'sale', showroomID: 'Banjara Hills Motors', brand: 'Tata', model: 'Tiago', amount: 600000, profitLoss: 120000 },
    { type: 'sale', showroomID: 'Kukatpally Auto Plaza', brand: 'Mahindra', model: 'Thar', amount: 1600000, profitLoss: 320000 },
    { type: 'sale', showroomID: 'Kukatpally Auto Plaza', brand: 'Mahindra', model: 'Scorpio', amount: 1400000, profitLoss: 280000 },
    { type: 'sale', showroomID: 'Gachibowli Mercedes Hub', brand: 'Mahindra', model: 'XUV700', amount: 1500000, profitLoss: 300000 },
    { type: 'sale', showroomID: 'Gachibowli Mercedes Hub', brand: 'Mahindra', model: 'XUV300', amount: 1000000, profitLoss: 200000 },
    { type: 'sale', showroomID: 'Hyderabad Central Showroom', brand: 'Mahindra', model: 'Bolero', amount: 900000, profitLoss: 150000 },
    { type: 'sale', showroomID: 'Secunderabad BMW Center', brand: 'MG', model: 'Alcazar', amount: 1600000, profitLoss: 320000 },
  ];

  for (const op of operations) {
    await Operation.updateOne({ type: op.type, showroomID: op.showroomID, brand: op.brand, model: op.model }, { $set: op }, { upsert: true });
  }

  const services = [
    { showroomID: 'Hyderabad Central Showroom', task: 'Oil change for Toyota Camry', status: 'Pending' },
    { showroomID: 'Banjara Hills Motors', task: 'Tire rotation for Ford Mustang', status: 'Pending' },
    { showroomID: 'Kukatpally Auto Plaza', task: 'Brake inspection for Mercedes C-Class', status: 'Pending' },
    { showroomID: 'Secunderabad BMW Center', task: 'Engine check for BMW X3', status: 'Pending' },
    { showroomID: 'Gachibowli Mercedes Hub', task: 'Transmission service for Mercedes GLC', status: 'Pending' },
  ];

  for (const service of services) {
    await Service.updateOne({ showroomID: service.showroomID, task: service.task }, { $set: service }, { upsert: true });
  }

  const reviews = [
    { userEmail: 'customer@hyd.com', brand: 'Toyota', model: 'Camry', rating: 5, comment: 'Excellent hybrid performance!' },
    { userEmail: 'customer@hyd.com', brand: 'Toyota', model: 'Fortuner', rating: 4, comment: 'Strong SUV, great ride.' },
    { userEmail: 'customer@hyd.com', brand: 'Honda', model: 'Civic', rating: 4, comment: 'Great value for money.' },
    { userEmail: 'customer@hyd.com', brand: 'Honda', model: 'City', rating: 5, comment: 'Smooth and premium feel.' },
    { userEmail: 'customer@hyd.com', brand: 'Hyundai', model: 'Creta', rating: 5, comment: 'Popular compact SUV with comfort.' },
    { userEmail: 'customer@hyd.com', brand: 'Hyundai', model: 'Verna', rating: 4, comment: 'Stylish sedan and excellent mileage.' },
    { userEmail: 'customer@hyd.com', brand: 'Tata', model: 'Nexon', rating: 4, comment: 'Good budget SUV for city driving.' },
    { userEmail: 'customer@hyd.com', brand: 'Tata', model: 'Harrier', rating: 5, comment: 'Powerful and comfortable ride.' },
    { userEmail: 'customer@hyd.com', brand: 'Mahindra', model: 'Thar', rating: 5, comment: 'Off-road beast with charm.' },
    { userEmail: 'customer@hyd.com', brand: 'Mahindra', model: 'XUV700', rating: 4, comment: 'Feature-filled and smooth.' },
    { userEmail: 'customer@hyd.com', brand: 'MG', model: 'Alcazar', rating: 4, comment: 'Spacious and premium experience.' },
    { userEmail: 'customer@hyd.com', brand: 'Ford', model: 'Mustang', rating: 5, comment: 'Pure power and style.' },
    { userEmail: 'customer@hyd.com', brand: 'BMW', model: '3 Series', rating: 5, comment: 'Luxury driving experience.' },
    { userEmail: 'customer@hyd.com', brand: 'Mercedes-Benz', model: 'C-Class', rating: 4, comment: 'Comfortable and elegant.' },
  ];

  for (const review of reviews) {
    await Review.updateOne({ userEmail: review.userEmail, brand: review.brand, model: review.model }, { $set: review }, { upsert: true });
  }

  const users = [
    { name: 'Toyota Admin', email: 'toyota@hyd.com', password: 'toyota123', role: 'brand', brand: 'Toyota', location: 'Hyderabad' },
    { name: 'Honda Admin', email: 'honda@hyd.com', password: 'honda123', role: 'brand', brand: 'Honda', location: 'Hyderabad' },
    { name: 'Hyundai Admin', email: 'hyundai@hyd.com', password: 'hyundai123', role: 'brand', brand: 'Hyundai', location: 'Hyderabad' },
    { name: 'Tata Admin', email: 'tata@hyd.com', password: 'tata123', role: 'brand', brand: 'Tata', location: 'Hyderabad' },
    { name: 'Mahindra Admin', email: 'mahindra@hyd.com', password: 'mahindra123', role: 'brand', brand: 'Mahindra', location: 'Hyderabad' },
    { name: 'MG Admin', email: 'mg@hyd.com', password: 'mg123', role: 'brand', brand: 'MG', location: 'Hyderabad' },
    { name: 'Brand Admin', email: 'brand@hyd.com', password: 'brand123', role: 'brand', brand: 'General', location: 'Hyderabad' },
    { name: 'Customer User', email: 'customer@hyd.com', password: 'customer123', role: 'customer', location: 'Hyderabad' },
  ];

  for (const user of users) {
    await User.updateOne({ email: user.email }, { $set: user }, { upsert: true });
  }

  const sampleUsers = [
    { name: 'Toyota Brand Manager', email: 'toyota@hyd.com', password: 'toyota123', phone: '9000000000', role: 'brand', brand: 'Toyota' },
    { name: 'Honda Brand Manager', email: 'honda@hyd.com', password: 'honda123', phone: '9000000001', role: 'brand', brand: 'Honda' },
    { name: 'Hyundai Brand Manager', email: 'hyundai@hyd.com', password: 'hyundai123', phone: '9000000002', role: 'brand', brand: 'Hyundai' },
    { name: 'Tata Brand Manager', email: 'tata@hyd.com', password: 'tata123', phone: '9000000003', role: 'brand', brand: 'Tata' },
    { name: 'Mahindra Brand Manager', email: 'mahindra@hyd.com', password: 'mahindra123', phone: '9000000004', role: 'brand', brand: 'Mahindra' },
    { name: 'MG Brand Manager', email: 'mg@hyd.com', password: 'mg123', phone: '9000000005', role: 'brand', brand: 'MG' },
    { name: 'Customer User', email: 'customer@hyd.com', password: 'customer123', phone: '9000000007', role: 'customer', location: 'Hyderabad' },
  ];

  for (const sample of sampleUsers) {
    await User.updateOne({ email: sample.email }, { $setOnInsert: sample }, { upsert: true });
  }
}

app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password, phone, role, brand, showroomID, location } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, Email, Password, and Role are required.' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already exists.' });
    const user = await User.create({ name, email, password, phone, role, brand, showroomID, location, cart: [] });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Signup failed.' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  const user = await User.findOne({ email: { $regex: `^${email.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }, password }).lean();
  if (!user) return res.status(401).json({ error: 'Invalid credentials.' });
  res.json(user);
});

app.get('/api/user', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  const user = await User.findOne({ email }).lean();
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json(user);
});

app.put('/api/user/update', async (req, res) => {
  const { email, name, phone, password } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  await User.updateOne({ email }, { $set: { name, phone, password } });
  res.json({ message: 'Profile updated successfully.' });
});

app.get('/api/customer/cars', async (req, res) => {
  const { brand, engine, priceMin, priceMax, ratingMin, q } = req.query;
  const filter = {};
  if (brand) filter.brand = { $regex: brand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (engine) filter.engine = { $regex: engine.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (priceMin) filter.price = { ...filter.price, $gte: Number(priceMin) };
  if (priceMax) filter.price = { ...filter.price, $lte: Number(priceMax) };
  if (ratingMin) filter.rating = { $gte: Number(ratingMin) };
  if (q) {
    const query = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { brand: { $regex: query, $options: 'i' } },
      { model: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
    ];
  }
  const cars = await Vehicle.find(filter).lean();
  res.json(cars);
});

app.get('/api/customer/showrooms', async (req, res) => {
  const showrooms = await Showroom.find().lean();
  res.json(showrooms);
});

app.get('/api/customer/cart', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email required.' });
  const user = await User.findOne({ email }).populate('cart').lean();
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json(user.cart || []);
});

app.post('/api/customer/cart', async (req, res) => {
  const { email, vehicleId } = req.body;
  if (!email || !vehicleId) return res.status(400).json({ error: 'Email and vehicleId required.' });
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const exists = user.cart.find((item) => item.toString() === vehicleId);
  if (!exists) {
    user.cart.push(vehicleId);
    await user.save();
  }
  res.json({ message: 'Added to cart.' });
});

app.delete('/api/customer/cart', async (req, res) => {
  const { email, vehicleId } = req.body;
  if (!email || !vehicleId) return res.status(400).json({ error: 'Email and vehicleId required.' });
  await User.updateOne({ email }, { $pull: { cart: vehicleId } });
  res.json({ message: 'Removed from cart.' });
});

app.post('/api/customer/testdrive', async (req, res) => {
  const { email, model, showroomID, brand } = req.body;
  if (!email || !model || !showroomID || !brand) return res.status(400).json({ error: 'Email, model, showroomID, and brand are required.' });
  const existing = await Booking.findOne({ customerEmail: email, model, showroomID });
  if (existing) return res.status(409).json({ error: 'You already requested test drive for this model at the selected showroom.' });
  await Booking.create({ customerEmail: email, model, showroomID, brand, status: 'Pending' });
  res.json({ message: 'Test drive request submitted.' });
});

app.post('/api/customer/review', async (req, res) => {
  const { email, brand, model, rating, comment } = req.body;
  if (!email || !brand || !model || !rating) return res.status(400).json({ error: 'Email, brand, model, and rating are required.' });
  const booking = await Booking.findOne({ customerEmail: email, brand, model, status: 'Accepted' });
  if (!booking) return res.status(403).json({ error: 'You can review after an accepted test drive request.' });
  await Review.create({ userEmail: email, brand, model, rating, comment });
  booking.reviewed = true;
  await booking.save();
  res.json({ message: 'Review submitted.' });
});

app.get('/api/brand/summary', async (req, res) => {
  const { brand } = req.query;
  if (!brand) return res.status(400).json({ error: 'Brand is required.' });
  const vehicles = await Vehicle.find({ brand }).lean();
  const reviews = await Review.find({ brand }).lean();
  const operations = await Operation.find({ brand, type: 'sale' }).lean();
  const totalProfit = operations.reduce((sum, op) => sum + (op.profitLoss || 0), 0);
  const profitByModel = operations.reduce((acc, op) => {
    if (!acc[op.model]) acc[op.model] = 0;
    acc[op.model] += op.profitLoss || 0;
    return acc;
  }, {});
  res.json({ vehicles, reviews, totalProfit, profitByModel, productionCount: vehicles.length });
});

app.get('/api/brand/models', async (req, res) => {
  const { brand } = req.query;
  const models = await Vehicle.find({ brand }).lean();
  res.json(models);
});

app.post('/api/brand/models', async (req, res) => {
  const { brand, model, price, engine, rating, fuel, type, image, description, stock } = req.body;
  const created = await Vehicle.create({ brand, model, price, engine, rating, fuel, type, image, description, stock });
  res.json(created);
});

app.put('/api/brand/models', async (req, res) => {
  const { id, price, engine, rating, fuel, type, image, description, stock } = req.body;
  if (!id) return res.status(400).json({ error: 'Model id required.' });
  await Vehicle.updateOne({ _id: id }, { $set: { price, engine, rating, fuel, type, image, description, stock } });
  res.json({ message: 'Model updated.' });
});

app.get('/api/brand/reviews', async (req, res) => {
  const { brand } = req.query;
  const reviews = await Review.find({ brand }).lean();
  res.json(reviews);
});

app.get('/api/brand/showrooms', async (req, res) => {
  const { brand } = req.query;
  if (!brand) return res.status(400).json({ error: 'Brand is required.' });
  const operations = await Operation.find({ brand, type: 'sale' }).lean();
  const showroomNames = [...new Set(operations.map((op) => op.showroomID).filter(Boolean))];
  const showrooms = await Showroom.find({ name: { $in: showroomNames } }).lean();
  res.json(showrooms);
});

app.get('/api/brand/showroom-sales/:showroomName', async (req, res) => {
  const { showroomName } = req.params;
  const { brand } = req.query;
  if (!brand) return res.status(400).json({ error: 'Brand is required.' });
  const operations = await Operation.find({ showroomID: showroomName, brand, type: 'sale' }).lean();
  const totalSales = operations.reduce((sum, op) => sum + op.amount, 0);
  const totalProfit = operations.reduce((sum, op) => sum + (op.profitLoss || 0), 0);
  const salesByModel = operations.reduce((acc, op) => {
    if (!acc[op.model]) acc[op.model] = { count: 0, amount: 0, profit: 0 };
    acc[op.model].count += 1;
    acc[op.model].amount += op.amount;
    acc[op.model].profit += op.profitLoss || 0;
    return acc;
  }, {});
  res.json({ totalSales, totalProfit, salesByModel, operations });
});

app.get('/api/dealer/panel', async (req, res) => {
  const { showroomID } = req.query;
  const stock = await Stock.find({ showroomID }).lean();
  const requests = await Booking.find({ showroomID, status: 'Pending' }).lean();
  const services = await Service.find({ showroomID }).lean();
  const sales = await Operation.find({ showroomID, type: 'sale' }).lean();
  const profit = sales.reduce((sum, op) => sum + (op.profitLoss || 0), 0);
  res.json({ stock, requests, services, sales, profit });
});

app.post('/api/dealer/stock', async (req, res) => {
  const { showroomID, brand, model, quantity, purchasePrice, salePrice } = req.body;
  if (!showroomID || !brand || !model || !quantity) return res.status(400).json({ error: 'ShowroomID, brand, model, and quantity are required.' });
  const existing = await Stock.findOne({ showroomID, brand, model });
  if (existing) {
    existing.quantity += Number(quantity);
    existing.purchasePrice = purchasePrice || existing.purchasePrice;
    existing.salePrice = salePrice || existing.salePrice;
    await existing.save();
    return res.json({ message: 'Stock updated.' });
  }
  await Stock.create({ showroomID, brand, model, quantity, purchasePrice, salePrice });
  res.json({ message: 'Stock added.' });
});

app.put('/api/dealer/request', async (req, res) => {
  const { bookingId, status } = req.body;
  if (!bookingId || !['Accepted', 'Rejected'].includes(status)) return res.status(400).json({ error: 'Booking ID and valid status are required.' });
  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  booking.status = status;
  await booking.save();
  if (status === 'Accepted') {
    await Operation.create({ type: 'testdrive', showroomID: booking.showroomID, brand: booking.brand, model: booking.model, amount: 0, profitLoss: 0 });
  }
  res.json({ message: `Request ${status.toLowerCase()}.` });
});

app.get('/api/dealer/graph', async (req, res) => {
  const { showroomID } = req.query;
  const sales = await Operation.find({ showroomID, type: 'sale' }).lean();
  res.json(sales);
});

app.listen(3000, () => {
  console.log('🚀 Hyderabad Auto ERP running at http://localhost:3000');
});
