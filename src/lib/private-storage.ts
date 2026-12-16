import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { UserRole } from "@prisma/client";
import { prisma } from "./prisma";

export type AssetPurpose = "VERIFICATION_DOC" | "PORTFOLIO_IMAGE" | "REFERENCE_IMAGE";

export interface StoredAssetMeta {
  id: string;
  storageKey: string;
  ownerId: string;
  purpose: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  storageDriver: string;
}

const PRIVATE_DIR = path.join(process.cwd(), ".storage", "uploads");

export function resolveStorageDriver(): "DATABASE" | "LOCAL_PRIVATE" {
  const configured = (process.env.STORAGE_DRIVER || "DATABASE").trim().toUpperCase();
  return configured === "LOCAL_PRIVATE" ? "LOCAL_PRIVATE" : "DATABASE";
}

export async function savePrivateAsset(input: {
  ownerId: string;
  purpose: AssetPurpose;
  filename: string;
  mimeType: string;
  ext: string;
  buffer: Buffer;
}) {
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${input.ext}`;
  const driver = resolveStorageDriver();

  let localPath: string | null = null;
  let dataBase64: string | null = null;

  if (driver === "LOCAL_PRIVATE") {
    await mkdir(PRIVATE_DIR, { recursive: true });
    localPath = path.join(PRIVATE_DIR, safeName);
    await writeFile(localPath, input.buffer);
  } else {
    dataBase64 = input.buffer.toString("base64");
  }

  const record = await prisma.storedAsset.create({
    data: {
      storageKey: safeName,
      ownerId: input.ownerId,
      purpose: input.purpose,
      filename: input.filename.slice(0, 120),
      mimeType: input.mimeType,
      sizeBytes: input.buffer.length,
      storageDriver: driver,
      dataBase64,
      localPath,
    },
    select: {
      id: true,
      storageKey: true,
      ownerId: true,
      purpose: true,
      mimeType: true,
      sizeBytes: true,
      storageDriver: true,
    },
  });

  return {
    record,
    url: `/api/uploads/${record.storageKey}`,
  };
}

export async function readPrivateAsset(storageKey: string) {
  if (!/^[a-zA-Z0-9._-]+$/.test(storageKey)) {
    return null;
  }

  const record = await prisma.storedAsset.findUnique({
    where: { storageKey },
  });
  if (!record) return null;

  if (record.storageDriver === "DATABASE" && record.dataBase64) {
    return {
      record,
      buffer: Buffer.from(record.dataBase64, "base64"),
    };
  }

  if (record.localPath) {
    try {
      const buffer = await readFile(record.localPath);
      return { record, buffer };
    } catch {
      return null;
    }
  }

  return null;
}

export function canUserAccessAsset(
  user: { id: string; role: UserRole },
  asset: { ownerId: string; purpose: string }
): boolean {
  if (user.role === UserRole.ADMIN) return true;
  if (asset.ownerId === user.id) return true;
  if (asset.purpose === "VERIFICATION_DOC") {
    return false;
  }
  return true;
}
