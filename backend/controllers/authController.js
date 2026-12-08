const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const publicUser = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });

exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body || {}; // role is never read
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  const hash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({ name, email, password: hash, phone });
  res.status(201).json({ success: true, customer: publicUser(customer) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
  res.json({ success: true, token, customer: publicUser(customer) });
};
