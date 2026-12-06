import express from 'express';
import VideoLecture from '../models/VideoLecture.js';
import Topic from '../models/Topic.js';

const router = express.Router();

/**
 * @route   GET /api/videos
 * @desc    Fetch curated YouTube video lectures, optionally filtered by topic slug/id
 */
router.get('/', async (req, res, next) => {
  try {
    const { topic } = req.query;
    const filter = {};

    if (topic && topic !== 'all') {
      const matchedTopic = await Topic.findOne({ slug: topic }).lean();
      if (matchedTopic) {
        filter.topicId = matchedTopic._id;
      } else {
        filter.topicId = topic;
      }
    }

    const videos = await VideoLecture.find(filter)
      .populate('topicId', 'name slug orderIndex')
      .lean();

    videos.sort((a, b) => (a.topicId?.orderIndex ?? 99) - (b.topicId?.orderIndex ?? 99));

    res.json(videos);
  } catch (error) {
    next(error);
  }
});

export default router;
