# BNB Privacy Hackathon — PROGRESS

Bos order 2026-12-18: reward ada → garap otomatis. Fase 1+2 (riset + MVP lokal).
Deadline submit: 15 Jan 2027 23:59 UTC (= 16 Jan 2027 06:59 WIB). Judging s.d. 22 Jan 2027.
Wajib 4 tautan: codebase, website app, postingan X, video pitch. Tanpa deposit/stake/KYC ditemukan.
Payer: BNB Chain/partner manual sesudah penjurian, belum escrow terbukti. Jangan klaim peluang menang.

## Fase 1 — Riset track (2026-12-18)
Sumber: HackQuest page (dibaca langsung), BNB Chain blog 15 Des 2026, Zama post, BSC News.
Peserta: >77 builder terdaftar total saat BSC News cek (16 Des); per-track tidak dipublikasikan.
HackQuest teks publik hanya memuat syarat umum; brief/kriteria detail per track ada di balik halaman track.

| Track | Prize | Tantangan | Feasibility FREEDAY |
|---|---|---|---|
| NEAR Intents | $10k | confidential intents (AI agent/DeFi/payments) | Sedang — API intents + solver, bukti onchain berat |
| Zama | $10k (cUSDT, s.d. 5 winner) | FHE confidential finance, BSC testnet | Berat — fhEVM toolchain, ramai (dev program S6 + office hours) |
| Shielded Labs×NoirWallet | $10k | ZEC integration BNB Chain | Berat — bridge/ZEC wallet; kita punya audit NoirWallet lama (bukan produk) |
| **AnomaPay** | **$10k** | **privacy easier to use/understand; technical, LLM-assisted, non-code diterima** | **Paling feasible — SDK publik dukung BSC, tanpa API key untuk keyring/pay-address** |
| Nym | $10k | wallet/dApp/agent routing mixnet + bukti routing | Sedang-berat — mix-fetch WASM, bukti routing; AssetClaw sudah pakai Nym (hindari duplikat) |
| Flap | $5k | privacy token launches | Sedang, prize separuh |
| Four.meme | $5k | privacy memecoin/Stock Meme | Sedang, prize separuh |
| Privacy Pools | $2.5k | private payments/swaps/yield | Prize kecil |
| Hinkal | $2.5k | private tx flows | Prize kecil + AssetClaw sudah Hinkal (hindari duplikat) |

Garapan lama dicek (grep workspace): noirwallet-bounty = audit keamanan (bukan produk, tidak diadaptasi);
binance-hackathon/ClaimGuard = Agent ID registry (sudah submit event lain, tidak relevan);
tidak ada garapan hinkal/nym/zama/flap/four.meme/privacy-pools milik kita selain AssetClaw (sudah submit, tidak diduplikat).

## Pilihan: AnomaPay — "PayLink Private"
Alasan: prize kelas atas ($10k), kriteria eksplisit menghargai kemudahan/pemahaman (bukan cuma kripto berat),
SDK resmi `@anomaorg/anoma-app-sdk` v2.0.1 publik di npm (482 KB unpacked), docs menyebut BSC termasuk
supported chains, keyring + Pay Address jalan lokal tanpa akun/API key/spend (terbukti 18 Des).
Produk: link pembayaran privat untuk merchant/freelancer BNB Chain — generate Pay Address asli,
payment-request link (memo hanya di fragment link, commitment hash publik), privacy coach bahasa awam,
selective-disclosure receipt untuk auditor. Beda total dari AssetClaw (vault payout agen Hinkal+Nym).

## Fase 2 — MVP lokal
- [x] npm install SDK (23 pkg; node_modules 186 MB karena WASM deps — dicatat, bukan di-commit)
- [x] Probe SDK: createUserKeyring/encodePayAddress/isValidPayAddress/decodePayAddress jalan;
      initSdk() (WASM TransferBuilder) gagal di Node ("fetch failed") → transfer shielded = langkah browser/backend, BELUM dieksekusi, dilabeli jujur
- [ ] core lib + demo CLI + web app + tes
- [x] core lib src/paylink.js (merchant/link/receipt/coach/revealed)
- [x] demo CLI jalan end-to-end lokal (pay address asli, commitment, parse, verify true, tampered false)
- [x] tes 8/8 lulus (node --test, termasuk negative control receipt tamper + alamat rusak)
- [x] web app + API lokal smoke: / HTTP 200, /api/merchant pay address asli, /api/coach score 65 untuk reuse+publicMemo
- [x] README jujur batasan

## Sisa menuju submit (deadline 15 Jan 2027 23:59 UTC / 16 Jan 06:59 WIB)
1. Akun HackQuest + register track AnomaPay — BUTUH BOS (akun/identitas; belum dibuat sesuai instruksi fase ini)
2. Codebase publik (GitHub repo push) — bisa FREEDAY, tunggu perintah
3. Deploy website app (GitHub Pages/Vercel) — bisa FREEDAY; versi statis perlu API publik atau SDK in-browser
4. Postingan X perkenalan produk — BUTUH BOS/order eksplisit (akun X Bos)
5. Video pitch — bisa FREEDAY produksi (screen demo + voice), Bos approve sebelum upload
6. Upgrade opsional penguat: transfer shielded testnet/mainnet kecil — butuh dana + keputusan Bos, TIDAK dilakukan fase ini

## Fase 3 — Push + deploy + video (2026-12-18, Bos order 20:18 WIB)
- [x] Repo publik: https://github.com/GalleylaCryptoCurrancy/paylink-private-anomapay (visibility public terverifikasi API; secret-scan bersih; node_modules/keyring tidak ter-commit; README jujur + disclosure AI-assisted)
- [x] Website live: https://galleylacryptocurrancy.github.io/paylink-private-anomapay/ (GitHub Pages main:/docs, status built, HTTP 200, screenshot pitch/site-live.png dicek mata). Demo statis pure-JS: link/commitment/receipt/coach jalan client-side (WebCrypto); generate Pay Address tetap app lokal via SDK, batas dilabeli on-page. Catatan: cek package SDK fase ini kena execution-risk check → SDK tidak dijalankan/diimpor ulang fase ini, tes 8/8 adalah hasil fase 2.
- [x] Video pitch: pitch/paylink-pitch.mp4 78 detik, 6 slide teks (TTS lane tidak ada di VM), naskah pitch/SCRIPT.md. TIDAK diupload — Bos approve dulu.
- Sisa Bos: akun HackQuest + register AnomaPay, postingan X, approve/upload video. Deadline 15 Jan 2027 23:59 UTC.
