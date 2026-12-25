import mongoose from 'mongoose';

const distortionEntrySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    reason: {
      type: String,
      default: '',
      maxlength: 600,
    },
    userSelected: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const questionEntrySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    category: {
      type: String,
      default: 'Reflection',
      trim: true,
      maxlength: 80,
    },
  },
  { _id: false }
);

const responseEntrySchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
  },
  { _id: false }
);

const thoughtRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalThought: {
      type: String,
      required: [true, 'Please enter the thought you want to reflect on.'],
      trim: true,
      maxlength: [1500, 'Thought description cannot exceed 1500 characters.'],
    },
    situation: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1500, 'Situation description cannot exceed 1500 characters.'],
    },
    thoughtDate: {
      type: Date,
      default: Date.now,
    },
    emotions: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 12,
        message: 'You can select up to 12 emotions.',
      },
    },
    otherEmotion: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    initialIntensity: {
      type: Number,
      required: [true, 'Initial emotional intensity rating is required.'],
      min: [1, 'Intensity must be between 1 and 10.'],
      max: [10, 'Intensity must be between 1 and 10.'],
    },
    cognitiveDistortions: {
      type: [distortionEntrySchema],
      default: [],
    },
    noneSelected: {
      type: Boolean,
      default: false,
    },
    cbtQuestions: {
      type: [questionEntrySchema],
      default: [],
    },
    userResponses: {
      type: [responseEntrySchema],
      default: [],
    },
    balancedThought: {
      type: String,
      required: [true, 'A balanced alternative thought is required to save this session.'],
      trim: true,
      maxlength: [1500, 'Balanced thought cannot exceed 1500 characters.'],
    },
    finalIntensity: {
      type: Number,
      required: [true, 'Final emotional intensity rating is required.'],
      min: [1, 'Intensity must be between 1 and 10.'],
      max: [10, 'Intensity must be between 1 and 10.'],
    },
    safetyFlag: {
      type: String,
      enum: ['none', 'elevated_distress', 'crisis'],
      default: 'none',
    },
    aiAssisted: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'completed'],
      default: 'completed',
    },
  },
  {
    timestamps: true,
  }
);

thoughtRecordSchema.index({ createdAt: -1 });
thoughtRecordSchema.index({ userId: 1, createdAt: -1 });
thoughtRecordSchema.index({ userId: 1, 'cognitiveDistortions.id': 1 });
thoughtRecordSchema.index({ userId: 1, emotions: 1 });

const ThoughtRecord = mongoose.model('ThoughtRecord', thoughtRecordSchema);

export default ThoughtRecord;
