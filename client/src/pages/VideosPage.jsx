import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  PlaySquare,
  Tv,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import styles from './VideosPage.module.css';

export default function VideosPage() {
  const navigate = useNavigate();
  const { user, toggleVideoWatched } = useAuth();
  const [topics, setTopics] = useState([]);
  const [videos, setVideos] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getTopics().then(setTopics).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const loadVideos = async () => {
      setLoading(true);
      setError('');
      try {
        const params = selectedTopic !== 'all' ? { topic: selectedTopic } : {};
        const data = await api.getVideos(params);
        if (active) setVideos(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load video lectures.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadVideos();
    return () => {
      active = false;
    };
  }, [selectedTopic]);

  const watchedSet = useMemo(() => {
    const list = user?.watchedVideos || [];
    return new Set(list.map((id) => String(id)));
  }, [user]);

  const videoTopicOptions = useMemo(() => {
    return topics.filter((t) =>
      ['arrays', 'strings', 'linked-lists', 'stacks-queues', 'trees', 'graphs', 'dynamic-programming', 'searching-sorting'].includes(
        t.slug
      )
    );
  }, [topics]);

  const handlePracticeRedirect = (topicSlug) => {
    if (!topicSlug || topicSlug === 'searching-sorting') {
      navigate('/practice');
    } else {
      navigate(`/practice?topic=${topicSlug}`);
    }
  };

  return (
    <div className="app-container">
      <div className="section-header">
        <h1 className="section-title">
          <PlaySquare size={28} color="var(--accent-cyan)" />
          <span>Curated YouTube Video Lecture Hub</span>
        </h1>
        <p className="section-subtitle">
          Topic-organized DSA video lectures. Mark lectures as watched and jump directly to matching LeetCode problems.
        </p>
      </div>

      <div className={`card ${styles.filterBar}`}>
        <button
          type="button"
          className={`${styles.pill} ${selectedTopic === 'all' ? styles.pillActive : ''}`}
          onClick={() => setSelectedTopic('all')}
        >
          All Modules
        </button>
        {videoTopicOptions.map((topic) => (
          <button
            key={topic._id}
            type="button"
            className={`${styles.pill} ${selectedTopic === topic.slug ? styles.pillActive : ''}`}
            onClick={() => setSelectedTopic(topic.slug)}
          >
            {topic.name}
          </button>
        ))}
      </div>

      {error && <div className={`card ${styles.errorBanner}`}>{error}</div>}

      {loading ? (
        <div className="card empty-state">Loading curated video lectures...</div>
      ) : videos.length === 0 ? (
        <div className="card empty-state">No video lectures available for this topic yet.</div>
      ) : (
        <div className={styles.grid}>
          {videos.map((video) => {
            const isWatched = watchedSet.has(video._id);
            const topicSlug = video.topicId?.slug;
            const topicName = video.topicId?.name || 'DSA';

            return (
              <article
                key={video._id}
                className={`card ${styles.videoCard} ${isWatched ? styles.watchedCard : ''}`}
              >
                <div className={styles.embedWrap}>
                  <iframe
                    src={`https://www.youtube.com/embed/${video.youtubeEmbedId}`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.metaRow}>
                    <span className={styles.topicBadge}>{topicName}</span>
                    <span className={styles.duration}>
                      <Clock size={13} />
                      <span className="mono">{video.duration}</span>
                    </span>
                  </div>

                  <h3 className={styles.videoTitle}>{video.title}</h3>

                  <div className={styles.channelRow}>
                    <Tv size={14} color="var(--accent-cyan)" />
                    <span>{video.channelName}</span>
                  </div>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={`btn ${isWatched ? 'btn-emerald' : 'btn-secondary'}`}
                      onClick={() => toggleVideoWatched(video._id)}
                    >
                      <CheckCircle2 size={15} />
                      <span>{isWatched ? 'Watched' : 'Mark as Watched'}</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handlePracticeRedirect(topicSlug)}
                    >
                      <span>Practice Related LeetCode Problems</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
