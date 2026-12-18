// End-to-end local demo: merchant -> payment link -> sender parses ->
// auditor verifies selective disclosure. No funds move; the shielded
// transfer step is labelled, not executed (needs browser WASM + funded
// shielded balance + Anoma backend).
import {
  createMerchant, createPaymentRequest, parsePaymentLink,
  verifyReceipt, privacyCoach, whatIsRevealed,
} from "./paylink.js";

const merchant = createMerchant();
console.log("Merchant Pay Address (shareable):", merchant.payAddress);

const { request, link, receipt } = createPaymentRequest({
  payAddress: merchant.payAddress,
  amount: 49.9, token: "USDT",
  memo: "Invoice #1042 - logo design, final payment",
  expiryMinutes: 60 * 24 * 3,
});
console.log("\nPublic commitment (safe to publish):", request.commitment);
console.log("Payment link (share privately):", link);

const parsed = parsePaymentLink(link);
console.log("\nSender sees:", parsed.amount, parsed.token,
  "| memo:", parsed.memo, "| expired:", parsed.expired);
console.log("[NOT EXECUTED] Shielded transfer via AnomaPay SDK TransferBuilder",
  "— browser WASM + funded shielded balance + backend required.");

console.log("\nAuditor verifies revealed receipt:", verifyReceipt(receipt));
console.log("Tampered receipt verifies:",
  verifyReceipt({ ...receipt, amount: 1 }));

const coach = privacyCoach({ reusesSamePayAddress: true, roundAmount: false });
console.log("\nPrivacy coach score:", coach.score, coach.grade);
for (const f of coach.findings) console.log("-", f.title + ":", f.plain);
console.log("\nStays private:", whatIsRevealed().staysPrivate.join("; "));
