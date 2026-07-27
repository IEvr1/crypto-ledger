export type TaxTransaction = {
  id: string;
  type: string;
  asset: string;
  amount: number;
  fiatValue: number | null;
  fiatCurrency: string | null;
  fee: number | null;
  timestamp: Date;
};

export type FifoLot = {
  asset: string;
  amount: number;
  costBasis: number;
  acquiredAt: Date;
};

export type FifoResult = {
  totalGains: number;
  totalLosses: number;
  totalIncome: number;
  netResult: number;
  disposals: Array<{
    asset: string;
    amount: number;
    proceeds: number;
    costBasis: number;
    gain: number;
    timestamp: Date;
  }>;
  incomeEvents: Array<{
    asset: string;
    amount: number;
    fiatValue: number;
    timestamp: Date;
  }>;
};

export function calculateFifo(
  transactions: TaxTransaction[],
  taxYear: number,
): FifoResult {
  const sorted = [...transactions].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
  );

  const lots = new Map<string, FifoLot[]>();
  let totalGains = 0;
  let totalLosses = 0;
  let totalIncome = 0;
  const disposals: FifoResult["disposals"] = [];
  const incomeEvents: FifoResult["incomeEvents"] = [];

  for (const tx of sorted) {
    const year = tx.timestamp.getFullYear();
    if (year > taxYear) continue;

    const asset = tx.asset.toUpperCase();
    const amount = Math.abs(tx.amount);
    const fiatValue = tx.fiatValue ?? 0;

    if (tx.type === "buy" || tx.type === "transfer") {
      const assetLots = lots.get(asset) ?? [];
      assetLots.push({
        asset,
        amount,
        costBasis: fiatValue || amount,
        acquiredAt: tx.timestamp,
      });
      lots.set(asset, assetLots);
    } else if (tx.type === "income" || tx.type === "staking") {
      if (year === taxYear) {
        totalIncome += fiatValue;
        incomeEvents.push({
          asset,
          amount,
          fiatValue,
          timestamp: tx.timestamp,
        });
      }
      const assetLots = lots.get(asset) ?? [];
      assetLots.push({
        asset,
        amount,
        costBasis: fiatValue || 0,
        acquiredAt: tx.timestamp,
      });
      lots.set(asset, assetLots);
    } else if (tx.type === "sell" || tx.type === "swap") {
      if (year !== taxYear) continue;

      const assetLots = lots.get(asset) ?? [];
      let remaining = amount;
      let costBasisUsed = 0;
      const proceeds = fiatValue;

      while (remaining > 0 && assetLots.length > 0) {
        const lot = assetLots[0];
        const used = Math.min(remaining, lot.amount);
        const lotCostPerUnit = lot.amount > 0 ? lot.costBasis / lot.amount : 0;
        costBasisUsed += used * lotCostPerUnit;
        lot.amount -= used;
        remaining -= used;
        if (lot.amount <= 0.00000001) assetLots.shift();
      }

      lots.set(asset, assetLots);
      const gain = proceeds - costBasisUsed;
      if (gain >= 0) totalGains += gain;
      else totalLosses += Math.abs(gain);

      disposals.push({
        asset,
        amount,
        proceeds,
        costBasis: costBasisUsed,
        gain,
        timestamp: tx.timestamp,
      });
    }
  }

  return {
    totalGains,
    totalLosses,
    totalIncome,
    netResult: totalGains - totalLosses + totalIncome,
    disposals,
    incomeEvents,
  };
}

export function filterTransactionsByYear(
  transactions: TaxTransaction[],
  taxYear: number,
): TaxTransaction[] {
  return transactions.filter((tx) => tx.timestamp.getFullYear() === taxYear);
}
