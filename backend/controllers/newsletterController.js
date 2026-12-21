import Newsletter from '../models/Newsletter.js';
import { isDbConnected } from '../config/db.js';
import { memoryStore } from '../utils/memoryStore.js';

export async function subscribeNewsletter(req, res) {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    if (isDbConnected()) {
      const exists = await Newsletter.findOne({ email });
      if (exists) {
        return res.json({ success: true, message: 'You are already subscribed to JewelZip updates!' });
      }
      await Newsletter.create({ email });
    } else {
      if (memoryStore.subscribers.has(email)) {
        return res.json({ success: true, message: 'You are already subscribed to JewelZip updates!' });
      }
      memoryStore.subscribers.add(email);
    }

    return res.status(201).json({
      success: true,
      message: 'Thank you for subscribing to JewelZip!'
    });
  } catch {
    return res.status(500).json({ message: 'Subscription failed. Please try again.' });
  }
}
