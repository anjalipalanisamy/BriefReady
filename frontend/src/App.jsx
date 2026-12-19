import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout.jsx';
import Landing from './pages/Landing.jsx';
import Analyse from './pages/Analyse.jsx';
import Results from './pages/Results.jsx';
import { ProtectedRoute } from './components/ProtectedRoute';
import MyBriefs from './pages/MyBriefs.jsx';
import BriefWorkspace from './pages/BriefWorkspace.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/briefs" element={<MyBriefs />} />
          <Route path="/briefs/:id" element={<BriefWorkspace />} />
          <Route path="/analyse" element={<Analyse />} />
          <Route path="/results" element={<Results />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}