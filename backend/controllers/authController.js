import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { signToken } from '../middleware/authMiddleware.js';
import {
  createUserRecord,
  findUserByEmail,
  findUserById,
  formatCartItem,
  formatWishlistItem,
  persistUserRecord,
  safeUser
} from '../utils/userStoreHelper.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function signup(req, res) {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');

    if (!name || !email || !email.includes('@') || password.length < 6) {
      return res.status(400).json({
        message: 'Name, valid email, and password (6+ characters) are required.'
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await createUserRecord({ name, email, password: hashedPassword });

    return res.status(201).json({
      message: 'Account created successfully!',
      user: safeUser(user),
      token: signToken(user)
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Could not create account.' });
  }
}

export async function login(req, res) {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email);
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return res.json({
      message: `Welcome back, ${user.name}!`,
      user: safeUser(user),
      token: signToken(user)
    });
  } catch {
    return res.status(500).json({ message: 'Login failed.' });
  }
}

export async function googleLogin(req, res) {
  try {
    if (!process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID === 'your_google_oauth_client_id') {
      return res.status(503).json({ message: 'Google OAuth is not configured on the server.' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: req.body.credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    if (!payload?.email_verified) {
      return res.status(401).json({ message: 'Google email is not verified.' });
    }

    let user = await findUserByEmail(payload.email);
    if (!user) {
      user = await createUserRecord({
        name: payload.name || 'JewelZip Customer',
        email: payload.email,
        googleId: payload.sub
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      await persistUserRecord(user);
    }

    return res.json({
      message: `Welcome back, ${user.name}!`,
      user: safeUser(user),
      token: signToken(user)
    });
  } catch {
    return res.status(401).json({ message: 'Google authentication failed.' });
  }
}

export async function getMe(req, res) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({
      user: safeUser(user),
      cart: (user.cart || []).map(formatCartItem),
      wishlist: (user.wishlist || []).map(formatWishlistItem)
    });
  } catch {
    return res.status(500).json({ message: 'Failed to load profile.' });
  }
}

export async function updateProfile(req, res) {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ message: 'Name is required.' });
    }

    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.name = name;
    await persistUserRecord(user);

    return res.json({
      message: 'Profile updated successfully.',
      user: safeUser(user)
    });
  } catch {
    return res.status(500).json({ message: 'Could not update profile.' });
  }
}
