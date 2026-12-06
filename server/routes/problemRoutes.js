import express from 'express';
import LeetCodeProblem from '../models/LeetCodeProblem.js';
import Topic from '../models/Topic.js';

const router = express.Router();

/**
 * @route   GET /api/problems
 * @desc    Fetch LeetCode problems with optional topic (id or slug), difficulty, or search filter
 */
router.get('/', async (req, res, next) => {
  try {
    const { topic, difficulty, search } = req.query;
    const filter = {};

    if (topic && topic !== 'all') {
      const matchedTopic = await Topic.findOne({ slug: topic }).lean();
      if (matchedTopic) {
        filter.topicId = matchedTopic._id;
      } else {
        filter.topicId = topic;
      }
    }

    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { patternTag: regex }];
    }

    const problems = await LeetCodeProblem.find(filter)
      .populate('topicId', 'name slug orderIndex')
      .lean();

    const difficultyOrder = { Basic: 0, Easy: 1, Medium: 2, Hard: 3 };
    problems.sort((a, b) => {
      const topicDiff = (a.topicId?.orderIndex ?? 99) - (b.topicId?.orderIndex ?? 99);
      if (topicDiff !== 0) return topicDiff;
      return (difficultyOrder[a.difficulty] ?? 9) - (difficultyOrder[b.difficulty] ?? 9);
    });

    res.json(problems);
  } catch (error) {
    next(error);
  }
});

export default router;
