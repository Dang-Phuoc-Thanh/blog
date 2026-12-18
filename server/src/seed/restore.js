// Khôi phục dữ liệu từ server/backup/ (tạo bởi npm run backup).
// ⚠️ XOÁ dữ liệu hiện có của các collection trong bản sao lưu rồi ghi đè.
// Chạy: npm run restore
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import * as models from '../models/index.js';

const { EJSON } = mongoose.mongo.BSON;
const SRC = path.resolve('backup');

if (!fs.existsSync(path.join(SRC, 'db'))) {
  console.error(`❌ Không thấy ${path.join(SRC, 'db')}. Hãy chép thư mục backup/ (tạo bởi npm run backup) vào server/ trước.`);
  process.exit(1);
}

await connectDB();
for (const file of fs.readdirSync(path.join(SRC, 'db')).filter((f) => f.endsWith('.json'))) {
  const name = path.basename(file, '.json');
  const docs = EJSON.parse(fs.readFileSync(path.join(SRC, 'db', file), 'utf8'), { relaxed: false });
  const collection = mongoose.connection.db.collection(name);
  await collection.deleteMany({});
  if (docs.length) await collection.insertMany(docs);
  console.log(`♻️  ${name}: ${docs.length} bản ghi`);
}

// Tạo lại index (unique, text search...) theo các model
await Promise.all(Object.values(models).map((M) => M.syncIndexes()));

if (fs.existsSync(path.join(SRC, 'uploads'))) {
  fs.cpSync(path.join(SRC, 'uploads'), 'uploads', { recursive: true });
  console.log('🖼️  Đã chép ảnh vào uploads/');
}

console.log('✅ Khôi phục xong');
await mongoose.disconnect();
