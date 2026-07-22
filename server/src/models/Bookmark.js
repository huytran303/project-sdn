import mongoose from 'mongoose';

// Danh dau (bookmark) cau hoi de on lai - quan he nhieu-nhieu giua User va Question
const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
  },
  { timestamps: true }
);

// Moi user chi luu 1 cau hoi 1 lan (khong trung)
bookmarkSchema.index({ user: 1, question: 1 }, { unique: true });

export default mongoose.model('Bookmark', bookmarkSchema);
