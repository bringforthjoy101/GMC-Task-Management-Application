const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { signupSchema, loginSchema } = require('../validators/schemas');

function cookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function signup(req, res, next) {
  try {
    const { name, email, password } = signupSchema.parse(req.body);
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const user = new User({ name, email });
    await user.setPassword(password);
    await user.save();
    res.cookie('token', signToken(user), cookieOptions());
    res.status(201).json({ user: user.toPublic() });
  } catch (e) {
    next(e);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    res.cookie('token', signToken(user), cookieOptions());
    res.json({ user: user.toPublic() });
  } catch (e) {
    next(e);
  }
}

async function logout(_req, res) {
  res.clearCookie('token', { ...cookieOptions(), maxAge: 0 });
  res.json({ ok: true });
}

async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Not authenticated' });
    res.json({ user: user.toPublic() });
  } catch (e) {
    next(e);
  }
}

module.exports = { signup, login, logout, me };
