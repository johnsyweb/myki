import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

async function generateIcons(): Promise<void> {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const svgContent = readFileSync(
    join(process.cwd(), 'website/public/icon.svg'),
    'utf-8'
  );

  const sizes = [
    { size: 180, name: 'apple-touch-icon.png' },
    { size: 192, name: 'icon-192.png' },
    { size: 512, name: 'icon-512.png' },
    { size: 32, name: 'favicon-32x32.png' },
    { size: 16, name: 'favicon-16x16.png' },
  ];

  for (const { size, name } of sizes) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<!DOCTYPE html><html><head><style>
      body{margin:0}svg{display:block;width:100%;height:100%}
    </style></head><body>${svgContent}</body></html>`);
    const screenshot = await page.screenshot({ type: 'png' });
    writeFileSync(join(process.cwd(), 'website/public', name), screenshot);
  }

  await browser.close();
}

generateIcons().catch((err: unknown) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
