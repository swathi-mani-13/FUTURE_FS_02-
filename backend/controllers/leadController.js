import Lead, { LEAD_SOURCES, LEAD_STATUSES } from '../models/Lead.js';
import Note from '../models/Note.js';
import FollowUp from '../models/FollowUp.js';
import { isValidDateValue, isValidEmail } from '../middleware/validateMiddleware.js';

export async function getLeads(req, res, next) {
  try {
    const {
      search = '',
      status = '',
      source = '',
      sort = 'newest',
      page = '1',
      limit = '10',
    } = req.query;

    const query = {};

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ fullName: regex }, { email: regex }];
    }

    if (status && LEAD_STATUSES.includes(status.toUpperCase())) {
      query.status = status.toUpperCase();
    }

    if (source && LEAD_SOURCES.includes(source)) {
      query.source = source;
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [leads, total] = await Promise.all([
      Lead.find(query).sort(sortOption).skip(skip).limit(limitNum).lean(),
      Lead.countDocuments(query),
    ]);

    res.status(200).json({
      leads,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getLeadById(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id).lean();
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const [notes, followUps] = await Promise.all([
      Note.find({ lead: lead._id })
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .lean(),
      FollowUp.find({ lead: lead._id }).sort({ followUpDate: 1 }).lean(),
    ]);

    res.status(200).json({
      lead,
      notes,
      followUps,
    });
  } catch (error) {
    next(error);
  }
}

export async function createLead(req, res, next) {
  try {
    const {
      fullName,
      email,
      phone = '',
      source = 'Website Contact Form',
      status = 'NEW',
      message = '',
      notes = '',
      followUpDate = null,
    } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ message: 'Full name is required.' });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ message: 'A valid email address is required.' });
    }
    if (source && !LEAD_SOURCES.includes(source)) {
      return res.status(400).json({ message: 'Invalid lead source.' });
    }
    if (status && !LEAD_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid lead status.' });
    }
    if (followUpDate && !isValidDateValue(followUpDate)) {
      return res.status(400).json({ message: 'Invalid follow-up date.' });
    }

    const parsedFollowUpDate = followUpDate ? new Date(followUpDate) : null;

    const lead = await Lead.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      source,
      status,
      message: message.trim(),
      followUpDate: parsedFollowUpDate,
    });

    if (notes && notes.trim()) {
      await Note.create({
        lead: lead._id,
        content: notes.trim(),
        createdBy: req.admin._id,
      });
    }

    if (parsedFollowUpDate) {
      await FollowUp.create({
        lead: lead._id,
        followUpDate: parsedFollowUpDate,
        notes: 'Initial follow-up scheduled',
        status: 'PENDING',
      });
    }

    res.status(201).json({
      message: 'Lead created successfully.',
      lead,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const { fullName, email, phone, source, status, message, followUpDate } = req.body;

    if (fullName !== undefined) {
      if (!fullName.trim()) {
        return res.status(400).json({ message: 'Full name cannot be empty.' });
      }
      lead.fullName = fullName.trim();
    }
    if (email !== undefined) {
      if (!isValidEmail(email)) {
        return res.status(400).json({ message: 'Please provide a valid email address.' });
      }
      lead.email = email.trim().toLowerCase();
    }
    if (phone !== undefined) lead.phone = phone.trim();
    if (source !== undefined) {
      if (!LEAD_SOURCES.includes(source)) {
        return res.status(400).json({ message: 'Invalid lead source.' });
      }
      lead.source = source;
    }
    if (status !== undefined) {
      if (!LEAD_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid lead status.' });
      }
      lead.status = status;
    }
    if (message !== undefined) lead.message = message.trim();
    if (followUpDate !== undefined) {
      if (followUpDate === null || followUpDate === '') {
        lead.followUpDate = null;
      } else if (!isValidDateValue(followUpDate)) {
        return res.status(400).json({ message: 'Invalid follow-up date.' });
      } else {
        lead.followUpDate = new Date(followUpDate);
      }
    }

    await lead.save();

    res.status(200).json({
      message: 'Lead updated successfully.',
      lead,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    await Promise.all([
      Note.deleteMany({ lead: lead._id }),
      FollowUp.deleteMany({ lead: lead._id }),
      Lead.deleteOne({ _id: lead._id }),
    ]);

    res.status(200).json({ message: 'Lead deleted successfully.' });
  } catch (error) {
    next(error);
  }
}
