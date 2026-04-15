import React from 'react';
import { Chessboard } from 'react-chessboard';

export default function ChessBoard({ fen, onMove, position, boardOrientation = "white", draggable = true }) {
  return (
    <div className="chess-board-container w-full max-w-[500px] mx-auto">
      <Chessboard 
        position={position || fen} 
        onPieceDrop={onMove}
        boardOrientation={boardOrientation}
        arePiecesDraggable={draggable}
        animationDuration={300}
        customDarkSquareStyle={{ backgroundColor: '#008080' }}
        customLightSquareStyle={{ backgroundColor: '#e2e8f0' }}
      />
    </div>
  );
}
