"use client";

import { usePrivy, useSolanaWallets } from "@privy-io/react-auth";

export function useActiveWallet() {
  const { user, authenticated } = usePrivy();
  const { wallets } = useSolanaWallets();

  if (!authenticated || !user || wallets.length === 0) {
    return null;
  }

  const linkedAddresses = new Set(
    user.linkedAccounts
      ?.filter((a) => a.type === "wallet" || a.type === "smart_wallet")
      .map((a) => (a as { address?: string }).address?.toLowerCase())
      .filter(Boolean)
  );

  const embeddedWallet = wallets.find(
    (w) => w.walletClientType === "privy"
  );

  const linkedWallet = wallets.find((w) =>
    linkedAddresses.has(w.address.toLowerCase())
  );

  return linkedWallet ?? embeddedWallet ?? null;
}
