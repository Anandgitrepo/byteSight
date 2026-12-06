import mongoose from 'mongoose';

const problemProgressSchema = new mongoose.Schema(
  {
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LeetCodeProblem',
      required: true,
    },
    status: {
      type: String,
      enum: ['Solved', 'Revisit', 'Unsolved'],
      default: 'Unsolved',
    },
    notes: {
      type: String,
      default: '',
      maxlength: [4000, 'Notes cannot exceed 4000 characters'],
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [80, 'Name cannot exceed 80 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  passwordHash: {
    type: String,
    required: [true, 'Password hash is required'],
  },
  problemProgress: {
    type: [problemProgressSchema],
    default: [],
  },
  watchedVideos: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VideoLecture',
    },
  ],
  leetcodeUsername: {
    type: String,
    default: '',
    trim: true,
  },
  streak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: null },
  },
  activityLog: {
    type: [
      new mongoose.Schema(
        {
          date: { type: String, required: true },
          count: { type: Number, default: 1 },
        },
        { _id: false }
      ),
    ],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.index({ 'problemProgress.problemId': 1 });

const User = mongoose.model('User', userSchema);
export default User;
