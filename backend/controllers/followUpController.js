import FollowUp, { FOLLOWUP_STATUSES } from '../models/FollowUp.js';
import Lead from '../models/Lead.js';
import { isValidDateValue, isValidObjectId } from '../middleware/validateMiddleware.js';

export async function getFollowUps(req, res, next) {
  try {
    const { status = '', leadId = '' } = req.query;
    const query = {};

    if (status && FOLLOWUP_STATUSES.includes(status.toUpperCase())) {
      query.status = status.toUpperCase();
    }

    if (leadId) {
      if (!isValidObjectId(leadId)) {
        return res.status(400).json({ message: 'Invalid leadId format.' });
      }
      query.lead = leadId;
    }

    const followUps = await FollowUp.find(query)
      .populate('lead', 'fullName email phone status source')
      .sort({ status: 1, followUpDate: 1 })
      .lean();

    res.status(200).json({ followUps });
  } catch (error) {
    next(error);
  }
}

export async function createFollowUp(req, res, next) {
  try {
    const { leadId, followUpDate, notes = '' } = req.body;

    if (!leadId || !isValidObjectId(leadId)) {
      return res.status(400).json({ message: 'A valid leadId is required.' });
    }
    if (!followUpDate || !isValidDateValue(followUpDate)) {
      return res.status(400).json({ message: 'A valid follow-up date is required.' });
    }

    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const parsedDate = new Date(followUpDate);
    const followUp = await FollowUp.create({
      lead: lead._id,
      followUpDate: parsedDate,
      notes: notes.trim(),
      status: 'PENDING',
    });

    lead.followUpDate = parsedDate;
    await lead.save();

    const populated = await FollowUp.findById(followUp._id)
      .populate('lead', 'fullName email phone status source')
      .lean();

    res.status(201).json({
      message: 'Follow-up scheduled successfully.',
      followUp: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateFollowUp(req, res, next) {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) {
      return res.status(404).json({ message: 'Follow-up not found.' });
    }

    const { followUpDate, notes, status } = req.body;

    if (followUpDate !== undefined) {
      if (!isValidDateValue(followUpDate)) {
        return res.status(400).json({ message: 'Invalid follow-up date.' });
      }
      followUp.followUpDate = new Date(followUpDate);
    }

    if (notes !== undefined) {
      followUp.notes = notes.trim();
    }

    if (status !== undefined) {
      if (!FOLLOWUP_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Status must be PENDING or COMPLETED.' });
      }
      followUp.status = status;
      followUp.completedAt = status === 'COMPLETED' ? new Date() : null;
    }

    await followUp.save();

    const populated = await FollowUp.findById(followUp._id)
      .populate('lead', 'fullName email phone status source')
      .lean();

    res.status(200).json({
      message: 'Follow-up updated successfully.',
      followUp: populated,
    });
  } catch (error) {
    next(error);
  }
}
