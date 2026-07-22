import mongoose from 'mongoose';
import { CATEGORY_KEYS } from '../utils/constants.js';

const questionSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Vui lòng nhập nội dung câu hỏi'],
      trim: true,
    },
    options: {
      type: [{ type: String, trim: true }],
      required: true,
      validate: {
        validator: (arr) => arr.length >= 2 && arr.length <= 4,
        message: 'Câu hỏi phải có từ 2 đến 4 đáp án',
      },
    },
    correctIndex: {
      type: Number,
      required: [true, 'Vui lòng chọn đáp án đúng'],
      min: 0,
      max: 3,
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: CATEGORY_KEYS,
      required: [true, 'Vui lòng chọn chủ đề'],
      index: true,
    },
    isCritical: {
      type: Boolean, // cau diem liet: sai 1 cau nay = truot
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Question', questionSchema);
