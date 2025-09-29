import { supabase } from "@/integrations/supabase/client";

export async function rewardReferrer(referredUserId: string, earningAmount: number = 100) {
  try {
    // Get the referred user to find their referrer
    const { data: referredUser } = await supabase
      .from('users')
      .select('referred_by')
      .eq('id', referredUserId)
      .maybeSingle();
    
    if (!referredUser?.referred_by) return;
    
    const referrerId = referredUser.referred_by;
    
    // Update referrer's balance
    const { error: balanceError } = await supabase.rpc('increment_user_balance', {
      user_id: referrerId,
      amount: earningAmount
    });
    
    if (balanceError) {
      console.error('Error updating referrer balance:', balanceError);
      return;
    }
    
    // Create or update referral record
    const { error: referralError } = await supabase
      .from('referrals')
      .upsert({
        referrer_id: referrerId,
        referred_id: referredUserId,
        reward_amount: earningAmount
      });
    
    if (referralError) {
      console.error('Error creating referral record:', referralError);
      return;
    }
    
    // Record earning
    const { error: earningError } = await supabase
      .from('earnings')
      .insert({
        user_id: referrerId,
        amount: earningAmount,
        source: 'referral',
        description: 'Referral bonus'
      });
      
    if (earningError) {
      console.error('Error recording referral earning:', earningError);
    }
    
    console.log(`Rewarded referrer ${referrerId} with ${earningAmount} points`);
  } catch (error) {
    console.error('Error in rewardReferrer:', error);
  }
}