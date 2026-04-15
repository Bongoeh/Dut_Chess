import React, { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { db } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { useParams, useNavigate } from 'react-router-dom';
import ChessBoard from '../components/ChessBoard';
import MoveList from '../components/MoveList';
import { ChevronLeft, ChevronRight, RotateCcw, BookOpen } from 'lucide-react';

export default function LessonViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [game, setGame] = useState(new Chess());
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLesson = async () => {
      const docSnap = await getDoc(doc(db, 'lessons', id));
      if (docSnap.exists()) {
        const data = docSnap.data();
        setLesson(data);
        const newGame = new Chess(data.startingFEN === 'start' ? undefined : data.startingFEN);
        setGame(newGame);
      }
      setLoading(false);
    };
    fetchLesson();
  }, [id]);

  const handleNextMove = () => {
    if (!lesson || currentMoveIndex >= lesson.moves.length - 1) return;
    
    const nextIdx = currentMoveIndex + 1;
    const move = lesson.moves[nextIdx];
    
    // Create a new chess instance with the current position
    const newGame = new Chess(game.fen());
    
    // Attempt to make the move. If it's "illegal" according to chess.js 
    // (e.g. wrong turn), we force it by using put/remove to ensure the lesson continues.
    const result = newGame.move({ from: move.from, to: move.to, promotion: 'q' });
    
    if (!result) {
      // Force the move if chess.js validation fails (useful for custom positions)
      const piece = newGame.get(move.from);
      if (piece) {
        newGame.remove(move.from);
        newGame.put(piece, move.to);
        // Toggle turn manually if forced
        const fenParts = newGame.fen().split(' ');
        fenParts[1] = fenParts[1] === 'w' ? 'b' : 'w';
        newGame.load(fenParts.join(' '));
      }
    }
    
    setGame(newGame);
    setCurrentMoveIndex(nextIdx);
  };

  const handlePrevMove = () => {
    if (currentMoveIndex < 0) return;
    
    const newGame = new Chess(lesson.startingFEN === 'start' ? undefined : lesson.startingFEN);
    for (let i = 0; i < currentMoveIndex; i++) {
      const move = lesson.moves[i];
      newGame.move({ from: move.from, to: move.to, promotion: 'q' });
    }
    setGame(newGame);
    setCurrentMoveIndex(currentMoveIndex - 1);
  };

  const handleReset = () => {
    setGame(new Chess(lesson.startingFEN === 'start' ? undefined : lesson.startingFEN));
    setCurrentMoveIndex(-1);
  };

  if (loading) return <div className="p-20 text-center">Loading lesson...</div>;
  if (!lesson) return <div className="p-20 text-center">Lesson not found.</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{lesson.title}</h1>
          <p className="text-slate-500">{lesson.difficulty} • {lesson.moves.length} Moves</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1 w-full">
              <ChessBoard position={game.fen()} draggable={false} />
              <div className="flex justify-center gap-4 mt-6">
                <button 
                  onClick={handlePrevMove} 
                  disabled={currentMoveIndex < 0}
                  className="btn-secondary flex items-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" /> Previous
                </button>
                <button 
                  onClick={handleReset}
                  className="btn-secondary flex items-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" /> Reset
                </button>
                <button 
                  onClick={handleNextMove}
                  disabled={currentMoveIndex >= lesson.moves.length - 1}
                  className="btn-primary flex items-center gap-2 px-8"
                >
                  Next Move <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="w-full md:w-64">
              <MoveList moves={lesson.moves} currentMoveIndex={currentMoveIndex} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-dut-teal" />
              Lesson Description
            </h3>
            <p className="text-slate-600 leading-relaxed">
              {lesson.description}
            </p>
          </div>
          
          <div className="card bg-teal-50 border-teal-100">
            <h4 className="font-bold text-dut-teal mb-2">Coach's Tip</h4>
            <p className="text-sm text-teal-800">
              Try to understand why each move is played. If you're stuck, use the Reset button to start over and visualize the sequence again.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
