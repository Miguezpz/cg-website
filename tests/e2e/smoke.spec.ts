import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/privacidad/', '/gracias/', '/no-existe/'];

test('la home carga con lang es-MX y un solo h1', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX');
  await expect(page.locator('h1')).toHaveCount(1);
});

test.describe('axe (estado final, sin animaciones a medio camino)', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of pages) {
    test(`sin violaciones serias o críticas de axe en ${path}`, async ({
      page,
    }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(
        blocking,
        blocking
          .map(
            (v) =>
              `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
          )
          .join('\n'),
      ).toEqual([]);
    });
  }
});

for (const path of pages) {
  test(`sin scroll horizontal en ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('a 320 px no hay scroll horizontal y el CTA del Hero va en una línea (T3.37)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(320);
  const cta = (await page.locator('a[data-source="hero"]').boundingBox())!;
  expect(cta.height).toBeLessThanOrEqual(53);
});
