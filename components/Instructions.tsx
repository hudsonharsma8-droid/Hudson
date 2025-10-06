import React from 'react';

interface InstructionsProps {
  isVisible: boolean;
  onStartGame: () => void;
}

const Instructions: React.FC<InstructionsProps> = ({ isVisible, onStartGame }) => {
  return (
    <div
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-white leading-loose transition-opacity duration-500 ease-in-out z-20 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      style={{ textShadow: '0 0 8px #0ff, 0 0 12px #0ff' }}
    >
      <p className="text-base mb-6 animate-pulse">Click and hold to swing. Release to fly.</p>
      <p className="text-base mb-6 animate-pulse">Complete swings to score points.</p>
      <p className="text-sm text-red-500 mb-8 animate-pulse" style={{textShadow: '0 0 8px #f00'}}>Don't touch the red border!</p>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onStartGame();
        }}
        className="mt-10 px-8 py-4 bg-cyan-500 text-gray-900 text-base rounded-lg hover:bg-cyan-400 focus:outline-none focus:ring-4 focus:ring-cyan-300 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50 animate-pulse"
      >
        Start Game
      </button>
    </div>
  );
};

export default Instructions;