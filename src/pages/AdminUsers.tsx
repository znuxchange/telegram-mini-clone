import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Ban, CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [bannedUsers, setBannedUsers] = useState(new Set());
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
    loadBannedUsers();
  }, []);

  const loadUsers = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    setUsers(data || []);
  };

  const loadBannedUsers = async () => {
    const { data } = await supabase
      .from('user_bans')
      .select('user_id')
      .eq('is_banned', true);

    setBannedUsers(new Set(data?.map(ban => ban.user_id) || []));
  };

  const handleBanUser = async (userId, isBanned) => {
    try {
      if (isBanned) {
        // Unban user
        const { error } = await supabase
          .from('user_bans')
          .update({
            is_banned: false,
            unbanned_at: new Date().toISOString()
          })
          .eq('user_id', userId);

        if (error) throw error;
        
        setBannedUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });

        toast({
          title: "User Unbanned",
          description: "User has been successfully unbanned"
        });
      } else {
        // Ban user
        const { error } = await supabase
          .from('user_bans')
          .insert({
            user_id: userId,
            banned_by: '00000000-0000-0000-0000-000000000000', // Mock admin ID
            reason: 'Banned by admin',
            is_banned: true
          });

        if (error) throw error;

        setBannedUsers(prev => new Set([...prev, userId]));

        toast({
          title: "User Banned",
          description: "User has been successfully banned"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update user status",
        variant: "destructive"
      });
    }
  };

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      loadUsers();
      return;
    }

    const filtered = users.filter(user => 
      user.telegram_id?.toString().includes(searchTerm) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.first_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setUsers(filtered);
  };

  const filteredUsers = searchTerm
    ? users.filter(user => 
        user.telegram_id?.toString().includes(searchTerm) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.first_name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : users;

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
          <h1 className="text-xl font-bold">Users Management</h1>
        </div>
      </div>

      <div className="p-4">
        <Card className="bg-gray-800 border-gray-700 p-4 mb-6">
          <div className="flex space-x-2">
            <Input
              placeholder="Search by Telegram ID or username"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-gray-700 border-gray-600 text-white"
            />
            <Button
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          {filteredUsers.length === 0 ? (
            <Card className="bg-gray-800 border-gray-700 p-6">
              <p className="text-center text-gray-300">No users found</p>
            </Card>
          ) : (
            filteredUsers.map((user) => {
              const isBanned = bannedUsers.has(user.id);
              return (
                <Card key={user.id} className="bg-gray-800 border-gray-700 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-white">
                        {user.first_name || user.username || 'Unknown User'}
                      </h3>
                      <p className="text-sm text-gray-400">@{user.username}</p>
                      <p className="text-xs text-gray-500">ID: {user.telegram_id}</p>
                    </div>
                    <Badge variant={isBanned ? "destructive" : "default"}>
                      {isBanned ? "Banned" : "Active"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-400">Balance</p>
                      <p className="font-semibold text-white">{user.available_balance || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Total Earnings</p>
                      <p className="text-white">{user.total_earnings || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Referrals</p>
                      <p className="text-white">{user.total_referrals || 0}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-400">Joined</p>
                    <p className="text-white">{new Date(user.created_at).toLocaleDateString()}</p>
                  </div>

                  <Button
                    onClick={() => handleBanUser(user.id, isBanned)}
                    className={`w-full ${
                      isBanned 
                        ? "bg-green-600 hover:bg-green-700" 
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {isBanned ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Unban User
                      </>
                    ) : (
                      <>
                        <Ban className="h-4 w-4 mr-2" />
                        Ban User
                      </>
                    )}
                  </Button>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};