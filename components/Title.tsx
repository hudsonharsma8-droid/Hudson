import React from 'react';
import { GameStatus } from '../types';

interface TitleProps {
  gameStatus: GameStatus;
}

const Title: React.FC<TitleProps> = ({ gameStatus }) => {
  const isReady = gameStatus === GameStatus.Ready;

  const rainbowTextStyle: React.CSSProperties = {
    background: 'linear-gradient(90deg, #ff2d2d, #ff7f2d, #ffff2d, #2dff2d, #2dffff, #2d2dff, #ff2dff, #ff2d2d)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    backgroundSize: '200% auto',
    animation: 'rainbow-flow 8s linear infinite',
  };

  return (
    <div className="absolute top-4 left-4 z-10 pointer-events-none">
      <h1 className={`text-5xl ${isReady ? 'title-chatter' : ''}`}>
        <span style={rainbowTextStyle}>Neon Web Slinger</span>
      </h1>
    </div>
  );
};

export default Title;