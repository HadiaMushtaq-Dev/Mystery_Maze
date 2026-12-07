import User from '../models/User.js';
import Achievement from '../models/Achievement.js';

export async function leaderboard(req, res) {
  const users = await User.find({ role: 'player' }).select('username totalPoints completedCases').sort({ totalPoints: -1 }).limit(50);
  res.json(users.map((user, index) => ({ rank: index + 1, username: user.username, totalPoints: user.totalPoints, completedCases: user.completedCases.length })));
}

export async function achievements(req, res) {
  res.json(await Achievement.find().sort({ points: 1 }));
}
