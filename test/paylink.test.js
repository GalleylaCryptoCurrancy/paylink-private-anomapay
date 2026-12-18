import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createMerchant, validatePayAddress, createPaymentRequest,
  parsePaymentLink, verifyReceipt, privacyCoach, whatIsRevealed,
} from "../src/paylink.js";

test("merchant Pay Address is real SDK format and validates", () => {
  const { payAddress } = createMerchant();
  assert.equal(payAddress.length, 184);
  const v = validatePayAddress(payAddress);
  assert.equal(v.ok, true);
  assert.deepEqual(v.publicKeyFields.sort(), [
    "authorityPublicKey", "discoveryPublicKey",
    "encryptionPublicKey", "nullifierKeyCommitment",
  ]);
});

test("tampered / empty pay addresses are rejected", () => {
  const { payAddress } = createMerchant();
  assert.equal(validatePayAddress(payAddress.slice(0, -2) + "xx").ok, false);
  assert.equal(validatePayAddress("").ok, false);
  assert.equal(validatePayAddress("0x1234").ok, false);
});

test("two merchants get different pay addresses", () => {
  assert.notEqual(createMerchant().payAddress, createMerchant().payAddress);
});

test("payment link round-trips and commitment hides memo", () => {
  const { payAddress } = createMerchant();
  const { request, link, receipt } = createPaymentRequest({
    payAddress, amount: 49.9, token: "USDT", memo: "secret invoice",
  });
  assert.ok(!request.commitment.includes("secret"));
  assert.equal(request.commitment.length, 64);
  const parsed = parsePaymentLink(link);
  assert.equal(parsed.amount, 49.9);
  assert.equal(parsed.memo, "secret invoice");
  assert.equal(parsed.chainId, 56);
  assert.equal(parsed.expired, false);
  assert.equal(verifyReceipt(receipt), true);
});

test("receipt tampering fails verification (negative control)", () => {
  const { payAddress } = createMerchant();
  const { receipt } = createPaymentRequest({
    payAddress, amount: 10, memo: "a",
  });
  assert.equal(verifyReceipt({ ...receipt, amount: 999 }), false);
  assert.equal(verifyReceipt({ ...receipt, memo: "b" }), false);
  assert.equal(verifyReceipt({ ...receipt, salt: "00".repeat(16) }), false);
});

test("expired link is flagged; bad inputs throw", () => {
  const { payAddress } = createMerchant();
  const { link } = createPaymentRequest({
    payAddress, amount: 5, expiryMinutes: 1, now: 0,
  });
  assert.equal(parsePaymentLink(link, 10 * 60_000).expired, true);
  assert.throws(() => createPaymentRequest({ payAddress, amount: 0 }));
  assert.throws(() => createPaymentRequest({ payAddress, amount: 5, token: "DOGE" }));
  assert.throws(() => createPaymentRequest({ payAddress: "bad", amount: 5 }));
  assert.throws(() => parsePaymentLink("https://x.example/no-fragment"));
});

test("privacy coach scores leaks and explains them", () => {
  const good = privacyCoach({});
  assert.equal(good.score, 100);
  assert.equal(good.grade, "strong");
  const leaky = privacyCoach({
    usesShieldedTransfer: false, reusesSamePayAddress: true,
    memoInPublicPost: true, roundAmount: true,
  });
  assert.ok(leaky.score < 60);
  assert.equal(leaky.grade, "leaky");
  assert.equal(leaky.findings.length, 4);
  for (const f of leaky.findings) assert.ok(f.plain.length > 30);
});

test("whatIsRevealed separates public vs private", () => {
  const r = whatIsRevealed();
  assert.ok(r.publicOnChain.length >= 3);
  assert.ok(r.staysPrivate.length >= 3);
});
