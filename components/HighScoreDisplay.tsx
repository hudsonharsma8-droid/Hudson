import React from 'react';

interface HighScoreDisplayProps {
  highScore: number;
}

const HighScoreDisplay: React.FC<HighScoreDisplayProps> = ({ highScore }) => {
  return (
    <div
      className="absolute top-4 right-4 text-white text-2xl pointer-events-none z-10"
      style={{ textShadow: '0 0 6px #facc15, 0 0 10px #facc15' }} // yellow-400
    >
      <span>High Score: {highScore}</span>
    </div>
  );
};

export default HighScoreDisplay;