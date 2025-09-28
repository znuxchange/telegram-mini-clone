interface StatusDotProps {
  isActive: boolean;
}

export const StatusDot = ({ isActive }: StatusDotProps) => {
  return (
    <div className={`w-3 h-3 rounded-full ${isActive ? "bg-status-green" : "bg-status-red"}`} />
  );
};