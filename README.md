# IN Gratuity & EPF Calc (`in-gratuity-epf`)

**Live App**: https://peterkuo.github.io/in-gratuity-epf/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable statutory Gratuity & EPF compounding calculator for salaried employees in India (`IN` region only). Computes Payment of Gratuity Act payouts (`15/26 × Last Basic+DA × Years`, 5-year service eligibility, `> 6 months` rounding rule, ₹20 Lakh tax-free ceiling) alongside EPF compounding at **8.25% p.a.** (EPFO monthly running balance credited annually, ₹15,000 EPS wage cap, and ₹2.5 Lakh/yr employee contribution tax threshold alert).

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Calculations use 2025–2026 India statutory constants (Payment of Gratuity Act, 1972; Income Tax Act Sec 10(10) ₹20L limit; EPFO 8.25% interest rate & ₹1,250/mo EPS ceiling). Verify final payouts with your employer, EPFO passbook, or CA.

## Features

- **Gratuity Calculator (15/26 Rule)**: Enter monthly `Basic + DA (₹)` and tenure (`Years` + `Months`). Automatically applies the 5-year continuous service rule (with a 4y 8m+ awareness badge), `> 6 months` year rounding, and the ₹20,00,000 tax-free cap split.
- **EPF 8.25% Compounding**: Projects your EPF balance over `1–40` years with `0% / 5% / 8% / 10%` annual salary increment presets, tracking principal vs. 8.25% interest and flagging when annual employee EPF exceeds the ₹2.5 Lakh tax-free cap.
- **Interactive Growth Chart**: Pure inline SVG chart with a year scrubber (`#inspectYear`) comparing EPF Balance, Principal Contributed, and Gratuity against the ₹20L cap.
- **Rule Options in Help (`?`)**: Toggle between Covered (`15/26`) vs. Uncovered (`15/30`) Gratuity establishments and Full Basic+DA vs. ₹15,000-capped EPF contributions.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Hindi (`hi`) and English (`en`) UI per `(A)`-class India-specific rules (`IN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/in-gratuity-epf/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
