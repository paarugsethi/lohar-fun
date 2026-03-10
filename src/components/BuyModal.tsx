"use client";

import { useState, useEffect, useCallback } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { VersionedTransaction, Connection } from "@solana/web3.js";
import { Asset, USDC_MINT, USDC_DECIMALS, HELIUS_RPC_URL } from "@/lib/constants";
import { getSwapOrder, executeSwap, formatTokenAmount } from "@/lib/jupiter";
import { recordTransaction } from "@/lib/supabase";
import { useActiveWallet } from "@/hooks/useActiveWallet";

interface BuyModalProps {
  asset: Asset;
  onClose: () => void;
}

type SwapState =
  | "idle"
  | "quoting"
  | "quoted"
  | "signing"
  | "executing"
  | "success"
  | "error";

export function BuyModal({ asset, onClose }: BuyModalProps) {
  const { authenticated, login } = usePrivy();
  const solanaWallet = useActiveWallet();
  const [amount, setAmount] = useState("");
  const [state, setState] = useState<SwapState>("idle");
  const [quote, setQuote] = useState<{
    requestId: string;
    transaction: string;
    outAmount: string;
  } | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usdcBalance, setUsdcBalance] = useState<string | null>(null);

  const walletAddress = solanaWallet?.address;

  useEffect(() => {
    setUsdcBalance(null);

    if (!authenticated || !walletAddress) return;

    async function fetchUsdcBalance() {
      try {
        const connection = new Connection(HELIUS_RPC_URL);
        const { PublicKey } = await import("@solana/web3.js");
        const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
          new PublicKey(walletAddress!),
          { mint: new PublicKey(USDC_MINT) }
        );
        const account = tokenAccounts.value[0];
        if (account) {
          const bal =
            account.account.data.parsed.info.tokenAmount.uiAmountString;
          setUsdcBalance(bal);
        } else {
          setUsdcBalance("0.00");
        }
      } catch {
        setUsdcBalance(null);
      }
    }

    fetchUsdcBalance();
  }, [authenticated, walletAddress]);

  const getQuote = useCallback(async () => {
    if (!amount || !walletAddress || parseFloat(amount) <= 0) return;

    setState("quoting");
    setError(null);
    setQuote(null);

    try {
      const order = await getSwapOrder(
        asset.mint,
        parseFloat(amount),
        walletAddress
      );
      setQuote({
        requestId: order.requestId,
        transaction: order.transaction,
        outAmount: order.outAmount,
      });
      setState("quoted");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get quote");
      setState("error");
    }
  }, [amount, walletAddress, asset.mint]);

  useEffect(() => {
    if (!amount || parseFloat(amount) <= 0 || !walletAddress) {
      setState("idle");
      setQuote(null);
      return;
    }

    const timer = setTimeout(getQuote, 800);
    return () => clearTimeout(timer);
  }, [amount, walletAddress, getQuote]);

  const handleSwap = async () => {
    if (!quote || !solanaWallet) return;

    setState("signing");
    setError(null);

    try {
      const transactionBytes = Uint8Array.from(
        atob(quote.transaction),
        (c) => c.charCodeAt(0)
      );
      const transaction = VersionedTransaction.deserialize(transactionBytes);

      const signedTx = await solanaWallet.signTransaction(transaction);

      const signedBase64 = btoa(
        String.fromCharCode(...signedTx.serialize())
      );

      setState("executing");

      const result = await executeSwap(quote.requestId, signedBase64);

      if (result.status === "Success") {
        setSignature(result.signature);
        setState("success");

        recordTransaction({
          wallet_address: walletAddress!,
          asset_id: asset.id,
          asset_symbol: asset.symbol,
          usdc_amount: (parseFloat(amount) * 10 ** USDC_DECIMALS).toString(),
          token_amount: quote.outAmount,
          signature: result.signature,
        }).catch(() => {});
      } else {
        throw new Error(result.error || "Swap failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction failed");
      setState("error");
    }
  };

  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasNoBalance = usdcBalance !== null && parseFloat(usdcBalance) === 0;

  const presetAmounts = [5, 10, 25, 50, 100];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{asset.icon}</span>
            <div>
              <h2 className="text-lg font-bold">Buy {asset.name}</h2>
              <p className="text-xs text-zinc-500">{asset.symbol} with USDC</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
          >
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {!authenticated ? (
            <div className="text-center py-8">
              <p className="mb-4 text-zinc-400">Sign in to start trading</p>
              <button
                onClick={login}
                className="rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-all hover:from-amber-400 hover:to-yellow-500"
              >
                Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-zinc-400">
                    Amount (USDC)
                  </label>
                  {usdcBalance !== null && (
                    <button
                      onClick={() => setAmount(usdcBalance)}
                      className="text-xs text-zinc-500 transition-colors hover:text-zinc-300"
                    >
                      Balance: <span className="font-medium text-zinc-400">{usdcBalance} USDC</span>
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-800/50 px-4 py-3.5 pr-16 text-lg font-medium text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
                    disabled={state === "signing" || state === "executing"}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-zinc-500">
                    USDC
                  </span>
                </div>
              </div>

              {hasNoBalance && walletAddress && (
                <div className="mb-5 rounded-xl border border-amber-800/40 bg-amber-950/20 p-4">
                  <p className="mb-2.5 text-sm font-medium text-amber-400">
                    Deposit USDC to start trading
                  </p>
                  <p className="mb-3 text-xs text-zinc-500">
                    Send USDC (Solana) to your wallet address below.
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2">
                      <p className="truncate font-mono text-xs text-zinc-300">
                        {walletAddress}
                      </p>
                    </div>
                    <button
                      onClick={copyAddress}
                      className="shrink-0 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-300"
                    >
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              )}

              <div className="mb-6 flex flex-wrap gap-2">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setAmount(preset.toString())}
                    className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-300"
                    disabled={state === "signing" || state === "executing"}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              {state === "quoting" && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-800/30 p-4">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-300" />
                  <span className="text-sm text-zinc-400">
                    Fetching best price...
                  </span>
                </div>
              )}

              {quote && (state === "quoted" || state === "signing" || state === "executing") && (
                <div className="mb-4 rounded-xl border border-zinc-800 bg-zinc-800/30 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">You receive</span>
                    <span className="text-lg font-bold" style={{ color: asset.color }}>
                      {formatTokenAmount(quote.outAmount, asset.decimals)}{" "}
                      {asset.symbol}
                    </span>
                  </div>
                </div>
              )}

              {state === "success" && signature && (
                <div className="mb-4 rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-medium text-emerald-400">
                      Swap successful!
                    </span>
                  </div>
                  <a
                    href={`https://solscan.io/tx/${signature}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-emerald-500 underline-offset-2 hover:underline"
                  >
                    View on Solscan →
                  </a>
                </div>
              )}

              {error && (
                <div className="mb-4 rounded-xl border border-red-800/50 bg-red-950/30 p-4">
                  <p className="text-sm text-red-400">{error}</p>
                  <button
                    onClick={getQuote}
                    className="mt-2 text-xs text-red-500 underline-offset-2 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {state !== "success" && (
                <button
                  onClick={handleSwap}
                  disabled={
                    state !== "quoted" ||
                    !quote ||
                    !amount ||
                    parseFloat(amount) <= 0
                  }
                  className="w-full rounded-xl py-3.5 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    backgroundColor:
                      state === "quoted" ? `${asset.color}20` : undefined,
                    color: state === "quoted" ? asset.color : undefined,
                    border:
                      state === "quoted"
                        ? `1px solid ${asset.color}40`
                        : "1px solid rgb(63 63 70)",
                  }}
                >
                  {state === "signing"
                    ? "Approve in wallet..."
                    : state === "executing"
                      ? "Executing swap..."
                      : state === "quoting"
                        ? "Getting quote..."
                        : `Swap USDC → ${asset.symbol}`}
                </button>
              )}

              {state === "success" && (
                <button
                  onClick={() => {
                    setAmount("");
                    setQuote(null);
                    setSignature(null);
                    setState("idle");
                  }}
                  className="w-full rounded-xl border border-zinc-700 py-3.5 text-sm font-semibold text-zinc-300 transition-colors hover:bg-zinc-800"
                >
                  Buy More
                </button>
              )}
            </>
          )}
        </div>

        <div className="border-t border-zinc-800/50 px-6 py-3">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>Powered by Jupiter Ultra</span>
            <span>Solana</span>
          </div>
        </div>
      </div>
    </div>
  );
}
