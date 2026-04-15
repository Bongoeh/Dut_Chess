import React, { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { db } from '../firebase/config';
import { collection, addDoc, doc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate, useParams } from 'react-router-dom';
import { ChessboardProvider } from 'react-chessboard';
import BoardEditor from '../components/BoardEditor';
import PieceTray from '../components/PieceTray';
import MoveList from '../components/MoveList';
import { Save, Trash2, RotateCcw, ChevronLeft, Trash, ArrowLeft } from 'lucide-react';

const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const START_BOARD = {
  a8: "bR", b8: "bN", c8: "bB", d8: "bQ", e8: "bK", f8: "bB", g8: "bN", h8: "bR",
  a7: "bP", b7: "bP", c7: "bP", d7: "bP", e7: "bP", f7: "bP", g7: "bP", h7: "bP",
  a2: "wP", b2: "wP", c2: "wP", d2: "wP", e2: "wP", f2: "wP", g2: "wP", h2: "wP",
  a1: "wR", b1: "wN", c1: "wB", d1: "wQ", e1: "wK", f1: "wB", g1: "wN", h1: "wR"
};

function toBoardPosition(position) {
  const mapped = {};
  if (!position) return mapped;

  for (const [square, piece] of Object.entries(position)) {
    if (typeof piece === 'string' && piece.length === 2) {
      mapped[square] = { pieceType: piece };
    }
  }

  return mapped;
}

function arePositionsEqual(a, b) {
  const posA = a || {};
  const posB = b || {};
  const keysA = Object.keys(posA);
  const keysB = Object.keys(posB);

  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (posA[key] !== posB[key]) return false;
  }
  return true;
}

export default function LessonEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [position, setPosition] = useState(START_BOARD);
  const [moves, setMoves] = useState([]);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [moveFrom, setMoveFrom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [positionHistory, setPositionHistory] = useState([]);
  const boardPosition = toBoardPosition(position);

  useEffect(() => {
    if (id) {
      const fetchLesson = async () => {
        const docSnap = await getDoc(doc(db, 'lessons', id));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title);
          setDescription(data.description);
          setDifficulty(data.difficulty);
          setMoves(data.moves || []);
          
          // Convert FEN to position object if possible, or use startingFEN
          const game = new Chess();
          try {
            game.load(data.startingFEN);
            const board = {};
            game.board().forEach((row, i) => {
              row.forEach((square, j) => {
                if (square) {
                  const squareName = String.fromCharCode(97 + j) + (8 - i);
                  board[squareName] = square.color + square.type.toUpperCase();
                }
              });
            });
            setPosition(board);
            setPositionHistory([]);
          } catch (e) {
            setPosition(START_BOARD);
            setPositionHistory([]);
          }
        }
      };
      fetchLesson();
    }
  }, [id]);

  const handleSquareClick = (square) => {
    if (isRecording) {
      if (!moveFrom) {
        setMoveFrom(square);
      } else {
        if (moveFrom !== square) {
          setMoves([...moves, { from: moveFrom, to: square }]);
        }
        setMoveFrom(null);
      }
      return;
    }

    setPosition((prevPosition) => {
      const newPos = { ...prevPosition };
      if (selectedPiece === 'eraser') {
        delete newPos[square];
      } else if (selectedPiece) {
        newPos[square] = selectedPiece;
      }

      if (arePositionsEqual(prevPosition, newPos)) return prevPosition;
      setPositionHistory((history) => [...history, prevPosition]);
      return newPos;
    });
  };

  const handlePieceDrop = (source, target, piece) => {
    if (isRecording) {
      const isBoardSquare = (value) => /^[a-h][1-8]$/.test(value);
      if (!isBoardSquare(source) || !isBoardSquare(target)) {
        return false;
      }
      setMoves((prevMoves) => [...prevMoves, { from: source, to: target }]);
      return true;
    }

    setPosition((prevPosition) => {
      const newPos = { ...prevPosition };
      delete newPos[source];
      newPos[target] = piece;
      if (arePositionsEqual(prevPosition, newPos)) return prevPosition;
      setPositionHistory((history) => [...history, prevPosition]);
      return newPos;
    });
    return true;
  };

  const boardOptions = {
    position: boardPosition,
    onSquareClick: ({ square }) => handleSquareClick(square),
    onPieceDrop: ({ piece, sourceSquare, targetSquare }) => {
      if (!sourceSquare || !targetSquare) return false;
      const pieceType = piece?.pieceType ?? piece;
      return handlePieceDrop(sourceSquare, targetSquare, pieceType);
    },
    allowDragging: true,
    showAnimations: false,
    animationDurationInMs: 0,
    darkSquareStyle: { backgroundColor: '#008080' },
    lightSquareStyle: { backgroundColor: '#e2e8f0' },
  };

  const handleSave = async () => {
    if (!title) return alert('Please enter a title');
    setLoading(true);

    // Convert position object to FEN for storage
    const game = new Chess();
    game.clear();
    Object.entries(position).forEach(([sq, p]) => {
      game.put({ type: p[1].toLowerCase(), color: p[0] }, sq);
    });

    const lessonData = {
      title,
      description,
      difficulty,
      startingFEN: game.fen(),
      moves,
      updatedAt: serverTimestamp(),
      createdAt: id ? undefined : serverTimestamp()
    };

    try {
      if (id) {
        await updateDoc(doc(db, 'lessons', id), lessonData);
      } else {
        await addDoc(collection(db, 'lessons'), lessonData);
      }
      navigate('/coach');
    } catch (err) {
      console.error(err);
      alert('Error saving lesson');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) return;
    
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'lessons', id));
      navigate('/coach');
    } catch (err) {
      console.error(err);
      alert('Error deleting lesson');
    } finally {
      setLoading(false);
    }
  };

  const handleClearBoard = () => {
    setPosition((prevPosition) => {
      const cleared = {};
      if (arePositionsEqual(prevPosition, cleared)) return prevPosition;
      setPositionHistory((history) => [...history, prevPosition]);
      return cleared;
    });
    setResetKey(prev => prev + 1);
  };

  const handleResetBoard = () => {
    setPosition((prevPosition) => {
      const reset = { ...START_BOARD };
      if (arePositionsEqual(prevPosition, reset)) return prevPosition;
      setPositionHistory((history) => [...history, prevPosition]);
      return reset;
    });
    setResetKey(prev => prev + 1);
  };

  const handleUndoMove = () => {
    if (moveFrom) {
      setMoveFrom(null);
      return;
    }

    if (moves.length > 0) {
      setMoves((prevMoves) => prevMoves.slice(0, -1));
      return;
    }

    setPositionHistory((history) => {
      if (history.length === 0) return history;
      const previousPosition = history[history.length - 1];
      setPosition(previousPosition);
      setResetKey((prev) => prev + 1);
      return history.slice(0, -1);
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-bold text-slate-900">{id ? 'Edit Lesson' : 'New Lesson'}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Lesson Title</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Scholar's Mate"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal h-24"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the concepts covered in this lesson..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
              <select
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-dut-teal"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
          </div>

          <ChessboardProvider options={boardOptions}>
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1">
                <BoardEditor resetKey={resetKey} />
                <div className="flex justify-center gap-4 mt-4">
                  <button 
                    onClick={handleResetBoard} 
                    className="btn-secondary flex items-center gap-2 text-sm"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset Board
                  </button>
                  <button 
                    onClick={handleClearBoard} 
                    className="btn-secondary flex items-center gap-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" /> Clear Board
                  </button>
                  <button 
                    onClick={handleUndoMove}
                    disabled={moves.length === 0 && positionHistory.length === 0 && !moveFrom}
                    className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Undo last move"
                  >
                    <ArrowLeft className="w-4 h-4" /> Undo Move
                  </button>
                </div>
              </div>
              <div className="w-full md:w-64 space-y-4">
                <PieceTray selectedPiece={selectedPiece} onSelectPiece={(p) => {
                  setSelectedPiece(p);
                  setIsRecording(false);
                }} />
                
                <button
                  onClick={() => {
                    setIsRecording(!isRecording);
                    setSelectedPiece(null);
                  }}
                  className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                    isRecording ? 'bg-red-500 text-white' : 'bg-slate-800 text-white hover:bg-slate-700'
                  }`}
                >
                  {isRecording ? 'Stop Recording Moves' : 'Record Moves'}
                </button>
                
                <MoveList moves={moves} />
                <button onClick={() => setMoves([])} className="text-xs text-red-500 hover:underline">Clear Moves</button>
              </div>
            </div>
          </ChessboardProvider>
        </div>

        <div className="space-y-6">
          <div className="card bg-slate-900 text-white">
            <h3 className="text-lg font-bold mb-4">Instructions</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex gap-2">
                <span className="text-dut-teal font-bold">1.</span>
                Setup the starting position by dragging pieces from the tray or clicking squares.
              </li>
              <li className="flex gap-2">
                <span className="text-dut-teal font-bold">2.</span>
                Click "Record Moves" to start adding the lesson sequence.
              </li>
              <li className="flex gap-2">
                <span className="text-dut-teal font-bold">3.</span>
                In record mode, click source then destination square to add a move.
              </li>
              <li className="flex gap-2">
                <span className="text-dut-teal font-bold">4.</span>
                Save the lesson when finished.
              </li>
            </ul>
          </div>
          
          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full py-4 bg-dut-teal text-white rounded-xl font-bold text-lg hover:bg-teal-700 shadow-lg shadow-teal-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-6 h-6" />
            {loading ? 'Saving...' : 'Save Lesson'}
          </button>

          {id && (
            <button
              onClick={handleDelete}
              disabled={loading}
              className="w-full py-3 bg-white border border-red-200 text-red-600 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Trash className="w-5 h-5" />
              Delete Lesson
            </button>
          )}
        </div>
      </div>
    </div>
  );
}