import mongoose from 'mongoose';

const clueSchema = new mongoose.Schema({
  key: String,
  name: String,
  description: String,
  location: String,
  icon: String
}, { _id: true });

const roomObjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  location: String,
  clueId: String,
  scene: String
}, { _id: true });

const suspectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: String,
  background: String,
  statement: String,
  memorableIdentity: String,
  contradictionClueIds: [String]
}, { _id: true });

const caseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  levelNumber: { type: Number, required: true, unique: true },
  difficulty: String,
  estimatedDuration: String,
  environment: String,
  storyIntroduction: String,
  openingScene: String,
  sceneDetails: [{
    name: String,
    description: String
  }],
  closingScene: String,
  nextMessage: String,
  roomObjects: [roomObjectSchema],
  clues: [clueSchema],
  suspects: [suspectSchema],
  evidenceConnections: [{
    clueIds: [String],
    explanation: String
  }],
  solution: {
    responsible: String,
    motive: String,
    happened: String,
    motiveOptions: [String],
    happenedOptions: [String],
    evidenceNames: [String],
    explanation: String
  },
  unlockRequirement: { type: Number, default: 0 },
  rewardPoints: Number,
  finalQuestion: String
}, { timestamps: true });

export default mongoose.model('Case', caseSchema);
