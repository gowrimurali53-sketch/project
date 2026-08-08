import express from 'express';
import User from '../models/User.js';
import Member from '../models/Member.js';
import { authenticate, signToken } from '../middleware/auth.js';

const router = express.Router();

function formatUser(user) {
  const memberObj = user.member && typeof user.member === 'object' ? user.member : null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    member: memberObj
      ? {
          _id: memberObj._id,
          name: memberObj.name,
          email: memberObj.email,
          phone: memberObj.phone,
          membershipDate: memberObj.membershipDate || memberObj.createdAt,
          active: memberObj.active,
        }
      : user.member || null,
    createdAt: user.createdAt,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    let member = await Member.findOne({ email: email.trim().toLowerCase() });
    if (!member) {
      member = await Member.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || undefined,
        active: true,
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'user',
      phone: phone?.trim() || undefined,
      member: member._id,
    });

    const token = signToken(user);
    const populatedUser = await User.findById(user._id).populate('member');

    res.status(201).json({
      token,
      user: formatUser(populatedUser || user),
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password').populate('member');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ message: `This account is not registered as ${role}` });
    }

    const token = signToken(user);

    res.json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('member');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(formatUser(user));
  } catch (error) {
    next(error);
  }
});

router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name.trim();
    if (phone !== undefined) {
      user.phone = phone.trim();
    }
    await user.save();

    if (user.member) {
      await Member.findByIdAndUpdate(user.member, {
        name: user.name,
        phone: user.phone,
      });
    }

    const updatedUser = await User.findById(user._id).populate('member');
    res.json(formatUser(updatedUser));
  } catch (error) {
    next(error);
  }
});

router.put('/change-password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
