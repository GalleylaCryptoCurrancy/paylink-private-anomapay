# PayLink Private — AnomaPay made easy on BNB Chain

Private payment links for merchants and freelancers. A customer pays a
shielded AnomaPay transfer on BNB Smart Chain: sender, receiver and amount
do not appear on-chain, and the invoice memo never touches a server or a
public post.

Built for the **AnomaPay track** ("Onchain Privacy Made Easy", $10,000) of
the BNB Chain Privacy Hackathon (HackQuest, submissions close
15 Jan 2027 23:59 UTC).

## Why
Privacy tools fail on usability, not cryptography. Nobody wants to paste a
184-character address, guess what is revealed, or leak their whole payment
history by reusing one address. PayLink Private wraps AnomaPay in three
things a normal seller understands:

1. **A payment link** — amount, token, expiry, and a private memo carried
   only in the link fragment. Publish the hash commitment as proof an
   invoice existed; the memo itself stays between buyer and seller.
2. **A privacy coach** — plain-language score of linkable habits (address
   reuse, public memos, KYC-exchange funding, round amounts), each leak
   explained in one sentence. Rule-based, labelled as such.
3. **Selective-disclosure receipts** — when an auditor or tax office asks,
   reveal memo+salt; they verify it against the public commitment. Nobody
   else can open it, and a tampered receipt fails verification.

## What is real vs not executed (honest boundary)
Real and tested here, via the official `@anomaorg/anoma-app-sdk` v2.0.1:
Anoma keyring generation, Pay Address encoding/validation/decoding
(BSC is a supported chain per Anoma docs), payment-link round-trip,
commitment/receipt verification, coach scoring, web UI + JSON API.

**Not executed:** the shielded transfer itself. It needs the SDK's WASM
`TransferBuilder` in a browser, a funded shielded balance and the Anoma
backend — mainnet funds. This MVP moves no funds and claims no on-chain
transaction. Deposit/withdraw legs at the shielded-pool boundary remain
visible on-chain; shielded-to-shielded transfers hide sender, receiver
and amount. Demo merchant keyrings are generated server-side per request
and discarded; production must generate/store the keyring in the
merchant's own browser vault and never transmit it.

## Live demo
https://galleylacryptocurrancy.github.io/paylink-private-anomapay/ — static
in-browser demo: payment-link creation, commitment/receipt verification and
the privacy coach run entirely client-side (WebCrypto). Pay Address
*generation* runs in the local app below via the official SDK; the static
page accepts a pasted Pay Address and labels that boundary on-page.

## Run
```bash
npm install
npm test        # 8 tests, node:test
npm run demo    # end-to-end local flow, no funds move
npm run serve   # web app + API at http://localhost:8787
```
Requires Node >= 22 (SDK requirement).

## Layout
- `src/paylink.js` — core library (merchant, links, receipts, coach)
- `src/demo.js` — CLI end-to-end demo
- `src/serve.js` — tiny local server (static app + JSON API)
- `web/index.html` — single-page app (local server version)
- `docs/index.html` — static GitHub Pages demo (client-side link/coach/receipt)
- `pitch/SCRIPT.md` — 60–90s pitch script
- `test/paylink.test.js` — 8 tests incl. negative controls

AI-assisted build (FREEDAY agent), disclosed per hackathon norms.
