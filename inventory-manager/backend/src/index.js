const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(cors()); app.use(express.json());

// ── Auth Middleware ──
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true }, password: String }, { timestamps: true });
userSchema.pre('save', async function(next) { if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10); next(); });
userSchema.methods.matchPassword = function(p) { return bcrypt.compare(p, this.password); };
const User = mongoose.model('User', userSchema);

const productSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  sku:      { type: String, required: true, unique: true },
  category: { type: String, required: true },
  quantity: { type: Number, default: 0 },
  price:    { type: Number, required: true },
  supplier: { type: String },
  lowStockThreshold: { type: Number, default: 10 },
  owner:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
const Product = mongoose.model('Product', productSchema);

const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  try { req.user = await User.findById(jwt.verify(token, process.env.JWT_SECRET).id).select('-password'); next(); }
  catch { res.status(401).json({ message: 'Invalid token' }); }
};

const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ── Routes ──
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email exists' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: genToken(user._id), user: { id: user._id, name: user.name } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ token: genToken(user._id), user: { id: user._id, name: user.name } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/products', protect, async (req, res) => {
  const { category, lowStock, search } = req.query;
  const filter = { owner: req.user._id };
  if (category) filter.category = category;
  if (search) filter.name = new RegExp(search, 'i');
  let products = await Product.find(filter).sort('-createdAt');
  if (lowStock === 'true') products = products.filter(p => p.quantity <= p.lowStockThreshold);
  res.json(products);
});

app.post('/api/products', protect, async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, owner: req.user._id });
    res.status(201).json(product);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/products/:id', protect, async (req, res) => {
  const product = await Product.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, req.body, { new: true });
  if (!product) return res.status(404).json({ message: 'Not found' });
  res.json(product);
});

app.patch('/api/products/:id/stock', protect, async (req, res) => {
  const { adjustment } = req.body; // positive = restock, negative = sold
  const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
  if (!product) return res.status(404).json({ message: 'Not found' });
  product.quantity = Math.max(0, product.quantity + adjustment);
  await product.save();
  res.json(product);
});

app.delete('/api/products/:id', protect, async (req, res) => {
  await Product.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  res.json({ message: 'Deleted' });
});

app.get('/api/products/stats/summary', protect, async (req, res) => {
  const products = await Product.find({ owner: req.user._id });
  const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const lowStock = products.filter(p => p.quantity <= p.lowStockThreshold).length;
  const categories = [...new Set(products.map(p => p.category))];
  res.json({ total: products.length, totalValue: totalValue.toFixed(2), lowStock, categories: categories.length });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Inventory API running')));
