"use client";

import { useState, useEffect } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { Activity, getTransactions } from "@/lib/supabase";
import { ASSETS, USDC_DECIMALS, AssetId } from "@/lib/constants";
import { formatTokenAmount } from "@/lib/jupiter";
import { useActiveWallet } from "@/hooks/useActiveWallet";

export function TransactionHistory() {
  const { authenticated } = usePrivy();
  const activeWallet = useActiveWallet();
  const [txns, setTxns] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const walletAddress = activeWallet?.address;

  useEffect(() => {
    if (!authenticated || !walletAddress) {
      setTxns([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    getTransactions(walletAddress)
      .then(setTxns)
      .catch(() => setTxns([]))
      .finally(() => setLoading(false));
  }, [authenticated, walletAddress]);

  if (!authenticated) return null;

  return (
    <div className="mt-16">
      <h2 className="mb-6 text-xl font-bold">Your Transactions</h2>

      {loading ? (
        <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/30 p-8 text-center">
          <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-300" />
        </div>
      ) : txns.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/30 p-8 text-center text-sm text-zinc-600">
          No transactions yet. Buy some metals to get started.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-800/50">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800/50 bg-zinc-900/50 text-left text-xs font-medium uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-3">Asset</th>
                <th className="px-5 py-3">Paid</th>
                <th className="px-5 py-3">Received</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Tx</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((tx) => {
                const asset = ASSETS[tx.asset_id as AssetId];
                const usdcNum =
                  Number(tx.usdc_amount) / 10 ** USDC_DECIMALS;

                return (
                  <tr
                    key={tx.id}
                    className="border-b border-zinc-800/30 transition-colors last:border-0 hover:bg-zinc-900/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">
                          {asset?.icon ?? "🪙"}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-zinc-200">
                            {asset?.name ?? tx.asset_symbol}
                          </p>
                          <p className="text-xs text-zinc-600">
                            {tx.asset_symbol}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-zinc-300">
                      ${usdcNum.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className="text-sm font-medium"
                        style={{ color: asset?.color ?? "#fafafa" }}
                      >
                        {formatTokenAmount(
                          tx.token_amount,
                          asset?.decimals ?? 9
                        )}{" "}
                        {tx.asset_symbol}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-zinc-500">
                      {new Date(tx.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <a
                        href={`https://solscan.io/tx/${tx.signature}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-zinc-500 underline-offset-2 hover:text-zinc-300 hover:underline"
                      >
                        {tx.signature.slice(0, 4)}...
                        {tx.signature.slice(-4)}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
