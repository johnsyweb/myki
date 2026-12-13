import { chromium } from 'playwright';
import { resolve } from 'path';

async function generateOgImage(): Promise<void> {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });

  await page.setContent(`<!DOCTYPE html>
<html lang="en-AU">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      margin: 0;
      width: 1200px;
      height: 630px;
      display: grid;
      place-items: center;
      background: linear-gradient(165deg, #e8f1f8, #eef6f2);
      font-family: "Avenir Next", "Segoe UI", sans-serif;
      color: #0d2137;
    }
    .card {
      width: 1000px;
      padding: 48px 56px;
      border-radius: 24px;
      background: #fff;
      border: 1px solid #c5d6e8;
      box-shadow: 0 20px 50px rgba(13, 33, 55, 0.12);
    }
    .kicker { color: #0b6e4f; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    h1 { font-family: Georgia, serif; font-size: 64px; line-height: 1.1; margin: 16px 0; }
    p { font-size: 28px; color: #3d5a73; margin: 0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="kicker">johnsy.com / myki</div>
    <h1>Is a half-price 365-day myki Pass worth it?</h1>
    <p>Lock in before 31 Dec 2026 — or learn why you should not.</p>
  </div>
</body>
</html>`);

  await page.screenshot({
    path: resolve('website/public/og-image.png'),
    type: 'png',
  });
  await browser.close();
}

generateOgImage().catch((err: unknown) => {
  console.error('Error generating og-image.png:', err);
  process.exit(1);
});
