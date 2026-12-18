// Sao lưu toàn bộ database + ảnh upload vào thư mục server/backup/
// Chạy: npm run backup   → mang thư mục backup/ sang máy khác rồi chạy npm run restore
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';

const { EJSON } = mongoose.mongo.BSON; // EJSON giữ đúng kiểu ObjectId, Date khi ghi ra JSON
const OUT = path.resolve('backup');

await connectDB();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'db'), { recursive: true });

const collections = await mongoose.connection.db.listCollections().toArray();
for (const { name } of collections) {
  const docs = await mongoose.connection.db.collection(name).find().toArray();
  fs.writeFileSync(path.join(OUT, 'db', `${name}.json`), EJSON.stringify(docs, null, 2, { relaxed: false }));
  console.log(`📦 ${name}: ${docs.length} bản ghi`);
}

if (fs.existsSync('uploads')) {
  fs.cpSync('uploads', path.join(OUT, 'uploads'), { recursive: true });
  const files = fs.readdirSync('uploads').filter((f) => f !== '.gitkeep').length;
  console.log(`🖼️  uploads: ${files} ảnh`);
}

console.log(`✅ Đã sao lưu vào ${OUT}`);
await mongoose.disconnect();
