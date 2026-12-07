import Case from '../models/Case.js';
import PlayerProgress from '../models/PlayerProgress.js';
import User from '../models/User.js';
import Achievement from '../models/Achievement.js';

export async function listProgress(req, res) {
  res.json(await PlayerProgress.find({ userId: req.user._id }).populate('caseId', 'title levelNumber'));
}

export async function getProgress(req, res) {
  const item = await PlayerProgress.findOne({ userId: req.user._id, caseId: req.params.caseId });
  res.json(item || { userId: req.user._id, caseId: req.params.caseId, collectedClues: [], examinedObjects: [], questionedSuspects: [], evidenceConnections: [], score: 0, hintsUsed: 0, theoryAttempts: 0, completed: false });
}

export async function startProgress(req, res) {
  const item = await PlayerProgress.findOneAndUpdate(
    { userId: req.user._id, caseId: req.body.caseId },
    { $setOnInsert: { userId: req.user._id, caseId: req.body.caseId } },
    { new: true, upsert: true }
  );
  res.status(201).json(item);
}

export async function updateProgress(req, res) {
  const allowed = ['collectedClues', 'examinedObjects', 'questionedSuspects', 'evidenceConnections', 'finalTheory', 'theoryAttempts', 'score', 'hintsUsed', 'timeSpent'];
  const update = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const item = await PlayerProgress.findOneAndUpdate({ userId: req.user._id, caseId: req.params.caseId }, update, { new: true, upsert: true });
  const user = await User.findById(req.user._id);
  const unlock = async (title) => {
    const achievement = await Achievement.findOne({ title });
    if (achievement && !user.achievements.some((id) => String(id) === String(achievement._id))) {
      user.achievements.push(achievement._id);
      user.totalPoints += achievement.points;
    }
  };
  if (item.collectedClues.length >= 1) await unlock('First Clue');
  await user.save();
  res.json(item);
}

export async function completeProgress(req, res) {
  const item = await PlayerProgress.findOne({ userId: req.user._id, caseId: req.params.caseId });
  const target = await Case.findById(req.params.caseId);
  if (!item || !target) return res.status(404).json({ message: 'Progress or case not found.' });
  const submitted = req.body.finalTheory || {};
  const expected = target.solution || {};
  const collected = new Set(item.collectedClues || []);
  const requiredEvidenceKeys = expected.evidenceNames
    .map((name) => target.clues.find((clue) => clue.name === name)?.key)
    .filter(Boolean);
  const requiredEvidenceCollected = requiredEvidenceKeys.every((key) => collected.has(key));
  const expectedMotive = expected.motiveOptions?.[0] || expected.motive;
  const expectedHappened = expected.happenedOptions?.[0] || expected.happened;
  const correct = submitted.responsible === expected.responsible
    && submitted.motive === expectedMotive
    && submitted.happened === expectedHappened
    && requiredEvidenceCollected;
  if (!correct) {
    item.theoryAttempts += 1;
    await item.save();
    const collectedNames = target.clues.filter((clue) => collected.has(clue.key)).map((clue) => clue.name);
    return res.status(422).json({
      message: 'That theory is not fully supported by the evidence.',
      feedback: [
        submitted.responsible !== expected.responsible ? 'The responsible person does not match the strongest witness evidence.' : null,
        submitted.motive !== expectedMotive ? 'The motive is not supported by the documents you uncovered.' : null,
        submitted.happened !== expectedHappened ? 'The sequence of events is inconsistent with the scene evidence.' : null,
        !requiredEvidenceCollected ? 'Collect all of the required evidence before submitting the final report.' : null,
        collectedNames.length ? `Hint: Re-read ${collectedNames[0]} and compare it with the suspect statements.` : 'Hint: Examine the highlighted objects before filing your report.'
      ].filter(Boolean),
      attempts: item.theoryAttempts
    });
  }
  if (!item.completed) {
    item.completed = true;
    item.finalTheory = submitted;
    item.score = Math.max(item.score, target.rewardPoints - item.hintsUsed * 10);
    await item.save();
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { completedCases: target._id },
      $inc: { totalPoints: item.score, cluesDiscovered: item.collectedClues.length }
    });
    const count = await PlayerProgress.countDocuments({ userId: req.user._id, completed: true });
    if (count === 1) {
      const achievement = await Achievement.findOne({ title: 'Case Closed' });
      if (achievement) await User.findByIdAndUpdate(req.user._id, { $addToSet: { achievements: achievement._id }, $inc: { totalPoints: achievement.points } });
    }
    if (count === 5) {
      const achievement = await Achievement.findOne({ title: 'Master Investigator' });
      if (achievement) await User.findByIdAndUpdate(req.user._id, { $addToSet: { achievements: achievement._id }, $inc: { totalPoints: achievement.points } });
    }
    if (item.hintsUsed === 0) {
      const achievement = await Achievement.findOne({ title: 'Perfect Investigation' });
      if (achievement) await User.findByIdAndUpdate(req.user._id, { $addToSet: { achievements: achievement._id }, $inc: { totalPoints: achievement.points } });
    }
  }
  res.json({
    progress: await PlayerProgress.findById(item._id),
    explanation: target.solution.explanation,
    supportingEvidence: expected.evidenceNames.map((name) => target.clues.find((clue) => clue.name === name)).filter(Boolean).map((clue) => ({
      name: clue.name,
      description: clue.description,
      location: clue.location
    }))
  });
}
