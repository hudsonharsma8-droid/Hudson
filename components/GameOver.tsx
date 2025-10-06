import React, { useEffect } from 'react';

interface GameOverProps {
  onRestart: () => void;
  score: number;
  highScore: number;
}

const GameOver: React.FC<GameOverProps> = ({ onRestart, score, highScore }) => {
  const isNewHighScore = score > 0 && score >= highScore;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        onRestart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onRestart]);

  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-white bg-black bg-opacity-70 p-10 rounded-2xl shadow-2xl">
      <h2 className="text-4xl mb-4 text-red-500" style={{ textShadow: '0 0 12px #f00' }}>Game Over</h2>
      {isNewHighScore && (
        <p className="text-2xl text-yellow-300 mb-4 animate-pulse" style={{ textShadow: '0 0 10px #ff0' }}>New High Score!</p>
      )}
      <p className="text-lg mb-2">Score: <span className="text-cyan-300">{score}</span></p>
      <p className="text-lg mb-8">High Score: <span className="text-yellow-400">{highScore}</span></p>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRestart();
        }}
        className="px-8 py-4 bg-cyan-500 text-gray-900 text-base rounded-lg hover:bg-cyan-400 focus:outline-none focus:ring-4 focus:ring-cyan-300 transition-all duration-300 shadow-lg hover:shadow-cyan-500/50"
      >
        Restart Game
      </button>
      <p className="text-sm mt-6 text-gray-400">Press Enter to restart</p>
    </div>
  );
};

export default GameOver;