import express from 'express';
import Topic from '../models/Topic.js';

const router = express.Router();

/**
 * @route   GET /api/topics
 * @desc    Fetch all DSA topics sorted by orderIndex
 */
router.get('/', async (req, res, next) => {
  try {
    const topics = await Topic.find().sort({ orderIndex: 1 }).lean();
    res.json(topics);
  } catch (error) {
    next(error);
  }
});

export default router;
