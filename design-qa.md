# Admin sign-in email

final result: passed

## Findings

No blocking visual differences remain. The desktop preview reproduces the selected CSB header, title, orange rule, six-digit code, instructions and shield notice. The code is one text run. Arial with Helvetica and sans-serif fallbacks gives the heading and numerals a slightly different shape from the mockup. The line breaks, weight and overall proportions match.

## Comparison evidence

- Source image `/Users/marcos/.codex/generated_images/01a27721-b938-74c0-a79c-952aefa0a361/exec-af0f209d-0385-4487-8b48-93914b47dc44.png` is option 2 at 1254 × 1254 pixels.
- The [comparison view](http://127.0.0.1:4548/compare) shows the source on the left and the rendered template on the right with the same sample code and 10-minute expiry. The in-app browser captured both together at 1214 × 610 pixels, one output pixel per CSS pixel. The source was scaled to 600 × 600 CSS pixels. The final message measured 600 × 601 CSS pixels in a 1280-pixel browser. Browser captures are in the session. The [standalone preview](/Users/marcos/.codex/visualizations/2026/12/15/01a27721-b938-74c0-a79c-952aefa0a361/admin-email.html) embeds the same image bytes locally.
- The first comparison showed a slightly shorter headline and lower footer. Increasing the desktop headline from 48 to 50 pixels and tightening the gaps below the code and divider brought the title width, instruction baselines and footer back into alignment. No additional crops were necessary. The 600-pixel comparison clearly shows the roof line, thin architectural details, orange rule, individual digits and shield.
- The header uses the original artwork with the white edge excluded. The white body, dark text and orange accent match the reference. The shield uses Lucide's ShieldCheck with a transparent background. The code and instructions remain independent of the artwork.
- [Mobile comparisons](http://127.0.0.1:4548/mobile) at 320, 390 and 500 CSS pixels kept all digits on one line. The browser instruction wraps at 320 pixels without clipping. The standalone email preview logged no console errors. The comparison harness logged two MutationObserver errors on initial navigation. Neither the email nor the comparison HTML includes scripts.

## Verification

- All 12 tests passed using an isolated PostgreSQL database and mocked delivery. The plain-text and HTML codes agree and contact inquiries remain text only.
- Checked Resend serialization locally, including both inline image references. Verified plain-text delivery remains available when assets are missing.
- Type checking, lint and production build passed. Both images appear in the admin route's build trace.

## Remaining coverage

Actual inbox rendering, including automatic dark mode and client-specific styling, was not tested. No real message was sent.
