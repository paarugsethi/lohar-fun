export const HELIUS_RPC_URL = `https://mainnet.helius-rpc.com/?api-key=${process.env.NEXT_PUBLIC_HELIUS_API_KEY}`;

export const JUPITER_ULTRA_API = "https://api.jup.ag/ultra/v1";

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const USDC_DECIMALS = 6;

export type AssetId = "gold" | "silver" | "copper";

export interface Asset {
  id: AssetId;
  name: string;
  symbol: string;
  mint: string;
  decimals: number;
  description: string;
  color: string;
  glowClass: string;
  gradientClass: string;
  textGradientClass: string;
  icon: string;
}

export const ASSETS: Record<AssetId, Asset> = {
  gold: {
    id: "gold",
    name: "Gold",
    symbol: "GOLD",
    mint: "GoLDppdjB1vDTPSGxyMJFqdnj134yH6Prg9eqsGDiw6A",
    decimals: 6,
    description: "Tokenized Gold on Solana via Oro",
    color: "#DAA520",
    glowClass: "glow-gold",
    gradientClass: "metal-gradient-gold",
    textGradientClass: "text-gradient-gold",
    icon: "🥇",
  },
  silver: {
    id: "silver",
    name: "Silver",
    symbol: "SLVr",
    mint: "7C56WnJ94iEP7YeH2iKiYpvsS5zkcpP9rJBBEBoUGdzj",
    decimals: 9,
    description: "Tokenized iShares Silver Trust ETF on Solana via Remora Markets",
    color: "#C0C0C0",
    glowClass: "glow-silver",
    gradientClass: "metal-gradient-silver",
    textGradientClass: "text-gradient-silver",
    icon: "🥈",
  },
  copper: {
    id: "copper",
    name: "Copper",
    symbol: "CPERr",
    mint: "C3VLBJB2FhEb47s1WEgroyn3BnSYXaezqtBuu5WNmUGw",
    decimals: 9,
    description: "Tokenized US Copper Index Fund on Solana via Remora Markets",
    color: "#B87333",
    glowClass: "glow-copper",
    gradientClass: "metal-gradient-copper",
    textGradientClass: "text-gradient-copper",
    icon: "🥉",
  },
};

export const ASSET_LIST = Object.values(ASSETS);
