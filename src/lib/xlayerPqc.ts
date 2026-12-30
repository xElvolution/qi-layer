import { createPublicClient, http, formatGwei, type Hex } from "viem";
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { slh_dsa_sha2_128s } from "@noble/post-quantum/slh-dsa.js";

export const XLAYER_RPC_URL = "https://rpc.xlayer.tech";
export const XLAYER_CHAIN_ID = 196;

export const ML_DSA_PRECOMPILE = "0x786c617965720000000000000000000000000100" as const;
export const SLH_DSA_PRECOMPILE = "0x786c617965720000000000000000000000000101" as const;

export const xlayerPublicClient = createPublicClient({
  chain: {
    id: XLAYER_CHAIN_ID,
    name: "X Layer Mainnet",
    nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
    rpcUrls: { default: { http: [XLAYER_RPC_URL] } },
    blockExplorers: { default: { name: "OKLink", url: "https://www.oklink.com/xlayer" } },
  },
  transport: http(XLAYER_RPC_URL, { timeout: 15_000 }),
});

export interface LiveChainSnapshot {
  blockNumber: bigint;
  gasPriceGwei: string;
  timestamp: number;
  latencyMs: number;
}

export async function fetchLiveXLayerSnapshot(): Promise<LiveChainSnapshot> {
  const t0 = performance.now();
  const [block, gasPrice] = await Promise.all([
    xlayerPublicClient.getBlock({ blockTag: "latest" }),
    xlayerPublicClient.getGasPrice(),
  ]);
  const latencyMs = Math.round(performance.now() - t0);
  const gweiNum = Number(formatGwei(gasPrice));
  return {
    blockNumber: block.number,
    gasPriceGwei: gweiNum < 0.01 ? gweiNum.toFixed(5) : gweiNum.toFixed(3),
    timestamp: Number(block.timestamp),
    latencyMs,
  };
}

export function bytesToHex(bytes: Uint8Array): Hex {
  let out = "0x";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out as Hex;
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

export async function sha256Fixed32(input: string): Promise<Uint8Array> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

export type PqcScheme = "ml-dsa-65" | "slh-dsa-sha2-128s";

export interface PqcSignatureBundle {
  scheme: PqcScheme;
  precompile: Hex;
  messageText: string;
  publicKey: Uint8Array;
  signature: Uint8Array;
  messageBytes: Uint8Array;
  calldataBytes: Uint8Array;
  keygenMs: number;
  signMs: number;
}

export interface PqcVerifyResult {
  valid: boolean;
  rawReturnHex: Hex;
  ethCallMs: number;
  blockNumber: string;
  tampered: boolean;
  tamperOffset?: number;
  calldataByteLength: number;
}

export async function generateAndSignPqc(
  scheme: PqcScheme,
  messageText: string
): Promise<PqcSignatureBundle> {
  if (scheme === "ml-dsa-65") {
    const t0 = performance.now();
    const { publicKey, secretKey } = ml_dsa65.keygen();
    const keygenMs = Math.round(performance.now() - t0);

    const messageBytes = new TextEncoder().encode(messageText);
    const t1 = performance.now();
    const signature = ml_dsa65.sign(messageBytes, secretKey);
    const signMs = Math.round(performance.now() - t1);

    // X Layer ML-DSA-65 precompile wire format: pk (1952) || sig (3309) || msg
    const calldataBytes = concatBytes(publicKey, signature, messageBytes);
    return {
      scheme,
      precompile: ML_DSA_PRECOMPILE,
      messageText,
      publicKey,
      signature,
      messageBytes,
      calldataBytes,
      keygenMs,
      signMs,
    };
  } else {
    const t0 = performance.now();
    const { publicKey, secretKey } = slh_dsa_sha2_128s.keygen();
    const keygenMs = Math.round(performance.now() - t0);

    // X Layer SLH-DSA-SHA2-128s precompile requires fixed 32-byte message hash
    const messageBytes = await sha256Fixed32(messageText);
    const t1 = performance.now();
    const signature = slh_dsa_sha2_128s.sign(messageBytes, secretKey);
    const signMs = Math.round(performance.now() - t1);

    // X Layer SLH-DSA-SHA2-128s wire format: pk (32) || msg (32) || sig (7856) = 7920 bytes
    const calldataBytes = concatBytes(publicKey, messageBytes, signature);
    return {
      scheme,
      precompile: SLH_DSA_PRECOMPILE,
      messageText,
      publicKey,
      signature,
      messageBytes,
      calldataBytes,
      keygenMs,
      signMs,
    };
  }
}

export async function verifyOnXLayerMainnet(
  bundle: PqcSignatureBundle,
  tamper: boolean
): Promise<PqcVerifyResult> {
  const payload = new Uint8Array(bundle.calldataBytes);
  let tamperOffset: number | undefined;
  if (tamper) {
    // Flip a byte inside the signature region
    tamperOffset = bundle.scheme === "ml-dsa-65" ? bundle.publicKey.length + 12 : 64 + 12;
    payload[tamperOffset] ^= 0xff;
  }

  const dataHex = bytesToHex(payload);
  const t0 = performance.now();
  const [callRes, blockNum] = await Promise.all([
    xlayerPublicClient.call({
      to: bundle.precompile,
      data: dataHex,

    }),
    xlayerPublicClient.getBlockNumber(),
  ]);
  const ethCallMs = Math.round(performance.now() - t0);
  const rawReturnHex = (callRes.data ?? "0x") as Hex;
  const valid =
    rawReturnHex.toLowerCase() ===
    "0x0000000000000000000000000000000000000000000000000000000000000001";

  return {
    valid,
    rawReturnHex,
    ethCallMs,
    blockNumber: blockNum.toString(),
    tampered: tamper,
    tamperOffset,
    calldataByteLength: payload.length,
  };
}
