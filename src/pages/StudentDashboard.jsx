import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { BookOpen, MessageSquare, Trophy, Search } from 'lucide-react';

export default function StudentDashboard() {
  const [lessons, setLessons] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'lessons'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setLessons(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  const filteredLessons = lessons.filter(l => {
    const matchesFilter = filter === 'All' || l.difficulty === filter;
    const matchesSearch = l.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Welcome to DUT Chess Academy</h1>
        <p className="text-slate-500">Master the game of kings, one move at a time.</p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search lessons..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-dut-teal outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map(lvl => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === lvl ? 'bg-dut-teal text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLessons.map(lesson => (
          <div key={lesson.id} className="card flex flex-col hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                lesson.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' :
                lesson.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700' :
                'bg-red-100 text-red-700'
              }`}>
                {lesson.difficulty}
              </span>
              <Trophy className="w-5 h-5 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{lesson.title}</h3>
            <p className="text-slate-500 text-sm line-clamp-2 mb-6 flex-1">{lesson.description}</p>
            <Link 
              to={`/student/lessons/${lesson.id}`}
              className="btn-primary text-center flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Start Lesson
            </Link>
          </div>
        ))}
        {filteredLessons.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500">No lessons found matching your criteria.</p>
          </div>
        )}
      </div>

      <div className="mt-12 card bg-dut-teal text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Have questions?</h2>
          <p className="text-teal-100">Message your coach directly for personalized feedback.</p>
        </div>
        <Link to="/student/messages" className="px-8 py-3 bg-white text-dut-teal rounded-lg font-bold hover:bg-teal-50 transition-all flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Message Coach
        </Link>
      </div>
    </div>
  );
}
