import React from 'react';
import { SparePiece } from 'react-chessboard';

const PIECES = [
  { type: 'wP', name: 'White Pawn' }, { type: 'wN', name: 'White Knight' },
  { type: 'wB', name: 'White Bishop' }, { type: 'wR', name: 'White Rook' },
  { type: 'wQ', name: 'White Queen' }, { type: 'wK', name: 'White King' },
  { type: 'bP', name: 'Black Pawn' }, { type: 'bN', name: 'Black Knight' },
  { type: 'bB', name: 'Black Bishop' }, { type: 'bR', name: 'Black Rook' },
  { type: 'bQ', name: 'Black Queen' }, { type: 'bK', name: 'Black King' }
];

export default function PieceTray({ onSelectPiece, selectedPiece }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-inner border border-slate-200">
      <h3 className="text-sm font-semibold mb-3 text-slate-600 uppercase tracking-wider">Piece Tray</h3>
      <div className="grid grid-cols-6 gap-2">
        {PIECES.map((piece) => (
          <div
            key={piece.type}
            onClick={() => onSelectPiece(piece.type)}
            className={`p-1 rounded-md transition-all border-2 ${
              selectedPiece === piece.type ? 'border-dut-teal bg-teal-50 scale-110' : 'border-transparent hover:bg-slate-100'
            }`}
            title={piece.name}
          >
            <SparePiece pieceType={piece.type} />
          </div>
        ))}
        <button
          onClick={() => onSelectPiece('eraser')}
          className={`p-1 rounded-md transition-all border-2 flex items-center justify-center ${
            selectedPiece === 'eraser' ? 'border-red-500 bg-red-50 scale-110' : 'border-transparent hover:bg-slate-100'
          }`}
          title="Remove Piece"
        >
          <span className="text-2xl">❌</span>
        </button>
      </div>
    </div>
  );
}
