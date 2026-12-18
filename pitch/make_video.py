#!/usr/bin/env python3
"""Render pitch slides (PIL) — text mirrors pitch/SCRIPT.md scenes."""
import os, textwrap
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
BG, CARD, INK, MUT, ACC = (11,14,20), (20,25,38), (232,236,244), (154,166,189), (240,185,11)
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
OUT = os.path.join(os.path.dirname(__file__), "frames")
os.makedirs(OUT, exist_ok=True)

SCENES = [
 ("PAYLINK PRIVATE", "On-chain privacy, made easy",
  "Every payment you receive on BNB Chain is public — sender, amount, "
  "your whole history, forever. Privacy tools exist. Almost nobody uses "
  "them, because they're hard."),
 ("1 · YOUR PAY ADDRESS", "Share it like an email address",
  "A merchant generates a real Anoma Pay Address with the official SDK. "
  "Senders encrypt a shielded payment to it. No wallet address to reuse."),
 ("2 · PAYMENT LINK", "The memo never goes public",
  "Amount, token, expiry — and a private memo that travels only inside "
  "the link. Publish just the hash commitment as proof the invoice "
  "existed. The customer pays shielded: no sender, no receiver, no "
  "amount on-chain."),
 ("3 · PRIVACY COACH", "Most leaks are habits, not cryptography",
  "Address reuse, public memos, KYC-exchange funding, round amounts — "
  "scored in plain language, each leak explained in one sentence."),
 ("4 · SELECTIVE DISCLOSURE", "Prove it to an auditor. Only the auditor.",
  "Reveal memo + salt; it verifies against the public commitment. "
  "Nobody else can open it. A tampered receipt fails — tested."),
 ("HONEST BOUNDARY", "Real today, labelled where it isn't",
  "Real: Pay Addresses, links, receipts, coach — 8/8 tests. "
  "Not executed: the shielded transfer (SDK in-browser + funded "
  "balance). Labelled, not faked.\n"
  "Demo + code: github.com/GalleylaCryptoCurrancy/\n"
  "paylink-private-anomapay\n"
  "AnomaPay track · AI-assisted (FREEDAY)"),
]

for i, (kicker, title, body) in enumerate(SCENES):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 10], fill=ACC)
    d.rounded_rectangle([70, 80, W-70, H-70], 24, fill=CARD)
    d.text((120, 130), kicker, font=ImageFont.truetype(F, 30), fill=ACC)
    y = 185
    for line in textwrap.wrap(title, 34):
        d.text((120, y), line, font=ImageFont.truetype(F, 54), fill=INK); y += 66
    y += 18
    for para in body.split("\n"):
        for line in textwrap.wrap(para, 62) or [""]:
            d.text((120, y), line, font=ImageFont.truetype(FR, 31), fill=MUT); y += 43
    d.text((120, H-120), f"{i+1} / {len(SCENES)}", font=ImageFont.truetype(FR, 24), fill=MUT)
    img.save(os.path.join(OUT, f"scene{i+1}.png"))
print("slides:", len(SCENES))
