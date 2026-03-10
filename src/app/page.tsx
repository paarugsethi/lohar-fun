"use client";

import { useState, useEffect, useCallback } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { Header } from "@/components/Header";
import { AssetCard } from "@/components/AssetCard";
import { BuyModal } from "@/components/BuyModal";
import { TransactionHistory } from "@/components/TransactionHistory";
import { ASSET_LIST, USDC_MINT, USDC_DECIMALS, Asset } from "@/lib/constants";
import { JUPITER_ULTRA_API } from "@/lib/constants";
import { useActiveWallet } from "@/hooks/useActiveWallet";

export default function Home() {
  const { authenticated, user } = usePrivy();
  const activeWallet = useActiveWallet();
  const [prices, setPrices] = useState<Record<string, string | null>>({});
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  const sessionKey = authenticated
    ? `${user?.id ?? ""}-${activeWallet?.address ?? ""}`
    : "anon";

  useEffect(() => {
    if (!authenticated) {
      setSelectedAsset(null);
    }
  }, [authenticated]);

  const fetchPrices = useCallback(async () => {
    setLoadingPrices(true);
    const newPrices: Record<string, string | null> = {};

    await Promise.all(
      ASSET_LIST.map(async (asset) => {
        try {
          const oneUnit = (10 ** USDC_DECIMALS).toString();
          const params = new URLSearchParams({
            inputMint: USDC_MINT,
            outputMint: asset.mint,
            amount: oneUnit,
          });

          const headers: Record<string, string> = {};
          if (process.env.NEXT_PUBLIC_JUPITER_API_KEY) {
            headers["x-api-key"] = process.env.NEXT_PUBLIC_JUPITER_API_KEY;
          }

          const res = await fetch(`${JUPITER_ULTRA_API}/order?${params}`, {
            headers,
          });
          if (!res.ok) throw new Error("Price fetch failed");

          const data = await res.json();
          if (data.outAmount) {
            const tokensPerUsdc =
              Number(data.outAmount) / 10 ** asset.decimals;
            if (tokensPerUsdc > 0) {
              const pricePerToken = 1 / tokensPerUsdc;
              newPrices[asset.id] = pricePerToken.toFixed(2);
            }
          }
        } catch {
          newPrices[asset.id] = null;
        }
      })
    );

    setPrices(newPrices);
    setLoadingPrices(false);
  }, []);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30_000);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  return (
    <div className="min-h-screen">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-12 text-center">
          <h1 className="mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Buy Metals on{" "}
            <span className="text-gradient-gold">Solana</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg text-zinc-500">
            Trade tokenized Gold, Silver, and Copper with USDC.
            <br />
            Powered by Jupiter Ultra and Helius.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ASSET_LIST.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              price={prices[asset.id] ?? null}
              loading={loadingPrices}
              onBuy={setSelectedAsset}
            />
          ))}
        </div>

        <TransactionHistory key={sessionKey} />

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-6 rounded-2xl border border-zinc-800/50 bg-zinc-900/30 px-8 py-5">
            <div className="text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
                Settlement
              </p>
              <p className="text-sm font-medium text-zinc-400">Solana</p>
            </div>
            <div className="h-8 w-px bg-zinc-800" />
            <div className="text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
                DEX Routing
              </p>
              <p className="text-sm font-medium text-zinc-400">
                Jupiter Ultra
              </p>
            </div>
            <div className="h-8 w-px bg-zinc-800" />
            <div className="text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
                RPC
              </p>
              <p className="text-sm font-medium text-zinc-400">Helius</p>
            </div>
            <div className="h-8 w-px bg-zinc-800" />
            <div className="text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
                Tokens By
              </p>
              <p className="text-sm font-medium text-zinc-400">
                Remora Markets
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-800/50 py-8 text-center text-sm text-zinc-600">
        lohar.fun — tokenized metals on Solana
      </footer>

      {selectedAsset && (
        <BuyModal
          key={`${selectedAsset.id}-${sessionKey}`}
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
        />
      )}
    </div>
  );
}
