import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedIndex: {
      type: Number,
      default: null, // null = chua tra loi
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const examAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    answers: [answerSchema],
    status: {
      type: String,
      enum: ['in-progress', 'submitted'],
      default: 'in-progress',
    },
    score: { type: Number, default: 0 },
    total: { type: Number, required: true },
    passScore: { type: Number, required: true },
    passed: { type: Boolean, default: false },
    failedByCritical: { type: Boolean, default: false }, // truot do sai cau diem liet
    durationMinutes: { type: Number, required: true },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('ExamAttempt', examAttemptSchema);
