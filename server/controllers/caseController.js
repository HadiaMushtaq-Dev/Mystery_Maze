import Case from '../models/Case.js';

export async function listCases(req, res) {
  res.json(await Case.find().sort({ levelNumber: 1 }));
}

export async function getCase(req, res) {
  const item = await Case.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Case not found.' });
  res.json(item);
}

export async function createCase(req, res) {
  res.status(201).json(await Case.create(req.body));
}

export async function updateCase(req, res) {
  const item = await Case.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: 'Case not found.' });
  res.json(item);
}

export async function deleteCase(req, res) {
  const item = await Case.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Case not found.' });
  res.status(204).end();
}
