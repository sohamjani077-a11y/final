const User = require('../models/User');
const { signToken } = require('../middleware/auth');

function publicProfile(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organization,
    phone: user.phone
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role = 'visitor', organization, phone } = req.body;
    const userCount = await User.countDocuments();
    const allowedRoles = ['admin', 'security', 'employee', 'visitor'];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    if (userCount > 0 && (!req.user || req.user.role !== 'admin')) {
      return res.status(403).json({ message: 'Only admins can create users after setup' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      organization: organization || req.user?.organization || 'Default Organization',
      phone
    });

    const token = signToken(user);
    res.status(201).json({ token, user: publicProfile(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const matches = await user.comparePassword(password);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);
    res.json({ token, user: publicProfile(user) });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  res.json({ user: publicProfile(req.user) });
}

module.exports = { register, login, me };
