import ContactMessage from '../models/ContactMessage.js';
import { isDbConnected } from '../config/db.js';
import { generateId, memoryStore } from '../utils/memoryStore.js';

export async function submitContact(req, res) {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').toLowerCase().trim();
    const phone = String(req.body.phone || '').trim();
    const subject = String(req.body.subject || '').trim();
    const message = String(req.body.message || '').trim();

    if (!name || !email || !email.includes('@') || !phone || !subject || !message) {
      return res.status(400).json({ message: 'Please complete all contact form fields.' });
    }

    let record;
    if (isDbConnected()) {
      record = await ContactMessage.create({ name, email, phone, subject, message });
    } else {
      record = {
        _id: generateId(),
        name,
        email,
        phone,
        subject,
        message,
        status: 'new',
        createdAt: new Date().toISOString()
      };
      memoryStore.contacts.unshift(record);
    }

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received. Our team will contact you shortly.',
      contact: record
    });
  } catch {
    return res.status(500).json({ message: 'Unable to submit your message right now.' });
  }
}

export async function getContactMessages(_req, res) {
  try {
    const messages = isDbConnected()
      ? await ContactMessage.find().sort({ createdAt: -1 }).lean()
      : memoryStore.contacts;
    return res.json({ messages });
  } catch {
    return res.status(500).json({ message: 'Unable to fetch contact messages.' });
  }
}
