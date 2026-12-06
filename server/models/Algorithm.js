import mongoose from 'mongoose';

const algorithmSchema = new mongoose.Schema(
  {
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: [true, 'Topic reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Algorithm title is required'],
      trim: true,
      unique: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Sorting',
        'Searching',
        'Recursion',
        'Dynamic Programming',
        'Greedy',
        'Graph Algorithms',
      ],
      index: true,
    },
    explanation: {
      type: String,
      required: [true, 'Explanation is required'],
      trim: true,
    },
    analogy: {
      type: String,
      default: '',
      trim: true,
    },
    realLifeExample: {
      type: String,
      default: '',
      trim: true,
    },
    dryRun: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Dry-run must contain at least one step',
      },
      required: true,
    },
    codeSnippets: {
      cpp: { type: String, required: [true, 'C++ snippet is required'] },
      java: { type: String, required: [true, 'Java snippet is required'] },
      js: { type: String, required: [true, 'JavaScript snippet is required'] },
    },
    complexity: {
      timeBest: { type: String, required: true },
      timeAvg: { type: String, required: true },
      timeWorst: { type: String, required: true },
      space: { type: String, required: true },
    },
  },
  { timestamps: true }
);

algorithmSchema.index({ title: 'text', explanation: 'text', category: 'text' });

const Algorithm = mongoose.model('Algorithm', algorithmSchema);
export default Algorithm;
