import React from 'react';
import { Chessboard } from 'react-chessboard';

export default function BoardEditor({ resetKey }) {
  return (
    <div className="chess-board-container w-full max-w-[500px] mx-auto">
      <Chessboard
        key={resetKey}
      />
    </div>
  );
}