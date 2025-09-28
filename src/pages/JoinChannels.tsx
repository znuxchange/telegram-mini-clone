import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TelegramHeader } from "@/components/TelegramHeader";
import { StatusDot } from "@/components/StatusDot";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export const JoinChannels = () => {
  const [channel1Joined, setChannel1Joined] = useState(false);
  const [channel2Joined, setChannel2Joined] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("idle");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleJoinChannel = (channelNumber: number) => {
    // Simulate opening Telegram channel
    if (channelNumber === 1) {
      setChannel1Joined(true);
    } else {
      setChannel2Joined(true);
    }
    toast({
      title: `Joined Channel ${channelNumber}`,
      description: "Please return and verify your membership.",
    });
  };

  const handleVerifyMembership = async () => {
    setVerificationStatus("checking");
    setIsLoading(true);
    
    // Simulate verification process
    setTimeout(() => {
      if (channel1Joined && channel2Joined) {
        setVerificationStatus("verified");
        setTimeout(() => {
          navigate("/home");
        }, 2000);
      } else {
        setVerificationStatus("failed");
        setIsLoading(false);
      }
    }, 2000);
  };

  const getStatusText = () => {
    switch (verificationStatus) {
      case "checking":
        return "Checking your current status...";
      case "verified":
        return "Already verified! Redirecting...";
      case "failed":
        return "Must join both channels";
      default:
        return "Checking your current status...";
    }
  };

  const getStatusColor = () => {
    switch (verificationStatus) {
      case "verified":
        return "text-success";
      case "failed":
        return "text-destructive";
      default:
        return "text-telegram-blue";
    }
  };

  if (isLoading && verificationStatus === "checking") {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-background">
      <TelegramHeader showClose />
      
      <div className="p-6 max-w-md mx-auto">
        <div className="bg-card rounded-2xl p-6 mt-8">
          <h2 className="text-telegram-blue text-2xl font-semibold text-center mb-4">
            Join Our Channels
          </h2>
          
          <p className="text-muted-foreground text-center mb-8">
            Welcome, Dev Watkins! Please join our channels to continue.
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between bg-secondary rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <StatusDot isActive={channel1Joined} />
                <span className="text-foreground">Channel 1</span>
              </div>
              <Button 
                onClick={() => handleJoinChannel(1)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6"
              >
                Join
              </Button>
            </div>
            
            <div className="flex items-center justify-between bg-secondary rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <StatusDot isActive={channel2Joined} />
                <span className="text-foreground">Channel 2</span>
              </div>
              <Button 
                onClick={() => handleJoinChannel(2)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6"
              >
                Join
              </Button>
            </div>
          </div>
          
          <Button 
            onClick={handleVerifyMembership}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 text-lg font-medium mb-4"
            disabled={verificationStatus === "checking"}
          >
            Verify Membership
          </Button>
          
          <p className={`text-center text-sm mb-6 ${getStatusColor()}`}>
            {getStatusText()}
          </p>
          
          <div className="space-y-2 text-muted-foreground text-sm">
            <p>1. Click "Join" to open each channel</p>
            <p>2. Join the channel in Telegram</p>
            <p>3. Return here and click "Verify Membership"</p>
            <p>4. You will be automatically redirected once verified</p>
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate("/admin/login")}
            className="text-muted-foreground text-xs"
          >
            Admin Access
          </Button>
        </div>
      </div>
    </div>
  );
};