import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true },
  collectedClues: [String],
  examinedObjects: [String],
  questionedSuspects: [String],
  evidenceConnections: [String],
  finalTheory: {
    responsible: String,
    motive: String,
    happened: String,
    evidenceNames: [String]
  },
  theoryAttempts: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  score: { type: Number, default: 0 },
  hintsUsed: { type: Number, default: 0 },
  timeSpent: { type: Number, default: 0 }
}, { timestamps: true });

progressSchema.index({ userId: 1, caseId: 1 }, { unique: true });
export default mongoose.model('PlayerProgress', progressSchema);
