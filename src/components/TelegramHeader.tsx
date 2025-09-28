import { MoreHorizontal } from "lucide-react";

interface TelegramHeaderProps {
  showClose?: boolean;
  onClose?: () => void;
}

export const TelegramHeader = ({ showClose = false, onClose }: TelegramHeaderProps) => {
  return (
    <div className="flex items-center justify-between p-4 bg-telegram-header">
      <div className="flex items-center">
        {showClose && (
          <button 
            onClick={onClose}
            className="text-telegram-blue text-sm font-medium mr-4"
          >
            Close
          </button>
        )}
      </div>
      
      <div className="text-center">
        <h1 className="text-foreground text-lg font-semibold">EchoEARN</h1>
        <p className="text-muted-foreground text-xs">mini app</p>
      </div>
      
      <button className="p-2">
        <MoreHorizontal className="h-5 w-5 text-telegram-blue" />
      </button>
    </div>
  );
};