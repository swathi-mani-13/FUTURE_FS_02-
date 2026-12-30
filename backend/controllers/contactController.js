import Lead from '../models/Lead.js';
import { isValidEmail } from '../middleware/validateMiddleware.js';

export async function submitContactForm(req, res, next) {
  try {
    const { fullName, email, phone = '', message = '' } = req.body;

    if (!fullName || fullName.trim().length < 2) {
      return res.status(400).json({ message: 'Please provide your full name (at least 2 characters).' });
    }

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (!message || message.trim().length < 5) {
      return res.status(400).json({ message: 'Please enter a brief message (at least 5 characters).' });
    }

    const lead = await Lead.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      message: message.trim(),
      status: 'NEW',
      source: 'Website Contact Form',
    });

    res.status(201).json({
      message: 'Thank you for reaching out. Your inquiry has been received.',
      lead: {
        id: lead._id,
        fullName: lead.fullName,
        email: lead.email,
        status: lead.status,
        source: lead.source,
        createdAt: lead.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}
