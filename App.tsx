import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameStatus, Player, Vector, Web, Particle } from './types';
import Instructions from './components/Instructions';
import GameOver from './components/GameOver';
import ScoreDisplay from './components/ScoreDisplay';
import HighScoreDisplay from './components/HighScoreDisplay';
import Title from './components/Title';
import SecretCodeInput from './components/SecretCodeInput';

// Constants
const GRAVITY = 0.3;
const FRICTION = 0.995;
const WORLD_WIDTH = 2500 * 2.5 * 2;
const WORLD_HEIGHT = 1800 * 2.5 * 2;
const PLAYER_BASE_RADIUS = 15;
const CAMERA_EASING = 0.05;
const BORDER_COLOR = 'rgba(255, 0, 0, 0.8)';
const NEON_COLORS = ['#00FFFF', '#FF00FF', '#00FF00', '#FFFF00', '#FF69B4', '#FFA500'];
const WEB_COLOR = '#00FFFF';

const App: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<Player>({
        position: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 4 },
        velocity: { x: 0, y: 0 },
        radius: PLAYER_BASE_RADIUS,
        color: NEON_COLORS[0],
    });
    const webRef = useRef<Web>({ anchor: null, maxLength: 0 });
    const particlesRef = useRef<Particle[]>([]);
    const gameLoopId = useRef<number | null>(null);
    const lastPKeyPressTimeRef = useRef(0);
    const pKeyPressCountRef = useRef(0);
    const lastQKeyPressTimeRef = useRef(0);
    const qKeyPressCountRef = useRef(0);
    const lastScoreTierRef = useRef(0);
    const dyingRef = useRef(false);

    const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.Ready);
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);
    const [isInstructionsVisible, setIsInstructionsVisible] = useState(true);
    const [isFreeRoam, setIsFreeRoam] = useState(false);
    const [isRainbowMode, setIsRainbowMode] = useState(false);

    const [camera, setCamera] = useState<Vector>({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 4 });
    const [zoom, setZoom] = useState(1.0);

    // Load high score from local storage
    useEffect(() => {
        const storedHighScore = localStorage.getItem('webslinger_highscore');
        if (storedHighScore) {
            setHighScore(parseInt(storedHighScore, 10));
        }
    }, []);

    const resetGame = useCallback((startPlaying = true) => {
        setIsInstructionsVisible(true);
        dyingRef.current = false;

        const newPlayerRadius = PLAYER_BASE_RADIUS;
        const newPlayerColor = NEON_COLORS[0];
        
        playerRef.current = {
            position: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 4 },
            velocity: { x: 0, y: 0 },
            radius: newPlayerRadius,
            color: newPlayerColor,
        };
        
        webRef.current = { anchor: null, maxLength: 0 };
        particlesRef.current = [];
        setScore(0);
        lastScoreTierRef.current = 0;
        
        if (startPlaying) {
          setIsFreeRoam(false);
          setIsRainbowMode(false);
        }
        
        setCamera({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 4 });
        setZoom(1.0);

        setGameStatus(GameStatus.Ready);
    }, []);
    
    const startGame = useCallback(() => {
        setIsInstructionsVisible(false);
        setGameStatus(GameStatus.Playing);
    }, []);
    
    const handleCodeSubmit = useCallback((code: string) => {
        if (code === '0923') {
            setIsFreeRoam(prev => !prev);
        }
    }, []);

    // Game Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const draw = (timestamp: number) => {
            const dpr = window.devicePixelRatio || 1;
            const logicalWidth = canvas.width / dpr;
            const logicalHeight = canvas.height / dpr;

            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(dpr, dpr);
            
            // Background
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, logicalWidth, logicalHeight);
            
            // Vignette
            const gradient = ctx.createRadialGradient(logicalWidth / 2, logicalHeight / 2, logicalWidth / 3, logicalWidth / 2, logicalHeight / 2, logicalWidth);
            gradient.addColorStop(0, 'rgba(0,0,0,0)');
            gradient.addColorStop(1, 'rgba(50,50,50,0.5)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, logicalWidth, logicalHeight);

            // Camera transform
            ctx.save();
            ctx.translate(logicalWidth / 2, logicalHeight / 2);
            ctx.scale(zoom, zoom);
            ctx.translate(-camera.x, -camera.y);

            // World Border
            if (!isFreeRoam) {
                ctx.strokeStyle = BORDER_COLOR;
                ctx.lineWidth = 4;
                ctx.shadowColor = BORDER_COLOR;
                ctx.shadowBlur = 20;
                ctx.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
                ctx.shadowBlur = 0;
            }
            
            // Particles
            particlesRef.current.forEach(p => {
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha;
                ctx.fillRect(p.position.x - p.radius / 2, p.position.y - p.radius / 2, p.radius, p.radius);
            });
            ctx.globalAlpha = 1;

            // Web
            if (webRef.current.anchor) {
                const web = webRef.current;
                const player = playerRef.current;
                const lineSin = Math.sin(timestamp / 100) * 1.5;
                const lineWidth = 3 + lineSin;
                ctx.beginPath();
                ctx.moveTo(web.anchor!.x, web.anchor!.y);
                ctx.lineTo(player.position.x, player.position.y);
                ctx.strokeStyle = WEB_COLOR;
                ctx.lineWidth = lineWidth;
                ctx.shadowColor = WEB_COLOR;
                ctx.shadowBlur = 15;
                ctx.stroke();

                // Anchor point
                ctx.beginPath();
                ctx.arc(web.anchor!.x, web.anchor!.y, 5, 0, Math.PI * 2);
                ctx.fillStyle = 'white';
                ctx.shadowColor = 'white';
                ctx.shadowBlur = 10;
                ctx.fill();
                ctx.shadowBlur = 0;
            }

            // Player
            if (!dyingRef.current) {
                const player = playerRef.current;
                ctx.beginPath();
                ctx.arc(player.position.x, player.position.y, player.radius, 0, Math.PI * 2);

                if (isRainbowMode) {
                    const gradient = ctx.createLinearGradient(
                        player.position.x - player.radius, player.position.y,
                        player.position.x + player.radius, player.position.y
                    );
                    const offset = (timestamp / 2000) % 1;
                    gradient.addColorStop((0 + offset) % 1, 'red');
                    gradient.addColorStop((0.15 + offset) % 1, 'orange');
                    gradient.addColorStop((0.3 + offset) % 1, 'yellow');
                    gradient.addColorStop((0.45 + offset) % 1, 'green');
                    gradient.addColorStop((0.6 + offset) % 1, 'blue');
                    gradient.addColorStop((0.75 + offset) % 1, 'indigo');
                    gradient.addColorStop((0.9 + offset) % 1, 'violet');
                    ctx.fillStyle = gradient;
                } else {
                    ctx.fillStyle = player.color;
                }

                ctx.shadowColor = isRainbowMode ? 'white' : player.color;
                ctx.shadowBlur = 20;
                ctx.fill();

                // Crown
                if (isRainbowMode) {
                    const crownSize = player.radius * 1.5;
                    const crownY = player.position.y - player.radius - crownSize * 0.2;
                    ctx.fillStyle = '#FFD700';
                    ctx.shadowColor = '#FFD700';
                    ctx.shadowBlur = 10;
                    ctx.beginPath();
                    ctx.moveTo(player.position.x - crownSize / 2, crownY);
                    ctx.lineTo(player.position.x - crownSize / 2, crownY - crownSize * 0.4);
                    ctx.lineTo(player.position.x - crownSize / 4, crownY - crownSize * 0.2);
                    ctx.lineTo(player.position.x, crownY - crownSize * 0.5); // middle point
                    ctx.lineTo(player.position.x + crownSize / 4, crownY - crownSize * 0.2);
                    ctx.lineTo(player.position.x + crownSize / 2, crownY - crownSize * 0.4);
                    ctx.lineTo(player.position.x + crownSize / 2, crownY);
                    ctx.closePath();
                    ctx.fill();
                    
                    // Gems
                    const gemSize = crownSize * 0.1;
                    ctx.fillStyle = '#FF0000'; // Red
                    ctx.fillRect(player.position.x - crownSize / 2 - gemSize/2, crownY - crownSize * 0.4 - gemSize/2, gemSize, gemSize);
                    ctx.fillStyle = '#00FF00'; // Green
                    ctx.fillRect(player.position.x - gemSize/2, crownY - crownSize * 0.5 - gemSize/2, gemSize, gemSize);
                    ctx.fillStyle = '#00FFFF'; // Cyan
                    ctx.fillRect(player.position.x + crownSize / 2 - gemSize/2, crownY - crownSize * 0.4 - gemSize/2, gemSize, gemSize);
                }
            }
            ctx.shadowBlur = 0;
            ctx.restore(); // camera restore
            ctx.restore(); // dpr restore
        };
        
        const update = () => {
            if (gameStatus !== GameStatus.Playing || dyingRef.current) {
              // Still update particles even when dying
              particlesRef.current.forEach((p, index) => {
                  if (p.isDebris) {
                      p.velocity.y += GRAVITY;
                  }
                  p.position.x += p.velocity.x;
                  p.position.y += p.velocity.y;
                  p.alpha -= 0.01;
                  if (p.alpha <= 0) {
                      particlesRef.current.splice(index, 1);
                  }
              });
              return;
            }

            const player = playerRef.current;
            const web = webRef.current;
            
            // Player movement
            // 1. Apply forces (gravity)
            player.velocity.y += GRAVITY;
            
            // 2. Apply friction/damping
            player.velocity.x *= FRICTION;
            player.velocity.y *= FRICTION;
            
            // 3. Calculate next potential position
            let nextX = player.position.x + player.velocity.x;
            let nextY = player.position.y + player.velocity.y;
            
            // 4. Solve constraints (the web)
            if (web.anchor) {
                const dx = nextX - web.anchor.x;
                const dy = nextY - web.anchor.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance > web.maxLength) {
                    const normalX = dx / distance;
                    const normalY = dy / distance;
                    
                    // Correct the position to be on the circle's edge
                    nextX = web.anchor.x + normalX * web.maxLength;
                    nextY = web.anchor.y + normalY * web.maxLength;

                    // Update velocity to reflect the change in position from the constraint
                    player.velocity.x = nextX - player.position.x;
                    player.velocity.y = nextY - player.position.y;
                }
            }

            // 5. Finalize position update
            player.position.x = nextX;
            player.position.y = nextY;


            // Border collision
            if (!isFreeRoam && (
                player.position.x < player.radius || player.position.x > WORLD_WIDTH - player.radius ||
                player.position.y < player.radius || player.position.y > WORLD_HEIGHT - player.radius
            )) {
                dyingRef.current = true;
                // Explode into bits
                const numBits = 50;
                const explosionSpeed = 15;
                for (let i = 0; i < numBits; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const radiusOffset = Math.random() * player.radius;
                    const startPos = {
                        x: player.position.x + Math.cos(angle) * radiusOffset,
                        y: player.position.y + Math.sin(angle) * radiusOffset,
                    };
                    const speed = Math.random() * explosionSpeed + 5;
                    const velocity = {
                        x: Math.cos(angle) * speed + player.velocity.x * 0.3,
                        y: Math.sin(angle) * speed + player.velocity.y * 0.3,
                    };
                    let bitColor = player.color;
                    if (isRainbowMode) {
                        bitColor = NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];
                    }
                    particlesRef.current.push({
                        position: startPos,
                        velocity: velocity,
                        radius: Math.random() * 6 + 2,
                        alpha: 1,
                        color: bitColor,
                        isDebris: true,
                    });
                }
                setTimeout(() => {
                    setGameStatus(GameStatus.GameOver);
                }, 1800);
                return;
            }
            
            // Player trail
            particlesRef.current.push({
                position: { ...player.position },
                velocity: { x: (Math.random() - 0.5), y: (Math.random() - 0.5) },
                radius: player.radius * (Math.random() * 0.3 + 0.4),
                alpha: 1,
                color: isRainbowMode ? '#FFD700' : player.color,
            });
            
            // Particle update
            particlesRef.current.forEach((p, index) => {
                if (p.isDebris) {
                    p.velocity.y += GRAVITY;
                }
                p.position.x += p.velocity.x;
                p.position.y += p.velocity.y;
                p.alpha -= 0.01;
                if (p.alpha <= 0) {
                    particlesRef.current.splice(index, 1);
                }
            });

            // Camera update
            const speed = Math.sqrt(player.velocity.x**2 + player.velocity.y**2);
            const targetZoom = Math.max(0.5, 1 - speed / 100);
            setZoom(prevZoom => prevZoom + (targetZoom - prevZoom) * CAMERA_EASING);
            
            const lookAheadFactor = 5;
            const targetCamera = {
                x: player.position.x + player.velocity.x * lookAheadFactor,
                y: player.position.y + player.velocity.y * lookAheadFactor,
            };
            setCamera(prevCam => ({
                x: prevCam.x + (targetCamera.x - prevCam.x) * CAMERA_EASING,
                y: prevCam.y + (targetCamera.y - prevCam.y) * CAMERA_EASING,
            }));
        };

        const animate = (timestamp: number) => {
            update();
            draw(timestamp);
            gameLoopId.current = requestAnimationFrame(animate);
        };

        gameLoopId.current = requestAnimationFrame(animate);

        return () => {
            if (gameLoopId.current) cancelAnimationFrame(gameLoopId.current);
        };
    }, [gameStatus, isFreeRoam, isRainbowMode, camera, zoom, resetGame]);
    
    // Score & Highscore logic
    useEffect(() => {
        if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('webslinger_highscore', score.toString());
        }

        const scoreTier = Math.floor(score / 10);
        if (scoreTier > lastScoreTierRef.current) {
            lastScoreTierRef.current = scoreTier;
            const newColor = NEON_COLORS[scoreTier % NEON_COLORS.length];
            const newRadius = PLAYER_BASE_RADIUS * (1 + (scoreTier * 0.05));
            playerRef.current.color = newColor;
            playerRef.current.radius = newRadius;
            // Level up particle burst
            for (let i = 0; i < 50; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 8 + 2;
                particlesRef.current.push({
                    position: { ...playerRef.current.position },
                    velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
                    radius: Math.random() * 6 + 3,
                    alpha: 1,
                    color: isRainbowMode ? '#FFD700' : newColor,
                });
            }
        }
    }, [score, highScore, isRainbowMode]);

    // Input Handlers
    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const handleResize = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        
        const handleMouseDown = (e: MouseEvent) => {
            if (gameStatus !== GameStatus.Playing) return;

            const rect = canvas.getBoundingClientRect();
            const mouseX = (e.clientX - rect.left - rect.width / 2) / zoom + camera.x;
            const mouseY = (e.clientY - rect.top - rect.height / 2) / zoom + camera.y;

            const newAnchor = { x: mouseX, y: mouseY };
            const dx = playerRef.current.position.x - newAnchor.x;
            const dy = playerRef.current.position.y - newAnchor.y;
            webRef.current = {
                anchor: newAnchor,
                maxLength: Math.sqrt(dx * dx + dy * dy),
            };
        };

        const handleMouseUp = () => {
            if (gameStatus !== GameStatus.Playing) return;
            if (webRef.current.anchor) { // A swing was just completed.
                setScore(prev => prev + 1);
            }
            webRef.current.anchor = null;
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() === 'p') {
                const now = Date.now();
                if (now - lastPKeyPressTimeRef.current < 500) {
                    pKeyPressCountRef.current += 1;
                } else {
                    pKeyPressCountRef.current = 1;
                }
                lastPKeyPressTimeRef.current = now;
                if (pKeyPressCountRef.current === 3) {
                    setIsRainbowMode(prev => !prev);
                    pKeyPressCountRef.current = 0;
                }
            }
            if (e.key.toLowerCase() === 'q') {
                 const now = Date.now();
                if (now - lastQKeyPressTimeRef.current < 500) {
                    qKeyPressCountRef.current += 1;
                } else {
                    qKeyPressCountRef.current = 1;
                }
                lastQKeyPressTimeRef.current = now;
                if (qKeyPressCountRef.current === 2) {
                    resetGame();
                    qKeyPressCountRef.current = 0;
                }
            }
        };

        container.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('resize', handleResize);
            container.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [gameStatus, zoom, camera, resetGame]);

    return (
        <div ref={containerRef} className="bg-black w-screen h-screen overflow-hidden">
            <Title gameStatus={gameStatus} />
            {gameStatus !== GameStatus.Ready && <ScoreDisplay score={score} highScore={highScore} />}
            <HighScoreDisplay highScore={highScore} />
            <SecretCodeInput onCodeSubmit={handleCodeSubmit} isFreeRoamActive={isFreeRoam}/>

            <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
            
            {gameStatus !== GameStatus.Playing && (
                 <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-50 z-10 pointer-events-none" />
            )}

            {gameStatus === GameStatus.Ready && (
              <div className="z-20">
                <Instructions isVisible={isInstructionsVisible} onStartGame={startGame} />
              </div>
            )}
            
            {gameStatus === GameStatus.GameOver && (
                <div className="z-20">
                    <GameOver onRestart={() => resetGame()} score={score} highScore={highScore} />
                </div>
            )}
        </div>
    );
};

export default App;