"use client";

import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useActiveWallet } from "@/hooks/useActiveWallet";

export function Header() {
  const { ready, authenticated, login, logout, user } = usePrivy();
  const activeWallet = useActiveWallet();
  const [showWallet, setShowWallet] = useState(false);
  const [copied, setCopied] = useState(false);

  const walletAddress = activeWallet?.address;

  const displayName = user?.email?.address
    ? user.email.address.split("@")[0]
    : walletAddress
      ? `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`
      : "User";

  const copyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">⚒️</span>
          <span className="font-display text-xl font-bold tracking-tight">
            lohar
            <span className="text-zinc-500">.fun</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {ready && !authenticated && (
            <button
              onClick={login}
              className="rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 px-5 py-2 text-sm font-semibold text-zinc-950 transition-all hover:from-amber-400 hover:to-yellow-500 hover:shadow-lg hover:shadow-amber-500/20"
            >
              Sign In
            </button>
          )}
          {ready && authenticated && (
            <div className="relative flex items-center gap-3">
              {walletAddress && (
                <button
                  onClick={() => setShowWallet(!showWallet)}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-300"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                  </svg>
                  {displayName}
                </button>
              )}

              {showWallet && walletAddress && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowWallet(false)}
                  />
                  <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-zinc-800 bg-zinc-900 p-4 shadow-2xl">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-zinc-600">
                      Your Wallet
                    </p>
                    <div className="mb-3 flex items-center gap-2">
                      <p className="min-w-0 flex-1 truncate font-mono text-sm text-zinc-300">
                        {walletAddress}
                      </p>
                      <button
                        onClick={copyAddress}
                        className="shrink-0 rounded-md border border-zinc-700 px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-300"
                      >
                        {copied ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mb-3 text-xs text-zinc-600">
                      Send USDC (Solana) to this address to fund your wallet.
                    </p>
                    <button
                      onClick={() => {
                        setShowWallet(false);
                        logout();
                      }}
                      className="w-full rounded-lg border border-zinc-800 py-2 text-xs font-medium text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-300"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              )}

              {!showWallet && (
                <button
                  onClick={logout}
                  className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-300"
                >
                  Sign Out
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
