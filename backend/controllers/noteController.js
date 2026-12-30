import Lead from '../models/Lead.js';
import Note from '../models/Note.js';

export async function getNotesByLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id).lean();
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const notes = await Note.find({ lead: lead._id })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ notes });
  } catch (error) {
    next(error);
  }
}

export async function createNote(req, res, next) {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Note content is required.' });
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    const note = await Note.create({
      lead: lead._id,
      content: content.trim(),
      createdBy: req.admin._id,
    });

    const populated = await Note.findById(note._id)
      .populate('createdBy', 'name email')
      .lean();

    res.status(201).json({
      message: 'Note added successfully.',
      note: populated,
    });
  } catch (error) {
    next(error);
  }
}
