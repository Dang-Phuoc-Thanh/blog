import mongoose from 'mongoose';

// Tổng lượt xem toàn blog theo ngày → dùng cho biểu đồ Dashboard.
// Mỗi ngày 1 document: { date: '2026-12-17', views: 1234 }
const dailyStatSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true }, // YYYY-MM-DD
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model('DailyStat', dailyStatSchema);
