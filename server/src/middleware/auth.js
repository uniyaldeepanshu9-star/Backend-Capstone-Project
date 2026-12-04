import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Wraps async route handlers so any error reaches the central error handler (no server crashes)
export const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) return res.status(401).json({ message: 'Please log in first' });
  let decoded;
  try { decoded = jwt.verify(token, process.env.JWT_SECRET); }
  catch { return res.status(401).json({ message: 'Invalid or expired token' }); }
  const user = await User.findById(decoded.id).select('-passwordHash');
  if (!user) return res.status(401).json({ message: 'Account not found' });
  if (!user.isActive) return res.status(403).json({ message: 'Your account has been deactivated' });
  req.user = user;
  next();
});

export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You are not allowed to do this' });
