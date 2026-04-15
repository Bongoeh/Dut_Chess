import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function MoveList({ moves, currentMoveIndex }) {
  return (
    <div className="bg-slate-900 text-slate-100 p-4 rounded-lg h-[300px] overflow-y-auto font-mono text-sm">
      <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 sticky top-0 bg-slate-900 py-1">Move History</h3>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {moves.map((move, index) => (
          <div 
            key={index}
            className={cn(
              "px-2 py-1 rounded transition-colors",
              index === currentMoveIndex ? "bg-dut-teal text-white font-bold" : "text-slate-400"
            )}
          >
            <span className="opacity-50 mr-2">{index + 1}.</span>
            {move.from} → {move.to}
          </div>
        ))}
        {moves.length === 0 && (
          <div className="col-span-2 text-slate-600 italic">No moves recorded yet.</div>
        )}
      </div>
    </div>
  );
}
