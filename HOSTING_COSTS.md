# Deployment & Verified Hosting Cost Analysis — कलाSetu (`KalaSetu-UP`)

> **Policy:** No hosting, domains, or AI credits have been purchased or provisioned. All provider policies and limits below were verified prior to provisioning.

---

## 1. Empirically Measured Runtime Footprint

| Component | Measured Result | Verified Details |
|---|---|---|
| **MacroAI CPU Container Build Context** | **`6.86 MB`** | `Dockerfile.inference` + `.dockerignore` exclude the `3.7 GB` raw/processed datasets (`data/raw`, `data/processed`, `data/manifests`, `data/cache`). |
| **MacroAI CPU Image Size (`kalasetu-macroai:cpu-test`)** | **`2.13 GB` disk (`505 MB` compressed)** | Python 3.11-slim + CPU-only PyTorch/Torchvision (`mobilenet_v3_small` + `efficientnet_b0`) + OpenCV headless + scikit-learn + `5.6 MB` `.pkl` weights. |
| **MacroAI Container RAM (Idle)** | **`325.8 MiB`** | Measured via `docker stats` after loading all 3 specialists (`75` districts, `22` ODOP categories). |
| **MacroAI Container RAM (4 Concurrent Requests)** | **`408.2 MiB`** | 4 parallel `/analyze-multi` requests returned `200 OK` in `0.84s–2.98s`. Recommend **1.5–2.0 GiB RAM** allocation for production safety margin. |
| **Marketplace (`KalaSetu-UP`)** | Next.js 15 (`43` routes + middleware) | ~512 MiB–1 GiB RAM recommended; multi-angle AI client uploads auto-compressed `< 3.5 MB`. |

---

## 2. Verified Provider Constraints (Why Naive Free Stacks Fail)

1. **Hugging Face Docker Spaces:** Creating new dynamic **Docker / Gradio compute Spaces requires a paid subscription** (HF PRO / Team / Enterprise); strictly free accounts cannot launch new Docker Spaces.
2. **Cloudflare R2 Free Tier:** Includes `10 GB/mo` free storage, **but activating R2 requires adding a credit card** for identity/billing verification.
3. **DigitalOcean (via GitHub Student Pack):** Offers student credits, **but requires a valid credit card or verified PayPal** during redemption.
4. **Render Free PostgreSQL & Free Web:** Postgres expires and deletes all data after **30 days**; Web Service caps RAM at **`512 MB`** (too tight for `408 MiB+` concurrent PyTorch/OpenCV spikes).
5. **Vercel Hobby:** Restricted strictly to **non-commercial** use and enforces a hard **4.5 MB request body cap** (multi-image uploads are compressed client-side in `craft-intelligence-client.tsx` to comply cleanly).

---

## 3. Recommended Zero-Cost / Zero-Card Architecture (**Microsoft Azure for Students**)

Because **Azure for Students requires NO credit card** (verified strictly via institutional academic email) and grants **`$100 USD` credit for 12 months + free monthly quotas**, it cleanly hosts the complete hackathon demo stack with zero billing surprises:

| Service | Tier / Sizing | Cost Estimate | Notes |
|---|---|---|---|
| **Marketplace Container App (`kalasetu-web`)** | Consumption (`0.5 vCPU / 1 GiB`, min `0` / max `2`) | **`$0/mo`** within free grant (`180k` vCPU-sec + `360k` GiB-sec + `2M` reqs/mo) | Automatic HTTPS ingress; scale-to-zero saves credits when idle. |
| **MacroAI Inference Container (`kalasetu-macroai`)** | Consumption (`1.0 vCPU / 2.0 GiB`, min `0` / max `1`, internal ingress) | **`$0`–`$2/mo`** from `$100` student credit (covered largely by monthly free grant when scaling to zero) | Private internal ingress—never exposed publicly; zero dataset mount needed. |
| **Azure PostgreSQL Flexible Server** | `Standard_B1ms` (`1 vCore / 2 GiB`, `32 GB` SSD, HA **disabled**) | **`$0/mo`** for 12 months (`750 hrs/mo` student free allowance) | Stores marketplace records, AI report history, and private `StoredAsset` uploads (`STORAGE_DRIVER=DATABASE`). |
| **Azure Container Registry (`Basic`)** | `Basic` SKU (`10 GB` private images) | **`~$5/mo`** deducted from **`$100`** cardless student credit (~20 months covered) | Or host private Docker images on GitHub Container Registry (`ghcr.io`, `$0` for private small packages within free allowance). |
| **Private Upload Storage** | PostgreSQL `StoredAsset` (`STORAGE_DRIVER=DATABASE`) + `/api/uploads/[key]` | **`$0/mo`** (shares included `32 GB` DB quota) | Survives container restarts across replicas without requiring Cloudflare R2 card KYC. |
| **Adaption Multimodal AI** | Existing configured token (`call_remote_vlm` optional; RAG `call_remote_vlm=false` for Khaka/assistant defaults) | **`$0` extra spend** (no additional credits purchased) | Rate-limited (`20/min` analyze, `35/min` assistant) + graceful local fallback. |
| **Estimated Out-of-Pocket Charge** | — | **`$0` cash / `$0` card required** (~`$5/mo` against `$100` Student credit if using ACR, `$0` if using GHCR free container allowance) | Always configure Azure **Cost Management Budget Alert** at `$10` & `$50`. |

---

## 4. Fallback Zero-Cost Split Option (No Student Account Needed Yet)
- **Marketplace:** Vercel Hobby (`$0`, non-commercial demo only — client compression already keeps `/api/ai/analyze` under `4.5 MB` + `STORAGE_DRIVER=DATABASE` avoids ephemeral disk loss).
- **Database:** Neon Free Tier (`$0`, `1 GB` persistent storage, `100 CU-hrs/mo`, does **not** expire in 30 days).
- **MacroAI Inference:** Local demo VM / GitHub Student Azure Container App (`$0`) or self-hosted VPS (`~$14–$24/mo` when moving to commercial pilot).
