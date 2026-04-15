import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, onSnapshot, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { BookOpen, Users, MessageSquare, Settings as SettingsIcon, Plus, AlertCircle, ChevronRight, Trash2 } from 'lucide-react';

export default function CoachDashboard() {
  const [lessons, setLessons] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [stats, setStats] = useState({ students: 0, pending: 0, lessons: 0 });

  useEffect(() => {
    const unsubLessons = onSnapshot(collection(db, 'lessons'), (snap) => {
      setLessons(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setStats(prev => ({ ...prev, lessons: snap.size }));
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const students = all.filter(u => u.role === 'student');
      const pending = students.filter(s => !s.approved);
      setPendingStudents(pending);
      setStats(prev => ({
        ...prev,
        students: students.length,
        pending: pending.length
      }));
    });

    return () => {
      unsubLessons();
      unsubUsers();
    };
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Coach Dashboard</h1>
          <p className="text-slate-500">Welcome back, Coach. Manage your academy here.</p>
        </div>
        <Link to="/coach/lessons/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create Lesson
        </Link>
      </header>

      {pendingStudents.length > 0 && (
        <div className="mb-8 bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-full text-orange-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-orange-900">New Student Requests</p>
              <p className="text-sm text-orange-700">There are {pendingStudents.length} students waiting for your approval.</p>
            </div>
          </div>
          <Link 
            to="/coach/students" 
            className="flex items-center gap-1 text-orange-700 font-bold hover:underline text-sm"
          >
            Review Now <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center text-dut-teal">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Students</p>
            <p className="text-2xl font-bold text-slate-900">{stats.students}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Pending Approval</p>
            <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Lessons</p>
            <p className="text-2xl font-bold text-slate-900">{stats.lessons}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Recent Lessons</h2>
            <Link to="/coach/lessons" className="text-dut-teal text-sm font-medium hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {lessons.slice(0, 5).map(lesson => (
              <div key={lesson.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900">{lesson.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    lesson.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' :
                    lesson.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {lesson.difficulty}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link to={`/student/lessons/${lesson.id}`} className="text-slate-400 hover:text-dut-teal" title="View as Student">
                    <BookOpen className="w-5 h-5" />
                  </Link>
                  <Link to={`/coach/lessons/edit/${lesson.id}`} className="text-slate-400 hover:text-dut-teal" title="Edit Lesson">
                    <SettingsIcon className="w-5 h-5" />
                  </Link>
                  <button 
                    onClick={async () => {
                      if (window.confirm('Delete this lesson?')) {
                        await deleteDoc(doc(db, 'lessons', lesson.id));
                      }
                    }}
                    className="text-slate-400 hover:text-red-500" 
                    title="Delete Lesson"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
            {lessons.length === 0 && <p className="text-slate-500 italic">No lessons created yet.</p>}
          </div>
        </section>

        <section className="card">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/coach/students" className="p-6 bg-slate-50 rounded-xl border border-slate-100 hover:border-dut-teal transition-all group">
              <Users className="w-8 h-8 text-dut-teal mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-slate-900">Manage Students</h3>
              <p className="text-xs text-slate-500 mt-1">Approve signups & add students</p>
            </Link>
            <Link to="/coach/messages" className="p-6 bg-slate-50 rounded-xl border border-slate-100 hover:border-dut-teal transition-all group">
              <MessageSquare className="w-8 h-8 text-dut-teal mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-slate-900">Messages</h3>
              <p className="text-xs text-slate-500 mt-1">Reply to student inquiries</p>
            </Link>
            <Link to="/coach/settings" className="p-6 bg-slate-50 rounded-xl border border-slate-100 hover:border-dut-teal transition-all group">
              <SettingsIcon className="w-8 h-8 text-dut-teal mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-slate-900">App Settings</h3>
              <p className="text-xs text-slate-500 mt-1">Branding & Coach Profile</p>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
