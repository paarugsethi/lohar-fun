"use client";

import { Asset } from "@/lib/constants";

interface AssetCardProps {
  asset: Asset;
  price: string | null;
  loading: boolean;
  onBuy: (asset: Asset) => void;
}

export function AssetCard({ asset, price, loading, onBuy }: AssetCardProps) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-zinc-800/50 bg-zinc-900/30 p-6 transition-all duration-300 hover:border-zinc-700/50 ${asset.glowClass} hover:scale-[1.02]`}
    >
      <div
        className={`absolute inset-0 opacity-[0.03] ${asset.gradientClass}`}
      />

      <div className="relative">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <span className="text-4xl">{asset.icon}</span>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-xs font-medium"
            style={{
              backgroundColor: `${asset.color}15`,
              color: asset.color,
            }}
          >
            {asset.symbol}
          </span>
        </div>

        <h3 className={`mb-1 text-2xl font-bold ${asset.textGradientClass}`}>
          {asset.name}
        </h3>
        <p className="mb-5 text-sm leading-relaxed text-zinc-500">
          {asset.description}
        </p>

        <div className="mb-5 flex items-baseline gap-2">
          {loading ? (
            <div className="h-8 w-24 animate-pulse rounded-lg bg-zinc-800" />
          ) : price ? (
            <>
              <span className="text-2xl font-bold text-zinc-100">${price}</span>
              <span className="text-sm text-zinc-500">per token</span>
            </>
          ) : (
            <span className="text-sm text-zinc-600">Price unavailable</span>
          )}
        </div>

        <button
          onClick={() => onBuy(asset)}
          className="w-full rounded-xl py-3 text-sm font-semibold transition-all duration-200"
          style={{
            backgroundColor: `${asset.color}15`,
            color: asset.color,
            border: `1px solid ${asset.color}30`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = `${asset.color}25`;
            e.currentTarget.style.borderColor = `${asset.color}50`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = `${asset.color}15`;
            e.currentTarget.style.borderColor = `${asset.color}30`;
          }}
        >
          Buy {asset.name} with USDC
        </button>
      </div>
    </div>
  );
}
