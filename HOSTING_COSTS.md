# Hosting Options, Resource Sizing & Cost Comparison — कलाSetu (`KalaSetu-UP`)

> **Policy:** No hosting has been purchased or provisioned. All tiers below are documented for planning and cost approval.

---

## 1. Component Resource Requirements

| Service | Minimum (Evaluation / Pilot) | Recommended Production | Notes |
|---|---|---|---|
| **Next.js Marketplace (`KalaSetu-UP`)** | 1 vCPU, 512 MB–1 GB RAM | 2 vCPU, 2 GB RAM | SSR + API routes + Sharp image optimization |
| **PostgreSQL Database** | 0.25 vCPU, 256 MB RAM, 500 MB disk | 1–2 vCPU, 1–2 GB RAM, 20 GB SSD | Automated daily backup + PITR required |
| **FastAPI Macro AI (`KalaSetu-MacroAI`)** | 1–2 vCPU, 2 GB RAM | 2–4 vCPU, 4 GB RAM (CPU) | Holds ODOP vision models & CV evidence pipeline in RAM |
| **Object Storage (Images)** | 10 GB | 50–100 GB | Cloudflare R2 / AWS S3 for craft & verification photos |

---

## 2. Option A — Free-Tier / Hackathon-to-Pilot Stack (₹0 – ₹450 / mo)

Best for supervised pilot testing with low concurrent traffic (cold-start caveats apply):
- **Next.js Marketplace:** Vercel Hobby (free) or Render Free Web Service (spins down after idle).
- **PostgreSQL:** Neon Free Tier (`0.5 GB` storage, 190 compute hours/mo) or Supabase Free (`500 MB` DB, pauses after 7 days inactivity).
- **Object Storage:** Cloudflare R2 Free Tier (`10 GB` storage/mo, `0` egress fees).
- **FastAPI Macro AI (`KalaSetu-MacroAI`):** Local / Hugging Face Spaces CPU Basic (`16 GB` RAM free if public/sleep-enabled) or Oracle Cloud Always-Free ARM Ampere VM (up to 4 OCPUs / 24 GB RAM where region quota allows).
- **Limitations:** Free PaaS instances sleep on idle (30–50s wake latency), lack strict SLA, and `Supabase`/`Vercel Hobby` restrict commercial terms. **Not recommended for live commercial payments.**

---

## 3. Option B — Affordable Managed Cloud Stack (Recommended Initial Launch: ~₹2,800 – ₹5,000 / mo · \$34 – \$60 / mo)

- **Next.js Marketplace:** Railway / Render Starter or Fly.io (`1–2 GB RAM`, always-on HTTPS): **~\$7–\$15/mo**
- **Managed PostgreSQL:** Neon Launch (`$19/mo` w/ PITR) or Render Managed Postgres Starter (`$7/mo` + automated backups): **~\$7–\$19/mo**
- **FastAPI Macro AI (`KalaSetu-MacroAI`):** Render Standard (`2 GB RAM`) or Fly.io `performance-2x`/`shared-cpu-2x 2–4GB`: **~\$15–\$25/mo**
- **Object Storage:** Cloudflare R2 (`$0.015/GB/mo`, zero egress): **~\$0.50–\$2/mo**
- **Custom Domain & DNS/WAF:** Cloudflare Free DNS + `.in` domain (~₹650/yr amortized **~₹55/mo**)

---

## 4. Option C — Single-Node Indian/Regional VPS Docker Stack (~₹1,200 – ₹2,500 / mo · \$14 – \$30 / mo)

Using the included [docker-compose.production.yml](file:///Users/palaksingh/Desktop/KalaSetu-UP/docker-compose.production.yml) + Caddy TLS:
- **VPS Provider:** DigitalOcean Bangalore (`BLR1`), Linode Mumbai, or Hetzner (`4 vCPU / 8 GB RAM / 80 GB NVMe`): **~\$24/mo (~₹2,000/mo)** or **\$12/mo (2 vCPU / 4 GB)** if MacroAI runs light models.
- **Managed Offsite Backup + R2 Snapshot Storage:** **~\$2–\$5/mo**.
- **Pros:** Low India latency (Mumbai/Bengaluru), runs `web`, `postgres`, and `macro-ai` on an isolated private Docker bridge network so port `8008` is never exposed publicly, predictable fixed billing.
- **Cons:** Requires OS security patching, backup script monitoring, and manual vertical scaling beyond ~1,000 DAU.

---

## 5. Variable AI & External Communication Costs (Pay-As-You-Go Only If Approved)

| External Service | Current Mode | Expected Unit Cost When Enabled |
|---|---|---|
| Local Macro AI Classifier + RAG (`/analyze-multi`, `/assistant` local) | **Active (\$0)** | Compute only (covered by server hosting) |
| Remote Adaption VLM (`call_remote_vlm=true`) | Optional (existing token) | Provider token billing; currently throttled at `20 req/min/IP` & `6 MB/img` |
| Razorpay / Cashfree Split Settlement | Sandbox (`$0`) | ~2% per domestic UPI/card txn (UPI often 0% under MDR rules) |
| Meta WhatsApp Cloud API | Sandbox (`$0`) | Meta conversation pricing (~₹0.12–₹0.78 per utility/service session in India) |
| Exotel / Telephony Missed-Call IVR | Sandbox (`$0`) | Virtual number rental (~₹1,000/mo) + ~₹0.40–₹0.60/min |
