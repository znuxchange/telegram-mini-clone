import { useState } from "react";
import { TelegramHeader } from "@/components/TelegramHeader";
import { UserProfile } from "@/components/UserProfile";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const platforms = [
  { id: "TG", label: "TG", active: true },
  { id: "FB", label: "FB", active: false },
  { id: "TT", label: "TT", active: false },
  { id: "WEB", label: "WEB", active: false },
];

const channels = [
  {
    name: "FTearning72",
    description: "Earn daily with us, no investment needed",
    reward: "+40",
    joined: false,
  },
  {
    name: "verifiedupdates",
    description: "Join the channel and make sure you are active",
    reward: "+80",
    joined: false,
  },
  {
    name: "zyy updates",
    description: "Join zyy updates and earn daily income",
    reward: "+50",
    joined: false,
  },
  {
    name: "flexref4ref",
    description: "Join flexref4ref channel for daily rewards",
    reward: "+50",
    joined: false,
  },
];

export const Tasks = () => {
  const [activeTab, setActiveTab] = useState("TG");
  const [channelStates, setChannelStates] = useState(channels);

  const handleJoinChannel = (index: number) => {
    const newStates = [...channelStates];
    newStates[index].joined = true;
    setChannelStates(newStates);
  };

  const handleClaimReward = (index: number) => {
    console.log(`Claiming reward for channel ${index}`);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="flex items-center justify-between p-4 bg-telegram-header">
        <h1 className="text-foreground text-xl font-bold">EchoEARN</h1>
        <UserProfile name="Dev Watkins" username="@devwatkin" />
      </div>
      
      <div className="p-4 space-y-6">
        <div className="flex space-x-2">
          {platforms.map((platform) => (
            <Button
              key={platform.id}
              onClick={() => setActiveTab(platform.id)}
              variant={activeTab === platform.id ? "default" : "outline"}
              className={`px-6 ${
                activeTab === platform.id 
                  ? "bg-foreground text-background" 
                  : "bg-card text-foreground border-border"
              }`}
            >
              {platform.label}
            </Button>
          ))}
        </div>
        
        <div>
          <h3 className="text-foreground text-lg font-semibold mb-4">Join Channels</h3>
          <div className="space-y-3">
            {channelStates.map((channel, index) => (
              <Card key={index} className="bg-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-foreground font-semibold">{channel.name}</h4>
                  <span className="text-success font-bold">{channel.reward}</span>
                </div>
                <p className="text-muted-foreground text-sm mb-4">{channel.description}</p>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => handleJoinChannel(index)}
                    className="bg-background text-foreground border border-border flex-1"
                    disabled={channel.joined}
                  >
                    {channel.joined ? "Joined" : "Join"}
                  </Button>
                  <Button
                    onClick={() => handleClaimReward(index)}
                    variant="outline"
                    className="flex-1 border-border text-foreground"
                    disabled={!channel.joined}
                  >
                    Claim
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};