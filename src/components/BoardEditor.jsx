import React from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';

// Convert { e4: "wP", ... } position object to a FEN string
function positionToFen(position) {
  if (!position) {
    return '8/8/8/8/8/8/8/8 w - - 0 1';
  }
  const game = new Chess();
  game.clear();
  for (const [square, piece] of Object.entries(position)) {
    if (piece && piece.length === 2) {
      try {
        game.put({ type: piece[1].toLowerCase(), color: piece[0] }, square);
      } catch (e) {}
    }
  }
  return game.fen();
}

export default function BoardEditor({ position, onSquareClick, onPieceDrop, resetKey }) {
  const fen = positionToFen(position);

  // react-chessboard v5 sends an object: { piece, sourceSquare, targetSquare }
  // piece is { pieceType: "wP" }
  const handlePieceDrop = ({ piece, sourceSquare, targetSquare }) => {
    const pieceType = piece?.pieceType ?? piece;
    onPieceDrop(sourceSquare, targetSquare, pieceType);
    // Return false so the library does NOT update its own internal state.
    // Our parent controls position entirely via the `position` prop (FEN).
    return false;
  };

  return (
    <div className="chess-board-container w-full max-w-[500px] mx-auto">
      <Chessboard
        key={`${fen}-${resetKey}`}
        position={fen}
        onSquareClick={onSquareClick}
        onPieceDrop={handlePieceDrop}
        arePiecesDraggable={true}
        animationDuration={0}
        customDarkSquareStyle={{ backgroundColor: '#008080' }}
        customLightSquareStyle={{ backgroundColor: '#e2e8f0' }}
      />
    </div>
  );
}