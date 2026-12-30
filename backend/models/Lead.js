import mongoose from 'mongoose';

export const LEAD_SOURCES = [
  'Website Contact Form',
  'LinkedIn',
  'Referral',
  'Social Media',
  'Other',
];

export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'CONVERTED'];

const leadSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
      default: '',
    },
    source: {
      type: String,
      enum: {
        values: LEAD_SOURCES,
        message: 'Invalid lead source',
      },
      default: 'Website Contact Form',
    },
    status: {
      type: String,
      enum: {
        values: LEAD_STATUSES,
        message: 'Status must be NEW, CONTACTED, or CONVERTED',
      },
      default: 'NEW',
    },
    message: {
      type: String,
      trim: true,
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
      default: '',
    },
    followUpDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ source: 1 });
leadSchema.index({ fullName: 'text', email: 'text' });

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
