import { createPublicClient, http, parseAbiItem } from "viem";
import { base, polygon } from "viem/chains";

const USDC_ADDRESSES = {
  base: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const,
  polygon: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359" as const,
};

const transferEvent = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)",
);

function getClient(chain: "base" | "polygon") {
  const apiKey = process.env.ALCHEMY_API_KEY;
  const chainConfig = chain === "base" ? base : polygon;
  const url = apiKey
    ? `https://${chain === "base" ? "base-mainnet" : "polygon-mainnet"}.g.alchemy.com/v2/${apiKey}`
    : chainConfig.rpcUrls.default.http[0];

  return createPublicClient({
    chain: chainConfig,
    transport: http(url),
  });
}

export async function detectUsdcPayment(params: {
  chain: "base" | "polygon";
  walletAddress: string;
  expectedAmountUsd: number;
  since: Date;
}): Promise<{ found: boolean; txHash?: string; amount?: number }> {
  if (!process.env.ALCHEMY_API_KEY) {
    return { found: false };
  }

  const client = getClient(params.chain);
  const usdcAddress = USDC_ADDRESSES[params.chain];
  const expectedUnits = BigInt(Math.round(params.expectedAmountUsd * 1_000_000));

  try {
    const logs = await client.getLogs({
      address: usdcAddress,
      event: transferEvent,
      args: {
        to: params.walletAddress as `0x${string}`,
      },
      fromBlock: "earliest",
      toBlock: "latest",
    });

    for (const log of logs) {
      const value = log.args.value;
      if (!value) continue;
      if (value >= expectedUnits * BigInt(99) / BigInt(100)) {
        return {
          found: true,
          txHash: log.transactionHash,
          amount: Number(value) / 1_000_000,
        };
      }
    }
  } catch {
    return { found: false };
  }

  return { found: false };
}

export function generateMockTxHash(): string {
  return `0x${Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16),
  ).join("")}`;
}
