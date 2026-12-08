
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models.js';

const router = Router();

const issue = (user) =>
  jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const shape = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  skills: user.skills,
  targetRoles: user.targetRoles
});

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, password } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!name?.trim() || !email || !password || password.length < 8) {
      return res.status(400).json({
        message: 'Name, email and a password of at least 8 characters are required.'
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists. Please sign in.'
      });
    }

    const user = await User.create({
      name: name.trim(),
      email,
      passwordHash: await bcrypt.hash(password, 12)
    });

    return res.status(201).json({
      token: issue(user),
      user: shape(user)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists. Please sign in.'
      });
    }

    console.error('Registration error:', error);

    return res.status(500).json({
      message: 'Unable to create your account.'
    });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: 'Email or password is incorrect.'
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Email or password is incorrect.'
      });
    }

    return res.json({
      token: issue(user),
      user: shape(user)
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      message: 'Unable to sign in.'
    });
  }
});

export default router;