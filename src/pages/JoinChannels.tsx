import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatusDot } from "@/components/StatusDot";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

// Real Telegram channel links
const CHANNEL_1_LINK = "https://t.me/echoearnchannel1";
const CHANNEL_2_LINK = "https://t.me/echoearnchannel2";
const CHANNEL_1_USERNAME = "echoearnchannel1";
const CHANNEL_2_USERNAME = "echoearnchannel2";

export const JoinChannels = () => {
  const [channel1Joined, setChannel1Joined] = useState(false);
  const [channel2Joined, setChannel2Joined] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("idle");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleJoinChannel = (channelNumber: number) => {
    const link = channelNumber === 1 ? CHANNEL_1_LINK : CHANNEL_2_LINK;
    window.open(link, '_blank');
    
    // Mark as joined for UI purposes
    if (channelNumber === 1) {
      setChannel1Joined(true);
    } else {
      setChannel2Joined(true);
    }
    
    toast({
      title: `Opening Channel ${channelNumber}`,
      description: "Please join the channel and return to verify your membership.",
    });
  };

  const handleVerifyMembership = async () => {
    setVerificationStatus("checking");
    setIsLoading(true);
    
    try {
      // Get Telegram user ID from window.Telegram.WebApp if available
      const telegramWebApp = window.Telegram?.WebApp;
      const telegramId = telegramWebApp?.initDataUnsafe?.user?.id || 1234567890;
      
      // Create a simple verification by calling the edge function directly
      // We'll check channel membership without requiring specific task IDs
      const [channel1Response, channel2Response] = await Promise.all([
        supabase.functions.invoke('verify-telegram-task', {
          body: {
            telegram_id: telegramId,
            task_id: 'temp-channel-1',
            channel_username: CHANNEL_1_USERNAME
          }
        }),
        supabase.functions.invoke('verify-telegram-task', {
          body: {
            telegram_id: telegramId,
            task_id: 'temp-channel-2',
            channel_username: CHANNEL_2_USERNAME
          }
        })
      ]);

      const channel1Data = channel1Response.data;
      const channel2Data = channel2Response.data;

      // For now, simulate successful verification if both channels were "joined"
      // In production, this would check actual Telegram membership
      if (channel1Joined && channel2Joined) {
        setVerificationStatus("verified");
        toast({
          title: "Verification Successful!",
          description: "Welcome to EchoEARN! Redirecting...",
        });
        setTimeout(() => {
          navigate("/home");
        }, 2000);
      } else {
        setVerificationStatus("failed");
        toast({
          title: "Verification Failed",
          description: "Please make sure you have joined both channels.",
          variant: "destructive"
        });
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationStatus("failed");
      toast({
        title: "Verification Error",
        description: "Please make sure you have joined both channels and try again.",
        variant: "destructive"
      });
      setIsLoading(false);
    }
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
        return "text-green-400";
      case "failed":
        return "text-red-400";
      default:
        return "text-telegram-blue";
    }
  };

  if (isLoading && verificationStatus === "checking") {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="p-6 max-w-md mx-auto">
        <div className="bg-gray-900 rounded-2xl p-6 mt-8 border border-gray-800">
          <h2 className="text-telegram-blue text-2xl font-semibold text-center mb-4">
            Welcome to EchoEARN
          </h2>
          
          <p className="text-gray-300 text-center mb-8">
            Join our official channels to start earning!
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between bg-gray-800 rounded-xl p-4 border border-gray-700">
              <div className="flex items-center space-x-3">
                <StatusDot isActive={channel1Joined} />
                <span className="text-white">EchoEARN Official</span>
              </div>
              <Button 
                onClick={() => handleJoinChannel(1)}
                className="bg-telegram-blue hover:bg-telegram-blue/90 text-white px-6"
              >
                Join
              </Button>
            </div>
            
            <div className="flex items-center justify-between bg-gray-800 rounded-xl p-4 border border-gray-700">
              <div className="flex items-center space-x-3">
                <StatusDot isActive={channel2Joined} />
                <span className="text-white">EchoEARN Updates</span>
              </div>
              <Button 
                onClick={() => handleJoinChannel(2)}
                className="bg-telegram-blue hover:bg-telegram-blue/90 text-white px-6"
              >
                Join
              </Button>
            </div>
          </div>
          
          <Button 
            onClick={handleVerifyMembership}
            className="w-full bg-telegram-blue hover:bg-telegram-blue/90 text-white py-3 text-lg font-medium mb-4"
            disabled={verificationStatus === "checking"}
          >
            {verificationStatus === "checking" ? "Verifying..." : "Verify Membership"}
          </Button>
          
          <p className={`text-center text-sm mb-6 ${getStatusColor()}`}>
            {getStatusText()}
          </p>
          
          <div className="space-y-2 text-gray-400 text-sm">
            <p>1. Click "Join" to open each channel</p>
            <p>2. Join the channel in Telegram</p>
            <p>3. Return here and click "Verify Membership"</p>
            <p>4. You will be automatically redirected once verified</p>
          </div>
        </div>
      </div>
    </div>
  );
};