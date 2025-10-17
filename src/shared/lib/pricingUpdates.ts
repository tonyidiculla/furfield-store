import { supabase } from '@/integrations/supabase/client';

// Global state for tracking pricing updates
let lastUpdateTimestamp = 0;
let updateListeners: Array<() => void> = [];

/**
 * Subscribe to pricing updates (PPP multipliers, package markups, etc.)
 */
export function subscribeToPricingUpdates(callback: () => void) {
  updateListeners.push(callback);
  
  // Return unsubscribe function
  return () => {
    updateListeners = updateListeners.filter(listener => listener !== callback);
  };
}

/**
 * Notify all subscribers about pricing updates
 */
export function notifyPricingUpdate() {
  console.log('Notifying pricing update to', updateListeners.length, 'listeners');
  updateListeners.forEach(callback => {
    try {
      callback();
    } catch (error) {
      console.error('Error in pricing update listener:', error);
    }
  });
}

/**
 * Check for pricing data updates and refresh if needed
 */
export async function checkForPricingUpdates(): Promise<boolean> {
  try {
    
    // Check PPP multipliers update timestamp
    const { data: pppData } = await supabase
      .from('global_ppp_multipliers')
      .select('updated_at')
      .order('updated_at', { ascending: false })
      .limit(1);
    
    // Check modules data update timestamp using the RPC function timestamp
    // Since the RPC reads from global.modules_master_l01, we'll check that table directly
    const { data: moduleData, error: moduleError } = await supabase
      .from('global_location_currency_master_l01')
      .select('updated_at')
      .order('updated_at', { ascending: false })
      .limit(1);
    
    const latestPPPUpdate = pppData?.[0]?.updated_at ? new Date(pppData[0].updated_at).getTime() : 0;
    const latestModuleUpdate = moduleData?.[0]?.updated_at ? new Date(moduleData[0].updated_at).getTime() : 0;
    const latestUpdate = Math.max(latestPPPUpdate, latestModuleUpdate);
    
    if (latestUpdate > lastUpdateTimestamp) {
      console.log('Pricing data updated, refreshing...');
      lastUpdateTimestamp = latestUpdate;
      
      // Refresh PPP multipliers in localStorage
      await refreshPPPMultipliers();
      
      // Pricing cache is now handled by edge function calls
      console.log('Pricing data updated - edge function will handle fresh calculations');
      
      // Notify all subscribers
      notifyPricingUpdate();
      
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error checking for pricing updates:', error);
    return false;
  }
}

/**
 * Refresh PPP multipliers from database
 */
export async function refreshPPPMultipliers(): Promise<void> {
  try {
    console.log('Refreshing PPP multipliers from database...');
    
    const { data: pppData, error } = await supabase
      .from('global_ppp_multipliers')
      .select('*');
    
    if (error) {
      console.error('Error loading PPP multipliers:', error);
      return;
    }
    
    if (pppData) {
      const multipliers: Record<string, number> = {};
      pppData.forEach((row: any) => {
        multipliers[row.currency_code] = row.multiplier;
      });
      
      console.log('Updated PPP multipliers:', multipliers);
      localStorage.setItem('globalPPPMultipliers', JSON.stringify(multipliers));
    }
  } catch (error) {
    console.error('Failed to refresh PPP multipliers:', error);
  }
}

/**
 * Initialize pricing update monitoring
 */
export function initializePricingUpdates(): () => void {
  console.log('Initializing pricing update monitoring...');
  
  // Set initial timestamp
  lastUpdateTimestamp = Date.now();
  
  // Check for updates every 15 seconds
  const updateInterval = setInterval(checkForPricingUpdates, 15000);
  
  // Return cleanup function
  return () => {
    clearInterval(updateInterval);
    updateListeners = [];
  };
}