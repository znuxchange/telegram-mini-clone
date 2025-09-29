import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const AdminWithdrawals = () => {
  const navigate = useNavigate();
  const [withdrawals, setWithdrawals] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    loadWithdrawals();
  }, []);

  const loadWithdrawals = async () => {
    const { data } = await supabase
      .from('withdrawal_requests')
      .select(`
        *,
        users (
          first_name,
          username,
          telegram_id
        )
      `)
      .order('created_at', { ascending: false });

    setWithdrawals(data || []);
  };

  const handleStatusUpdate = async (withdrawalId: string, status: string, notes = '') => {
    try {
      const { error } = await supabase
        .from('withdrawal_requests')
        .update({
          status,
          admin_notes: notes,
          processed_at: new Date().toISOString(),
        // Remove mock admin ID, use NULL for processed_by
        processed_by: null
        })
        .eq('id', withdrawalId);

      if (error) {
        console.error('Update error:', error);
        throw error;
      }

      toast({
        title: "Status Updated",
        description: `Withdrawal request ${status}`
      });

      loadWithdrawals();
    } catch (error) {
      console.error('Status update error:', error);
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive"
      });
    }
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
          <h1 className="text-xl font-bold">Withdrawal Requests</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {withdrawals.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700 p-6">
            <p className="text-center text-gray-300">No withdrawal requests found</p>
          </Card>
        ) : (
          withdrawals.map((withdrawal) => (
            <Card key={withdrawal.id} className="bg-gray-800 border-gray-700 p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-white">
                    {withdrawal.users?.first_name || withdrawal.users?.username || 'Unknown User'}
                  </h3>
                  <p className="text-sm text-gray-400">@{withdrawal.users?.username}</p>
                  <p className="text-xs text-gray-500">ID: {withdrawal.users?.telegram_id}</p>
                </div>
                <Badge
                  variant={
                    withdrawal.status === 'approved'
                      ? 'default'
                      : withdrawal.status === 'rejected'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {withdrawal.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-400">Amount</p>
                  <p className="font-semibold text-white">{withdrawal.amount} points</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Payment Method</p>
                  <p className="text-white">{withdrawal.payment_method}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Wallet Address</p>
                  <p className="text-white text-xs break-all">{withdrawal.wallet_address}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Date</p>
                  <p className="text-white">{new Date(withdrawal.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {withdrawal.admin_notes && (
                <div className="mb-4">
                  <p className="text-sm text-gray-400">Admin Notes</p>
                  <p className="text-white">{withdrawal.admin_notes}</p>
                </div>
              )}

              {withdrawal.status === 'pending' && (
                <div className="flex space-x-2">
                  <Button
                    onClick={() => handleStatusUpdate(withdrawal.id, 'approved')}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Accept
                  </Button>
                  <Button
                    onClick={() => handleStatusUpdate(withdrawal.id, 'rejected', 'Rejected by admin')}
                    className="flex-1 bg-red-600 hover:bg-red-700"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
};