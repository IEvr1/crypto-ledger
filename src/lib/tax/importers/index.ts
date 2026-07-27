import Papa from "papaparse";

export type ParsedTransaction = {
  type: "buy" | "sell" | "swap" | "income" | "transfer" | "staking" | "fee";
  asset: string;
  amount: number;
  fiatValue: number | null;
  fiatCurrency: string;
  fee: number | null;
  timestamp: Date;
  txHash: string | null;
  notes: string | null;
};

function parseNumber(value: string | undefined): number {
  if (!value) return 0;
  const cleaned = value.replace(/,/g, "").trim();
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

function mapBinanceType(operation: string): ParsedTransaction["type"] {
  const op = operation.toLowerCase();
  if (op.includes("buy") || op.includes("deposit")) return "buy";
  if (op.includes("sell") || op.includes("withdraw")) return "sell";
  if (op.includes("swap") || op.includes("convert")) return "swap";
  if (op.includes("staking") || op.includes("reward")) return "staking";
  if (op.includes("fee")) return "fee";
  if (op.includes("income") || op.includes("distribution")) return "income";
  return "transfer";
}

export function parseBinanceCsv(csvContent: string): ParsedTransaction[] {
  const parsed = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  const results: ParsedTransaction[] = [];

  for (const row of parsed.data) {
    const operation = row["Operation"] ?? row["Type"] ?? row["Side"] ?? "";
    const type = mapBinanceType(operation);
    const asset =
      row["Coin"] ?? row["Asset"] ?? row["Market"]?.split("/")[0] ?? "UNKNOWN";
    const amount = parseNumber(row["Change"] ?? row["Amount"] ?? row["Quantity"]);
    const fiatValue = parseNumber(
      row["EUR Value"] ?? row["Fiat Value"] ?? row["Total"],
    );
    const timestamp = new Date(
      row["UTC_Time"] ?? row["Date"] ?? row["Time (UTC)"] ?? Date.now(),
    );

    if (Number.isNaN(timestamp.getTime())) continue;

    results.push({
      type,
      asset: asset.toUpperCase(),
      amount: Math.abs(amount) || Math.abs(parseNumber(row["Executed"])),
      fiatValue: fiatValue || null,
      fiatCurrency: "EUR",
      fee: parseNumber(row["Fee"]) || null,
      timestamp,
      txHash: row["TxHash"] ?? row["Transaction ID"] ?? null,
      notes: operation || null,
    });
  }

  return results;
}

export function parseCoinbaseCsv(csvContent: string): ParsedTransaction[] {
  const parsed = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  const results: ParsedTransaction[] = [];

  for (const row of parsed.data) {
    const txType = (row["Transaction Type"] ?? "").toLowerCase();
    let type: ParsedTransaction["type"] = "transfer";
    if (txType.includes("buy")) type = "buy";
    else if (txType.includes("sell")) type = "sell";
    else if (txType.includes("convert")) type = "swap";
    else if (txType.includes("receive") || txType.includes("reward"))
      type = "income";
    else if (txType.includes("send")) type = "transfer";

    const asset = (row["Asset"] ?? "UNKNOWN").toUpperCase();
    const amount = parseNumber(row["Quantity Transacted"]);
    const fiatValue = parseNumber(
      row["Subtotal"] ?? row["Total (inclusive of fees)"],
    );
    const timestamp = new Date(row["Timestamp"] ?? Date.now());

    if (Number.isNaN(timestamp.getTime())) continue;

    results.push({
      type,
      asset,
      amount: Math.abs(amount),
      fiatValue: fiatValue || null,
      fiatCurrency: row["Currency"] ?? "EUR",
      fee: parseNumber(row["Fees"]) || null,
      timestamp,
      txHash: null,
      notes: row["Notes"] ?? txType,
    });
  }

  return results;
}

export function parseKrakenCsv(csvContent: string): ParsedTransaction[] {
  const parsed = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  const results: ParsedTransaction[] = [];

  for (const row of parsed.data) {
    const txType = (row["type"] ?? row["Type"] ?? "").toLowerCase();
    let type: ParsedTransaction["type"] = "transfer";
    if (txType.includes("buy") || txType.includes("trade")) type = "buy";
    else if (txType.includes("sell")) type = "sell";
    else if (txType.includes("deposit")) type = "buy";
    else if (txType.includes("withdrawal")) type = "sell";
    else if (txType.includes("staking")) type = "staking";

    const asset = (row["asset"] ?? row["Asset"] ?? "UNKNOWN").toUpperCase();
    const amount = parseNumber(row["amount"] ?? row["Amount"]);
    const timestamp = new Date(row["time"] ?? row["Time"] ?? Date.now());

    if (Number.isNaN(timestamp.getTime())) continue;

    results.push({
      type,
      asset,
      amount: Math.abs(amount),
      fiatValue: null,
      fiatCurrency: "EUR",
      fee: parseNumber(row["fee"] ?? row["Fee"]) || null,
      timestamp,
      txHash: row["txid"] ?? null,
      notes: txType,
    });
  }

  return results;
}

export function parseExchangeCsv(
  exchange: string,
  csvContent: string,
): ParsedTransaction[] {
  switch (exchange) {
    case "binance":
      return parseBinanceCsv(csvContent);
    case "coinbase":
      return parseCoinbaseCsv(csvContent);
    case "kraken":
      return parseKrakenCsv(csvContent);
    default:
      return parseBinanceCsv(csvContent);
  }
}
