import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import CoachDashboard from './pages/CoachDashboard';
import StudentDashboard from './pages/StudentDashboard';
import LessonEditor from './pages/LessonEditor';
import LessonViewer from './pages/LessonViewer';
import StudentManager from './pages/StudentManager';
import Messages from './pages/Messages';
import Settings from './pages/Settings';

// Components
import Navbar from './components/Navbar';

function PrivateRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuth();
  
  if (loading) return <div className="p-20 text-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (requiredRole && role !== requiredRole) return <Navigate to={role === 'coach' ? '/coach' : '/student'} />;
  
  return (
    <>
      <Navbar />
      <div className="min-h-[calc(100vh-64px)] bg-slate-50">
        {children}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Coach Routes */}
          <Route path="/coach" element={<PrivateRoute requiredRole="coach"><CoachDashboard /></PrivateRoute>} />
          <Route path="/coach/lessons/new" element={<PrivateRoute requiredRole="coach"><LessonEditor /></PrivateRoute>} />
          <Route path="/coach/lessons/edit/:id" element={<PrivateRoute requiredRole="coach"><LessonEditor /></PrivateRoute>} />
          <Route path="/coach/students" element={<PrivateRoute requiredRole="coach"><StudentManager /></PrivateRoute>} />
          <Route path="/coach/messages" element={<PrivateRoute requiredRole="coach"><Messages /></PrivateRoute>} />
          <Route path="/coach/settings" element={<PrivateRoute requiredRole="coach"><Settings /></PrivateRoute>} />
          
          {/* Student Routes */}
          <Route path="/student" element={<PrivateRoute requiredRole="student"><StudentDashboard /></PrivateRoute>} />
          <Route path="/student/lessons/:id" element={<PrivateRoute requiredRole="student"><LessonViewer /></PrivateRoute>} />
          <Route path="/student/messages" element={<PrivateRoute requiredRole="student"><Messages /></PrivateRoute>} />
          
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
