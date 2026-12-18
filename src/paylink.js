// PayLink Private — core library
// AnomaPay track, BNB Chain Privacy Hackathon.
//
// What is REAL here (executed, tested):
//  - Anoma keyring + Pay Address generation/validation via the official
//    @anomaorg/anoma-app-sdk (v2.0.1). A Pay Address encodes the receiver's
//    four public keys; senders encrypt a shielded resource to it.
//  - Payment-request links: amount/token/expiry + a hash commitment to the
//    memo. The memo itself only travels inside the link fragment.
//  - Selective-disclosure receipts: reveal the memo+salt to an auditor,
//    who verifies it against the public commitment. Nobody else can.
//  - A plain-language privacy coach (rule-based, labelled as such).
//
// What is NOT executed here (honest boundary):
//  - The shielded transfer itself. That needs the SDK's WASM
//    TransferBuilder in a browser, a funded shielded balance, and the
//    Anoma backend — i.e. mainnet funds. This MVP never touches funds.
import { createHash, randomBytes } from "node:crypto";
import {
  createUserKeyring,
  encodePayAddress,
  extractUserPublicKeys,
  isValidPayAddress,
  decodePayAddress,
} from "@anomaorg/anoma-app-sdk";

export const CHAIN = { name: "BNB Smart Chain", chainId: 56, network: "bsc" };
const TOKENS = ["USDT", "USDC", "BNB", "XAN"];

const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const b64url = (obj) =>
  Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const unb64url = (s) => JSON.parse(Buffer.from(s, "base64url").toString("utf8"));

/** Create a merchant identity: real Anoma keyring + shareable Pay Address.
 *  The keyring contains private keys — caller must store it securely and
 *  never put it in a link. Only the Pay Address is shareable. */
export function createMerchant() {
  const keyring = createUserKeyring();
  const payAddress = encodePayAddress(extractUserPublicKeys(keyring));
  return { keyring, payAddress };
}

export function validatePayAddress(addr) {
  if (typeof addr !== "string" || addr.length === 0)
    return { ok: false, reason: "empty" };
  if (!isValidPayAddress(addr)) return { ok: false, reason: "invalid_format" };
  const keys = decodePayAddress(addr);
  return { ok: true, publicKeyFields: Object.keys(keys) };
}

/** Build a payment request. Returns { request, link, receipt }.
 *  - request.commitment is safe to publish (hash of salt+memo+amount+token).
 *  - link carries the memo in its fragment (never sent to a server).
 *  - receipt (salt+memo) stays with the merchant for selective disclosure. */
export function createPaymentRequest({
  payAddress,
  amount,
  token = "USDT",
  memo = "",
  expiryMinutes = 60 * 24,
  baseUrl = "https://paylink.example/pay",
  now = Date.now(),
} = {}) {
  const v = validatePayAddress(payAddress);
  if (!v.ok) throw new Error(`invalid pay address: ${v.reason}`);
  if (!TOKENS.includes(token)) throw new Error(`unsupported token: ${token}`);
  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt <= 0) throw new Error("amount must be > 0");
  if (!(expiryMinutes > 0)) throw new Error("expiryMinutes must be > 0");

  const salt = randomBytes(16).toString("hex");
  const expiresAt = new Date(now + expiryMinutes * 60_000).toISOString();
  const commitment = sha256(`${salt}|${memo}|${amt}|${token}|${payAddress}`);
  const request = {
    v: 1,
    chain: CHAIN.network,
    chainId: CHAIN.chainId,
    payAddress,
    amount: amt,
    token,
    expiresAt,
    commitment,
  };
  const link = `${baseUrl}#${b64url({ ...request, memo })}`;
  const receipt = { salt, memo, amount: amt, token, payAddress, commitment };
  return { request, link, receipt };
}

/** Parse + validate a payment link a sender received. */
export function parsePaymentLink(link, now = Date.now()) {
  const frag = String(link).split("#")[1];
  if (!frag) throw new Error("link has no payload fragment");
  const data = unb64url(frag);
  const v = validatePayAddress(data.payAddress);
  if (!v.ok) throw new Error(`invalid pay address in link: ${v.reason}`);
  if (data.chainId !== CHAIN.chainId)
    throw new Error(`wrong chain: ${data.chainId}`);
  const expired = now > Date.parse(data.expiresAt);
  return { ...data, expired };
}

/** Auditor check: does this revealed receipt match the public commitment? */
export function verifyReceipt(receipt) {
  const expect = sha256(
    `${receipt.salt}|${receipt.memo}|${receipt.amount}|${receipt.token}|${receipt.payAddress}`
  );
  return expect === receipt.commitment;
}

/** Plain-language privacy coach. Rule-based (not an LLM, not on-chain data):
 *  scores how linkable a payment habit is and explains each leak simply. */
export function privacyCoach({
  reusesSamePayAddress = false,
  roundAmount = false,
  memoInPublicPost = false,
  paysFromKycExchangeWallet = false,
  usesShieldedTransfer = true,
} = {}) {
  const findings = [];
  let score = 100;
  const hit = (points, title, plain) => {
    score -= points;
    findings.push({ points, title, plain });
  };
  if (!usesShieldedTransfer)
    hit(45, "Public transfer",
      "A normal BNB Chain transfer shows sender, receiver and amount to everyone, forever. A shielded AnomaPay transfer hides all three.");
  if (reusesSamePayAddress)
    hit(20, "Pay Address reuse",
      "Sharing one Pay Address everywhere lets people connect your payments to one identity. Use a fresh one per customer or per invoice.");
  if (paysFromKycExchangeWallet)
    hit(20, "Funding from a KYC exchange wallet",
      "Depositing straight from an exchange account that knows your name links that identity to your shielded balance entry point.");
  if (roundAmount)
    hit(10, "Round amount",
      "Exactly 100.00 is easy to spot and match across records. A natural invoice amount blends in better.");
  if (memoInPublicPost)
    hit(15, "Memo posted publicly",
      "Posting the invoice memo (or the full payment link) in public re-links the private payment to you. Share links privately; publish only the commitment hash.");
  return {
    score: Math.max(score, 0),
    grade: score >= 85 ? "strong" : score >= 60 ? "okay" : "leaky",
    findings,
    note: "Rule-based guidance, not a guarantee. Shielded transfers hide amount and parties on-chain; habits around them can still leak identity.",
  };
}

/** What the world sees vs what stays private — for the explainer UI. */
export function whatIsRevealed() {
  return {
    publicOnChain: [
      "That a shielded-pool transaction happened (timing, gas payer for deposit/withdraw legs)",
      "Deposit/withdraw amounts at the pool boundary",
      "The payment commitment hash, if the merchant publishes it",
    ],
    staysPrivate: [
      "Sender and receiver of a shielded-to-shielded transfer",
      "Transfer amount inside the shielded pool",
      "Invoice memo (only in the link fragment; revealed only via receipt)",
      "Receiver's other payments and balance",
    ],
  };
}
