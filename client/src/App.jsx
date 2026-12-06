import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import { StreakModal } from './components/StreakWidget';
import StreakToast from './components/StreakToast';
import HomePage from './pages/HomePage';
import VisualizerPage from './pages/VisualizerPage';
import EncyclopediaPage from './pages/EncyclopediaPage';
import PracticePage from './pages/PracticePage';
import VideosPage from './pages/VideosPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/visualizer" element={<VisualizerPage />} />
              <Route path="/encyclopedia" element={<EncyclopediaPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <AuthModal />
          <StreakModal />
          <StreakToast />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
