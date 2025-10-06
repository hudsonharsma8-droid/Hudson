import React, { useState, useEffect } from 'react';

interface ScoreDisplayProps {
  score: number;
  highScore: number;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score, highScore }) => {
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    // We only want to animate when the score increases, not on the initial render.
    if (score > 0) {
      // Incrementing the key forces React to re-render the element, thus re-triggering the CSS animation.
      setAnimationKey(prevKey => prevKey + 1);
    }
  }, [score]);

  const maxForBar = highScore > 0 ? highScore : 100; // Adjusted max for point system
  const progress = Math.min(100, (score / maxForBar) * 100);
  const isNewHighScore = score > highScore && highScore > 0;

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-2xl w-1/3 flex flex-col items-center z-10"
    >
      <div
        key={animationKey}
        className="score-pulse-animation mb-2"
      >
        <span className="text-cyan-300" style={{ textShadow: '0 0 8px #0ff' }}>
          Score: {score}
        </span>
      </div>
      <div className="w-full h-4 bg-gray-800/75 rounded-full overflow-hidden border-2 border-cyan-500/30 shadow-inner">
        <div
          className={`h-full rounded-full transition-all duration-300 ease-linear ${isNewHighScore ? 'bg-yellow-400' : 'bg-cyan-400'}`}
          style={{
            width: `${progress}%`,
            boxShadow: `0 0 8px ${isNewHighScore ? '#facc15' : '#0ff'}, 0 0 12px ${isNewHighScore ? '#facc15' : '#0ff'}`
          }}
        ></div>
      </div>
    </div>
  );
};

export default ScoreDisplay;