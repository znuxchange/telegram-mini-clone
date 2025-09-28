export const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <div className="relative">
          <h1 className="text-4xl font-bold text-foreground mb-8">EchoEARN</h1>
          <div className="flex items-center justify-center space-x-2">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse"
                style={{
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: "1.6s",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};