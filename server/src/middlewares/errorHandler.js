export const notFound = (req, res, next) => {
  res.status(404).json({ message: `Không tìm thấy đường dẫn: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  // Loi validation cua Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join('. ') });
  }

  // Loi trung email (duplicate key)
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Email đã được sử dụng' });
  }

  // Loi ObjectId sai dinh dang
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'ID không hợp lệ' });
  }

  res.status(err.statusCode || 500).json({ message: err.message || 'Lỗi máy chủ' });
};
