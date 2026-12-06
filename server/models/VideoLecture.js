import mongoose from 'mongoose';

const videoLectureSchema = new mongoose.Schema(
  {
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: [true, 'Topic reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Video title is required'],
      trim: true,
    },
    youtubeEmbedId: {
      type: String,
      required: [true, 'YouTube Embed ID is required'],
      trim: true,
      match: [/^[a-zA-Z0-9_-]{11}$/, 'Must be a valid 11-character YouTube video ID'],
    },
    channelName: {
      type: String,
      required: [true, 'Channel name is required'],
      trim: true,
    },
    duration: {
      type: String,
      required: [true, 'Duration is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

const VideoLecture = mongoose.model('VideoLecture', videoLectureSchema);
export default VideoLecture;
