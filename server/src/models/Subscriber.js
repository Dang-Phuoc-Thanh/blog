import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true, // 1 email chỉ đăng ký 1 lần
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
    },
  },
  { timestamps: true },
);

export default mongoose.model('Subscriber', subscriberSchema);
