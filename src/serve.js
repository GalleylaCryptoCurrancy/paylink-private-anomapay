// Tiny local server for the PayLink Private web app.
// Serves web/index.html and a JSON API backed by the real Anoma SDK.
// Local/demo only: merchant keyrings are generated per-request and the
// private keyring is NEVER returned by the API (only the Pay Address).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import {
  createMerchant, createPaymentRequest, parsePaymentLink,
  privacyCoach, whatIsRevealed,
} from "./paylink.js";

const port = process.env.PORT || 8787;
const json = (res, code, obj) => {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(obj));
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/") {
      const html = await readFile(new URL("../web/index.html", import.meta.url));
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(html);
    }
    if (url.pathname === "/api/merchant") {
      const { payAddress } = createMerchant(); // keyring stays server-side, discarded in demo
      return json(res, 200, { payAddress, note: "Demo identity. Production: keyring generated & stored in the merchant's browser vault." });
    }
    if (url.pathname === "/api/request") {
      const q = Object.fromEntries(url.searchParams);
      const { request, link } = createPaymentRequest({
        payAddress: q.payAddress, amount: Number(q.amount),
        token: q.token || "USDT", memo: q.memo || "",
        baseUrl: `http://localhost:${port}/pay`,
      });
      return json(res, 200, { request, link });
    }
    if (url.pathname === "/api/parse") {
      return json(res, 200, parsePaymentLink(url.searchParams.get("link") || ""));
    }
    if (url.pathname === "/api/coach") {
      const q = Object.fromEntries(url.searchParams);
      const bool = (k, d) => (k in q ? q[k] === "1" : d);
      return json(res, 200, privacyCoach({
        reusesSamePayAddress: bool("reuse", false),
        roundAmount: bool("round", false),
        memoInPublicPost: bool("publicMemo", false),
        paysFromKycExchangeWallet: bool("kycWallet", false),
        usesShieldedTransfer: bool("shielded", true),
      }));
    }
    if (url.pathname === "/api/revealed") return json(res, 200, whatIsRevealed());
    json(res, 404, { error: "not found" });
  } catch (e) {
    json(res, 400, { error: e.message });
  }
}).listen(port, () => console.log(`PayLink Private at http://localhost:${port}`));
