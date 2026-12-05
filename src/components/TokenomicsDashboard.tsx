import { GlassCard } from "@/components/ui/glass-card";
import { Progress } from "@/components/ui/progress";
import { Lock, Users, CheckCircle } from "lucide-react";
import { useState, memo } from "react";
import { calculatePieSlice } from "@/lib/chartUtils";
import { useTokenData } from "@/providers/TokenDataProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { DataFreshnessBadge } from "@/components/ui/data-freshness-badge";

interface TokenAllocation {
  name: string;
  percentage: number;
  color: string;
  description: string;
  status: string;
}

const allocationTemplates: TokenAllocation[] = [
  {
    name: "DEX Liquidity",
    percentage: 50,
    color: "hsl(var(--primary))",
    description: "Founder-provided liquidity. Not burned or locked.",
    status: "Not locked"
  },
  {
    name: "Treasury",
    percentage: 25,
    color: "hsl(var(--forest-green))",
    description: "Development & operations",
    status: "Multi-sig"
  },
  {
    name: "Community Rewards",
    percentage: 15,
    color: "hsl(var(--earth-brown))",
    description: "Airdrops & incentives",
    status: "Reserved"
  },
  {
    name: "Team",
    percentage: 10,
    color: "hsl(var(--stone-gray))",
    description: "50M TRN locked on Streamflow until September 2027. Other founder holdings are not locked.",
    status: "50M locked"
  }
];

const TokenomicsDashboard = memo(() => {
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const { supply, isLoading, dataSource } = useTokenData();
  
  const totalSupply = supply ? supply.totalSupply / Math.pow(10, supply.decimals) : 0;
  const allocations = allocationTemplates.map(alloc => ({
    ...alloc,
    amount: totalSupply > 0 ? Math.floor((totalSupply * alloc.percentage) / 100).toLocaleString() : "—"
  }));

  let cumulativePercentage = 0;
  
  if (isLoading) {
    return (
      <div className="space-y-8">
        <GlassCard className="p-8">
          <h3 className="font-display text-2xl font-bold mb-6 text-center">
            Token Distribution
          </h3>
          <div className="flex items-center justify-center py-12">
            <Skeleton className="w-64 h-64 rounded-full" />
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Interactive Pie Chart */}
      <GlassCard className="p-8">
        <div className="flex items-center justify-center gap-2 mb-6">
          <h3 className="font-display text-2xl font-bold text-center">
            Token Distribution
          </h3>
          <DataFreshnessBadge source={dataSource} />
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-12">
          {/* Pie Chart */}
          <div className="relative">
            <svg 
              width="280" 
              height="280" 
              viewBox="0 0 280 280" 
              className="transform -rotate-90"
              role="img"
              aria-label="Token distribution pie chart showing 50% DEX Liquidity, 25% Treasury, 15% Community Rewards, and 10% Team allocation"
            >
              <title>Token Distribution</title>
              <desc>
                Pie chart displaying TRN token allocation across four categories:
                50% allocated to DEX Liquidity,
                25% to Treasury,
                15% to Community Rewards,
                and 10% to Team. Only 50M TRN are locked on Streamflow until September 2027.
              </desc>
              <circle
                cx="140"
                cy="140"
                r="100"
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="80"
                opacity="0.1"
              />
              {allocations.map((alloc, index) => {
                const slice = calculatePieSlice(alloc.percentage, cumulativePercentage);
                const isHovered = hoveredSlice === index;
                const result = (
                  <circle
                    key={index}
                    cx="140"
                    cy="140"
                    r="100"
                    fill="none"
                    stroke={alloc.color}
                    strokeWidth={isHovered ? "90" : "80"}
                    strokeDasharray={slice.dashArray}
                    strokeDashoffset={-slice.offset}
                    className="transition-all duration-300 cursor-pointer"
                    opacity={hoveredSlice === null ? 1 : isHovered ? 1 : 0.3}
                    onMouseEnter={() => setHoveredSlice(index)}
                    onMouseLeave={() => setHoveredSlice(null)}
                  />
                );
                cumulativePercentage += alloc.percentage;
                return result;
              })}
            </svg>
            
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-display text-3xl font-bold text-primary">
                {hoveredSlice !== null 
                  ? `${allocations[hoveredSlice].percentage}%` 
                  : supply?.formatted.total || "—"}
              </p>
              <p className="text-sm text-muted-foreground">
                {hoveredSlice !== null ? allocations[hoveredSlice].name : "Total Supply"}
              </p>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-3">
            {allocations.map((alloc, index) => (
              <div
                key={index}
                role="button"
                tabIndex={0}
                aria-pressed={hoveredSlice === index}
                aria-label={`${alloc.name}: ${alloc.percentage}% of total supply`}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer ${
                  hoveredSlice === index ? 'bg-background/50 border border-primary/30' : 'bg-background/20'
                }`}
                onMouseEnter={() => setHoveredSlice(index)}
                onMouseLeave={() => setHoveredSlice(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setHoveredSlice(hoveredSlice === index ? null : index);
                  }
                }}
              >
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: alloc.color }}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-display font-semibold text-sm">{alloc.name}</p>
                    <p className="font-bold text-primary text-sm">{alloc.percentage}%</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{alloc.amount} TRN</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {allocations.map((alloc, index) => (
          <GlassCard key={index} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: alloc.color }}
                />
                <div>
                  <h4 className="font-display font-bold">{alloc.name}</h4>
                  <p className="text-xs text-muted-foreground">{alloc.description}</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-primary/10 rounded text-xs font-semibold text-primary">
                {alloc.status}
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Allocation:</span>
                <span className="font-bold text-primary">{alloc.amount} TRN</span>
              </div>
              <Progress value={alloc.percentage} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span className="font-bold text-primary">{alloc.percentage}%</span>
                <span>100%</span>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Key Safeguards */}
      <GlassCard className="p-8 bg-gradient-to-br from-primary/10 to-primary/5">
        <h3 className="font-display text-2xl font-bold mb-6 text-center">
          🛡️ Built-In Safeguards
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <Lock className="w-12 h-12 text-primary mx-auto mb-3" />
            <h4 className="font-display font-semibold mb-2">Locked Supply</h4>
            <p className="text-sm text-muted-foreground">
              50M (Streamflow). Locked until September 2027. Raydium liquidity is not burned or locked.
            </p>
          </div>
          <div className="text-center">
            <Users className="w-12 h-12 text-primary mx-auto mb-3" />
            <h4 className="font-display font-semibold mb-2">Multi-Sig Treasury</h4>
            <p className="text-sm text-muted-foreground">
              Multiple approvals required. No single point of failure.
            </p>
          </div>
          <div className="text-center">
            <CheckCircle className="w-12 h-12 text-primary mx-auto mb-3" />
            <h4 className="font-display font-semibold mb-2">Founder Holdings</h4>
            <p className="text-sm text-muted-foreground">
              The founder's wallet holds 100% of LP tokens. The treasury holds about 254M TRN and is not locked.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Supply Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <GlassCard className="p-6 text-center">
          <div className="flex items-center justify-center gap-1 mb-3">
            <p className="text-2xl font-bold text-primary">
              {supply?.formatted.total || "—"}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">Total Supply</p>
        </GlassCard>
        <GlassCard className="p-6 text-center">
          <div className="flex items-center justify-center gap-1 mb-3">
            <p className="text-2xl font-bold text-primary">
              {supply?.formatted.circulating || "—"}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">Circulating Supply</p>
        </GlassCard>
        <GlassCard className="p-6 text-center">
          <Lock className="w-8 h-8 text-green-500 mx-auto mb-3" />
          <p className="text-lg font-bold text-green-500 mb-1">Revoked</p>
          <p className="text-xs text-muted-foreground">Mint Authority</p>
        </GlassCard>
      </div>
    </div>
  );
});

TokenomicsDashboard.displayName = 'TokenomicsDashboard';

export default TokenomicsDashboard;
