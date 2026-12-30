import { defineChain } from "viem";
import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";

export const xLayerMainnet = defineChain({
  id: 196,
  name: "X Layer Mainnet",
  nativeCurrency: {
    name: "OKB",
    symbol: "OKB",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ["https://rpc.xlayer.tech"],
    },
  },
  blockExplorers: {
    default: {
      name: "OKLink X Layer",
      url: "https://www.oklink.com/xlayer",
    },
  },
});

export const PRECOMPILES = {
  ML_DSA_65: {
    name: "ML-DSA-65",
    family: "Lattice-based (FIPS 204)",
    address: "0x786c617965720000000000000000000000000100" as const,
    gas: "~9,006 gas",
    role: "Agent Policy Manifests & Community Buyback Intents",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000100",
  },
  SLH_DSA_SHA2_128S: {
    name: "SLH-DSA-SHA2-128s",
    family: "Hash-based (FIPS 205)",
    address: "0x786c617965720000000000000000000000000101" as const,
    gas: "30,000 gas",
    role: "Cold Root Withdrawals & Quantum Freeze Kill Switch",
    explorerUrl:
      "https://www.oklink.com/xlayer/address/0x786c617965720000000000000000000000000101",
  },
} as const;

export const wagmiConfig = createConfig({
  chains: [xLayerMainnet],
  connectors: [injected()],
  transports: {
    [xLayerMainnet.id]: http("https://rpc.xlayer.tech"),
  },
  ssr: true,
});
