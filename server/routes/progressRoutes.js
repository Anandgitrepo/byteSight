import express from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/authMiddleware.js';
import LeetCodeProblem from '../models/LeetCodeProblem.js';
import VideoLecture from '../models/VideoLecture.js';
import Topic from '../models/Topic.js';
import {
  formatDateKey,
  getStreakSnapshot,
  getTodayAndYesterday,
  recordUserActivity,
} from '../utils/streakHelper.js';

const router = express.Router();

const getDailyChallengeProblem = async () => {
  const problems = await LeetCodeProblem.find()
    .populate('topicId', 'name slug')
    .sort({ _id: 1 })
    .lean();
  if (!problems.length) return null;

  const todayKey = formatDateKey(new Date());
  let hash = 0;
  for (let i = 0; i < todayKey.length; i++) {
    hash = (hash * 31 + todayKey.charCodeAt(i)) >>> 0;
  }
  const problem = problems[hash % problems.length];
  return {
    date: todayKey,
    problem,
  };
};

/**
 * Helper to compute aggregated problem & topic completion statistics for a user.
 */
const buildProgressSummary = async (user) => {
  const [topics, problems] = await Promise.all([
    Topic.find().sort({ orderIndex: 1 }).lean(),
    LeetCodeProblem.find().select('_id topicId difficulty').lean(),
  ]);

  const statusMap = new Map();
  for (const entry of user.problemProgress) {
    statusMap.set(entry.problemId.toString(), entry);
  }

  let solvedCount = 0;
  let revisitCount = 0;

  const topicStatsMap = new Map();
  for (const topic of topics) {
    topicStatsMap.set(topic._id.toString(), {
      topicId: topic._id,
      name: topic.name,
      slug: topic.slug,
      total: 0,
      solved: 0,
      revisit: 0,
      percentage: 0,
    });
  }

  for (const prob of problems) {
    const tid = prob.topicId.toString();
    const stat = topicStatsMap.get(tid);
    const userEntry = statusMap.get(prob._id.toString());
    const status = userEntry?.status || 'Unsolved';

    if (stat) {
      stat.total += 1;
      if (status === 'Solved') {
        stat.solved += 1;
      } else if (status === 'Revisit') {
        stat.revisit += 1;
      }
    }

    if (status === 'Solved') solvedCount += 1;
    if (status === 'Revisit') revisitCount += 1;
  }

  const topicBreakdown = Array.from(topicStatsMap.values())
    .filter((t) => t.total > 0)
    .map((t) => ({
      ...t,
      percentage: t.total > 0 ? Math.round((t.solved / t.total) * 100) : 0,
    }));

  const totalProblems = problems.length;
  const dailyChallenge = await getDailyChallengeProblem();

  return {
    totalProblems,
    solvedCount,
    revisitCount,
    completionPercentage: totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0,
    topicBreakdown,
    problemProgress: user.problemProgress,
    watchedVideos: user.watchedVideos,
    leetcodeUsername: user.leetcodeUsername || '',
    streak: getStreakSnapshot(user),
    dailyChallenge,
  };
};

/**
 * @route   GET /api/progress/daily
 * @desc    Public endpoint returning today's Daily LeetCode Challenge
 */
router.get('/daily', async (req, res, next) => {
  try {
    const daily = await getDailyChallengeProblem();
    res.json(daily);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/progress
 * @desc    Get user's problem progress, watched videos, and topic completion stats
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const summary = await buildProgressSummary(req.user);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/progress/problem/:problemId
 * @desc    Update status and/or notes for a LeetCode problem
 */
router.put('/problem/:problemId', protect, async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const { status, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(problemId)) {
      return res.status(400).json({ message: 'Invalid problem ID.' });
    }

    const problemExists = await LeetCodeProblem.exists({ _id: problemId });
    if (!problemExists) {
      return res.status(404).json({ message: 'Problem not found.' });
    }

    const allowedStatuses = ['Solved', 'Revisit', 'Unsolved'];
    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const existingIndex = req.user.problemProgress.findIndex(
      (entry) => entry.problemId.toString() === problemId
    );
    const prevStatus = existingIndex > -1 ? req.user.problemProgress[existingIndex].status : 'Unsolved';

    if (existingIndex > -1) {
      if (status !== undefined) req.user.problemProgress[existingIndex].status = status;
      if (notes !== undefined) req.user.problemProgress[existingIndex].notes = notes;
      req.user.problemProgress[existingIndex].updatedAt = new Date();
    } else {
      req.user.problemProgress.push({
        problemId,
        status: status || 'Unsolved',
        notes: notes || '',
        updatedAt: new Date(),
      });
    }

    const { today } = getTodayAndYesterday();
    if (status === 'Solved' && (prevStatus !== 'Solved' || req.user.streak?.lastActiveDate !== today)) {
      recordUserActivity(req.user);
    }

    await req.user.save();
    const summary = await buildProgressSummary(req.user);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/progress/sync-leetcode
 * @desc    Sync recently accepted LeetCode submissions for a username and update streak automatically
 */
router.post('/sync-leetcode', protect, async (req, res, next) => {
  try {
    const username = (req.body?.leetcodeUsername ?? req.user.leetcodeUsername ?? '').trim();
    if (!username) {
      return res.status(400).json({ message: 'Please enter your LeetCode username to sync.' });
    }

    req.user.leetcodeUsername = username;

    const query = `
      query recentAcSubmissions($username: String!, $limit: Int!) {
        recentAcSubmissionList(username: $username, limit: $limit) {
          title
          titleSlug
          timestamp
        }
      }
    `;

    const lcResponse = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com',
      },
      body: JSON.stringify({
        query,
        variables: { username, limit: 25 },
      }),
    });

    if (!lcResponse.ok) {
      return res.status(502).json({ message: 'Could not reach LeetCode API right now.' });
    }

    const payload = await lcResponse.json();
    const submissions = payload?.data?.recentAcSubmissionList;
    if (!Array.isArray(submissions)) {
      return res.status(404).json({ message: `LeetCode user "${username}" not found or private.` });
    }

    const allProblems = await LeetCodeProblem.find().lean();
    const slugToProblem = new Map();
    for (const p of allProblems) {
      const m = p.leetcodeUrl.match(/leetcode\.com\/problems\/([^/]+)/i);
      if (m) slugToProblem.set(m[1].toLowerCase(), p);
    }

    const { today } = getTodayAndYesterday();
    let newlySolvedCount = 0;
    let solvedTodayOnLeetCode = false;

    for (const sub of submissions) {
      const subDate = formatDateKey(new Date(Number(sub.timestamp) * 1000));
      if (subDate === today) {
        solvedTodayOnLeetCode = true;
      }

      const matched = slugToProblem.get((sub.titleSlug || '').toLowerCase());
      if (matched) {
        const existingIdx = req.user.problemProgress.findIndex(
          (entry) => entry.problemId.toString() === matched._id.toString()
        );
        if (existingIdx === -1) {
          req.user.problemProgress.push({
            problemId: matched._id,
            status: 'Solved',
            notes: '',
            updatedAt: new Date(),
          });
          newlySolvedCount++;
        } else if (req.user.problemProgress[existingIdx].status !== 'Solved') {
          req.user.problemProgress[existingIdx].status = 'Solved';
          req.user.problemProgress[existingIdx].updatedAt = new Date();
          newlySolvedCount++;
        }
      }
    }

    if (solvedTodayOnLeetCode && req.user.streak?.lastActiveDate !== today) {
      recordUserActivity(req.user, today);
    } else if (newlySolvedCount > 0 && req.user.streak?.lastActiveDate !== today) {
      recordUserActivity(req.user, today);
    }

    await req.user.save();
    const summary = await buildProgressSummary(req.user);
    res.json({
      ...summary,
      syncReport: {
        username,
        checkedSubmissions: submissions.length,
        newlySolvedCount,
        solvedTodayOnLeetCode,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/progress/video/:videoId/toggle
 * @desc    Toggle watched state for a YouTube video lecture
 */
router.post('/video/:videoId/toggle', protect, async (req, res, next) => {
  try {
    const { videoId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({ message: 'Invalid video ID.' });
    }

    const videoExists = await VideoLecture.exists({ _id: videoId });
    if (!videoExists) {
      return res.status(404).json({ message: 'Video lecture not found.' });
    }

    const idx = req.user.watchedVideos.findIndex((id) => id.toString() === videoId);
    let watched = false;

    if (idx > -1) {
      req.user.watchedVideos.splice(idx, 1);
      watched = false;
    } else {
      req.user.watchedVideos.push(videoId);
      watched = true;
      recordUserActivity(req.user);
    }

    await req.user.save();
    res.json({
      videoId,
      watched,
      watchedVideos: req.user.watchedVideos,
      streak: getStreakSnapshot(req.user),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
