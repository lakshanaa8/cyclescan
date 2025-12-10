import { useEffect, useState } from "react";

interface Feather {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  rotation: number;
  opacity: number;
}

const FloatingFeathers = () => {
  const [feathers, setFeathers] = useState<Feather[]>([]);

  useEffect(() => {
    const generateFeathers = () => {
      const newFeathers: Feather[] = [];
      for (let i = 0; i < 12; i++) {
        newFeathers.push({
          id: i,
          left: Math.random() * 100,
          delay: Math.random() * 8,
          duration: 10 + Math.random() * 10,
          size: 20 + Math.random() * 30,
          rotation: Math.random() * 360,
          opacity: 0.3 + Math.random() * 0.4,
        });
      }
      setFeathers(newFeathers);
    };

    generateFeathers();
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {feathers.map((feather) => (
        <div
          key={feather.id}
          className="absolute animate-feather-fall"
          style={{
            left: `${feather.left}%`,
            animationDelay: `${feather.delay}s`,
            animationDuration: `${feather.duration}s`,
            opacity: feather.opacity,
          }}
        >
          <svg
            width={feather.size}
            height={feather.size * 2.5}
            viewBox="0 0 40 100"
            fill="none"
            style={{
              transform: `rotate(${feather.rotation}deg)`,
            }}
            className="animate-feather-sway"
          >
            {/* Feather shape */}
            <path
              d="M20 0 C25 15, 38 25, 38 50 C38 75, 25 90, 20 100 C15 90, 2 75, 2 50 C2 25, 15 15, 20 0"
              fill="hsl(345, 55%, 65%)"
              className="drop-shadow-sm"
            />
            {/* Feather center spine */}
            <path
              d="M20 5 L20 95"
              stroke="hsl(345, 45%, 55%)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Feather details - left barbs */}
            <path
              d="M20 20 C12 25, 8 30, 6 35
                 M20 35 C12 40, 8 45, 5 50
                 M20 50 C12 55, 8 60, 5 65
                 M20 65 C12 70, 8 75, 6 80"
              stroke="hsl(345, 50%, 60%)"
              strokeWidth="0.8"
              fill="none"
              opacity="0.6"
            />
            {/* Feather details - right barbs */}
            <path
              d="M20 20 C28 25, 32 30, 34 35
                 M20 35 C28 40, 32 45, 35 50
                 M20 50 C28 55, 32 60, 35 65
                 M20 65 C28 70, 32 75, 34 80"
              stroke="hsl(345, 50%, 60%)"
              strokeWidth="0.8"
              fill="none"
              opacity="0.6"
            />
            {/* Gradient overlay for depth */}
            <defs>
              <linearGradient id={`featherGrad${feather.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(345, 65%, 75%)" stopOpacity="0.6" />
                <stop offset="50%" stopColor="hsl(345, 55%, 65%)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="hsl(15, 60%, 70%)" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            <path
              d="M20 0 C25 15, 38 25, 38 50 C38 75, 25 90, 20 100 C15 90, 2 75, 2 50 C2 25, 15 15, 20 0"
              fill={`url(#featherGrad${feather.id})`}
            />
          </svg>
        </div>
      ))}
    </div>
  );
};

export default FloatingFeathers;
