import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true },
  description: String,
  points: Number,
  condition: String
});

export default mongoose.model('Achievement', achievementSchema);
