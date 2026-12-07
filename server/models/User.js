import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, minlength: 2, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['player', 'admin'], default: 'player' },
  totalPoints: { type: Number, default: 0 },
  completedCases: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Case' }],
  achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Achievement' }],
  cluesDiscovered: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
