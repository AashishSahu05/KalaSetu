import { createHash } from "node:crypto";

export const GENESIS_PREVIOUS_HASH = "0".repeat(64);
export const SANDBOX_ANCHOR_NETWORK = "SHA256_HASH_LEDGER_SANDBOX";

export interface ProvenancePayloadInput {
  blockIndex: number;
  passportCode: string;
  eventType: string;
  actorLabel: string;
  payloadJson: unknown;
  previousHash: string;
  createdAtIso: string;
}

export interface ProvenanceEntryForVerify {
  blockIndex: number;
  eventType: string;
  actorLabel: string;
  payloadJson: unknown;
  previousHash: string;
  entryHash: string;
  createdAtIso: string;
}

export interface ChainVerificationResult {
  valid: boolean;
  blockCount: number;
  tipHash: string | null;
  brokenAtIndex: number | null;
  reason: string;
}

/**
 * Deterministic key-sorted JSON serialization so PostgreSQL jsonb key reordering
 * never causes false hash mismatches on re-verification.
 */
export function canonicalJsonStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJsonStringify(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalJsonStringify(obj[k])}`)
    .join(",")}}`;
}

export function computeProvenanceHash(input: ProvenancePayloadInput): string {
  const preimage = [
    String(input.blockIndex),
    input.passportCode,
    input.eventType,
    input.actorLabel,
    input.previousHash,
    input.createdAtIso,
    canonicalJsonStringify(input.payloadJson),
  ].join("|");

  return createHash("sha256").update(preimage, "utf8").digest("hex");
}

export function verifyProvenanceChain(
  passportCode: string,
  entries: ProvenanceEntryForVerify[]
): ChainVerificationResult {
  if (entries.length === 0) {
    return {
      valid: false,
      blockCount: 0,
      tipHash: null,
      brokenAtIndex: 0,
      reason: "No provenance blocks anchored for this passport yet.",
    };
  }

  const ordered = [...entries].sort((a, b) => a.blockIndex - b.blockIndex);
  let expectedPrevHash = GENESIS_PREVIOUS_HASH;

  for (let i = 0; i < ordered.length; i++) {
    const entry = ordered[i];
    if (entry.blockIndex !== i) {
      return {
        valid: false,
        blockCount: ordered.length,
        tipHash: ordered[ordered.length - 1]?.entryHash ?? null,
        brokenAtIndex: i,
        reason: `Sequence gap at block #${i} (found #${entry.blockIndex}).`,
      };
    }

    if (entry.previousHash !== expectedPrevHash) {
      return {
        valid: false,
        blockCount: ordered.length,
        tipHash: ordered[ordered.length - 1]?.entryHash ?? null,
        brokenAtIndex: i,
        reason: `Previous-hash link mismatch at block #${i}.`,
      };
    }

    const recomputed = computeProvenanceHash({
      blockIndex: entry.blockIndex,
      passportCode,
      eventType: entry.eventType,
      actorLabel: entry.actorLabel,
      payloadJson: entry.payloadJson,
      previousHash: entry.previousHash,
      createdAtIso: entry.createdAtIso,
    });

    if (recomputed !== entry.entryHash) {
      return {
        valid: false,
        blockCount: ordered.length,
        tipHash: ordered[ordered.length - 1]?.entryHash ?? null,
        brokenAtIndex: i,
        reason: `SHA-256 digest mismatch at block #${i} (record payload altered).`,
      };
    }

    expectedPrevHash = entry.entryHash;
  }

  return {
    valid: true,
    blockCount: ordered.length,
    tipHash: ordered[ordered.length - 1].entryHash,
    brokenAtIndex: null,
    reason: `All ${ordered.length} SHA-256 blocks verified cleanly from genesis to tip.`,
  };
}
