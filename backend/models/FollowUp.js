import mongoose from 'mongoose';

export const FOLLOWUP_STATUSES = ['PENDING', 'COMPLETED'];

const followUpSchema = new mongoose.Schema(
  {
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: [true, 'Lead reference is required'],
      index: true,
    },
    followUpDate: {
      type: Date,
      required: [true, 'Follow-up date is required'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Follow-up notes cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: FOLLOWUP_STATUSES,
        message: 'Follow-up status must be PENDING or COMPLETED',
      },
      default: 'PENDING',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

followUpSchema.index({ status: 1, followUpDate: 1 });

const FollowUp = mongoose.model('FollowUp', followUpSchema);
export default FollowUp;
