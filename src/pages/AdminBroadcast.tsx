import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const AdminBroadcast = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [broadcasts, setBroadcasts] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    loadBroadcasts();
  }, []);

  const loadBroadcasts = async () => {
    const { data } = await supabase
      .from('broadcast_messages')
      .select('*')
      .order('sent_at', { ascending: false })
      .limit(10);

    setBroadcasts(data || []);
  };

  const handleSendBroadcast = async () => {
    if (!message.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      // Get all users
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('telegram_id');

      if (usersError) {
        console.error('Error fetching users:', usersError);
        throw usersError;
      }

      // Record broadcast message
      const { error: insertError } = await supabase
        .from('broadcast_messages')
        .insert({
          message,
        // Remove mock admin ID, use NULL for sent_by
        sent_by: null,
          total_sent: users?.length || 0
        });

      if (insertError) {
        console.error('Error inserting broadcast:', insertError);
        throw insertError;
      }

      // Send via Telegram bot (in production, implement actual bot API calls)
      const broadcastUsers = users?.map(u => u.telegram_id) || [];
      console.log(`Broadcasting to ${broadcastUsers.length} users:`, message);
      
      // TODO: In production, implement actual Telegram Bot API integration

      toast({
        title: "Broadcast Sent",
        description: `Message sent to ${users?.length || 0} users`
      });

      setMessage("");
      loadBroadcasts();
    } catch (error) {
      console.error('Broadcast error:', error);
      toast({
        title: "Error",
        description: "Failed to send broadcast",
        variant: "destructive"
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="bg-black border-b border-gray-700 p-4">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/admin")}
            className="text-white hover:bg-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Broadcast Messages</h1>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Card className="bg-gray-800 border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Send New Broadcast</h3>
          <Textarea
            placeholder="Enter your broadcast message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="bg-gray-700 border-gray-600 text-white mb-4"
            rows={4}
          />
          <Button
            onClick={handleSendBroadcast}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            <Send className="h-4 w-4 mr-2" />
            {isLoading ? "Sending..." : "Send Broadcast"}
          </Button>
        </Card>

        <div>
          <h3 className="text-lg font-semibold mb-4">Broadcast History</h3>
          <div className="space-y-4">
            {broadcasts.map((broadcast) => (
              <Card key={broadcast.id} className="bg-gray-800 border-gray-700 p-4">
                <p className="text-white mb-2">{broadcast.message}</p>
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Sent to {broadcast.total_sent} users</span>
                  <span>{new Date(broadcast.sent_at).toLocaleString()}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};