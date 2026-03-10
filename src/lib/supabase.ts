import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Activity {
  id: string;
  wallet_address: string;
  asset_id: string;
  asset_symbol: string;
  usdc_amount: string;
  token_amount: string;
  signature: string;
  created_at: string;
}

export async function recordTransaction(tx: Omit<Activity, "id" | "created_at">) {
  const { error } = await supabase.from("activity").insert(tx);
  if (error) throw error;
}

export async function getTransactions(walletAddress: string): Promise<Activity[]> {
  const { data, error } = await supabase
    .from("activity")
    .select("*")
    .eq("wallet_address", walletAddress)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return data ?? [];
}
