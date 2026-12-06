import express from 'express';
import Algorithm from '../models/Algorithm.js';

const router = express.Router();

/**
 * @route   GET /api/algorithms
 * @desc    Fetch algorithms with optional category and search query filters
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, search, topicId } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (topicId) {
      filter.topicId = topicId;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { explanation: regex }, { category: regex }, { analogy: regex }];
    }

    const algorithms = await Algorithm.find(filter)
      .populate('topicId', 'name slug')
      .sort({ category: 1, title: 1 })
      .lean();

    res.json(algorithms);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/algorithms/:id
 * @desc    Fetch single algorithm details by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const algorithm = await Algorithm.findById(req.params.id).populate('topicId', 'name slug').lean();
    if (!algorithm) {
      return res.status(404).json({ message: 'Algorithm not found.' });
    }
    res.json(algorithm);
  } catch (error) {
    next(error);
  }
});

export default router;
