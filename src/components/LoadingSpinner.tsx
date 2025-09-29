export const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="text-center relative">
        <h1 className="text-4xl font-bold text-black mb-12 font-sans">EchoEARN</h1>
        <div className="relative">
          {[...Array(10)].map((_, i) => {
            const angle = (i * 36) * (Math.PI / 180); // 360deg / 10 dots = 36deg
            const radius = 40;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            return (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-pulse"
                style={{
                  left: `calc(50% + ${x}px - 4px)`,
                  top: `calc(50% + ${y}px - 4px)`,
                  backgroundColor: `hsl(0, 0%, ${30 + (i * 7)}%)`, // Varying shades of gray
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: "1.2s",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};