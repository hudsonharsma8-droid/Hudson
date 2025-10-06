import React, { useState, useRef, useEffect } from 'react';

interface SecretCodeInputProps {
  onCodeSubmit: (code: string) => void;
  isFreeRoamActive: boolean;
}

const SecretCodeInput: React.FC<SecretCodeInputProps> = ({ onCodeSubmit, isFreeRoamActive }) => {
  const [isInputVisible, setIsInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onCodeSubmit(inputValue);
    setInputValue("");
    setIsInputVisible(false);
  };
  
  // Focus the input when it becomes visible
  useEffect(() => {
    if (isInputVisible) {
      inputRef.current?.focus();
    }
  }, [isInputVisible]);


  if (isFreeRoamActive) {
     return (
        <div 
          className="absolute top-24 right-4 text-lg text-lime-400 animate-pulse pointer-events-none"
          style={{ textShadow: '0 0 6px #39ff14, 0 0 10px #39ff14' }}
        >
          Free Roam: ON
        </div>
     )
  }

  return (
    <div className="absolute top-24 right-4 z-20">
      {!isInputVisible ? (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsInputVisible(true);
          }}
          className="p-2 text-white rounded-full hover:bg-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-300"
          aria-label="Enter Secret Code"
          style={{ textShadow: '0 0 8px #0ff' }}
        >
          {/* A key icon svg */}
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
        </button>
      ) : (
        <form onSubmit={handleSubmit} onMouseDown={(e) => e.stopPropagation()} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="password"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={() => setIsInputVisible(false)}
            className="bg-gray-800 text-white border border-cyan-500 rounded px-2 py-1 w-28 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-300"
            placeholder="Enter Code..."
          />
        </form>
      )}
    </div>
  );
};

export default SecretCodeInput;