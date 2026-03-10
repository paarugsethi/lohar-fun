import { JUPITER_ULTRA_API, USDC_MINT, USDC_DECIMALS } from "./constants";

const headers: Record<string, string> = {
  "Content-Type": "application/json",
};

if (process.env.NEXT_PUBLIC_JUPITER_API_KEY) {
  headers["x-api-key"] = process.env.NEXT_PUBLIC_JUPITER_API_KEY;
}

export interface OrderResponse {
  requestId: string;
  transaction: string;
  inAmount: string;
  outAmount: string;
  inputMint: string;
  outputMint: string;
  slippageBps: number;
  priceImpactPct: string;
  swapType: string;
}

export interface ExecuteResponse {
  status: "Success" | "Failed";
  signature: string;
  inAmount?: string;
  outAmount?: string;
  error?: string;
}

export async function getSwapOrder(
  outputMint: string,
  usdcAmount: number,
  takerAddress: string
): Promise<OrderResponse> {
  const amountInSmallestUnit = Math.floor(usdcAmount * 10 ** USDC_DECIMALS);

  const params = new URLSearchParams({
    inputMint: USDC_MINT,
    outputMint,
    amount: amountInSmallestUnit.toString(),
    taker: takerAddress,
  });

  const response = await fetch(`${JUPITER_ULTRA_API}/order?${params}`, {
    headers,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get swap order: ${error}`);
  }

  return response.json();
}

export async function executeSwap(
  requestId: string,
  signedTransaction: string
): Promise<ExecuteResponse> {
  const response = await fetch(`${JUPITER_ULTRA_API}/execute`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      requestId,
      signedTransaction,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to execute swap: ${error}`);
  }

  return response.json();
}

export function formatTokenAmount(amount: string, decimals: number): string {
  const num = Number(amount) / 10 ** decimals;
  if (num === 0) return "0";
  if (num < 0.000001) return num.toFixed(10).replace(/0+$/, "").replace(/\.$/, "");
  if (num < 0.0001) return num.toFixed(8).replace(/0+$/, "").replace(/\.$/, "");
  if (num < 0.01) return num.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
  if (num < 1) return num.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  if (num < 1000) return num.toFixed(4);
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function formatUsdcAmount(amount: string): string {
  const num = Number(amount) / 10 ** USDC_DECIMALS;
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
