import mongoose from 'mongoose';

const leetCodeProblemSchema = new mongoose.Schema(
  {
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: [true, 'Topic reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Problem title is required'],
      trim: true,
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty is required'],
      enum: ['Basic', 'Easy', 'Medium', 'Hard'],
      index: true,
    },
    patternTag: {
      type: String,
      required: [true, 'Pattern tag is required'],
      trim: true,
      index: true,
    },
    leetcodeUrl: {
      type: String,
      required: [true, 'LeetCode URL is required'],
      trim: true,
      match: [/^https:\/\/leetcode\.com\/problems\/.+/, 'Must be a valid LeetCode problem URL'],
    },
  },
  { timestamps: true }
);

leetCodeProblemSchema.index({ topicId: 1, difficulty: 1 });

const LeetCodeProblem = mongoose.model('LeetCodeProblem', leetCodeProblemSchema);
export default LeetCodeProblem;
