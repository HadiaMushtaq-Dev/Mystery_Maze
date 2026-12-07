import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function tokenFor(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  return {
    id: user._id, username: user.username, email: user.email, role: user.role,
    totalPoints: user.totalPoints, completedCases: user.completedCases,
    achievements: user.achievements, cluesDiscovered: user.cluesDiscovered
  };
}

export async function register(req, res) {
  const { username, email, password, confirmPassword } = req.body;
  if (!username || !email || !password || password !== confirmPassword) {
    return res.status(400).json({ message: 'Enter all fields and make sure passwords match.' });
  }
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ message: 'That email is already registered.' });
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user) {
    return res.status(404).json({ message: 'User does not exist. Please create an account.' });
  }
  if (!(await bcrypt.compare(password || '', user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  res.json({ token: tokenFor(user), user: publicUser(user) });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
