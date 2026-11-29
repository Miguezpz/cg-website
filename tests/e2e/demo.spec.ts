import { test, expect } from '@playwright/test';

test.describe('Contenido demo', () => {
  test('no se ve ningún [[PENDIENTE]] y cada demo dice qué falta', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('main')).not.toContainText('[[PENDIENTE]]');
    // Cada vez hay menos avisos: el contenido real los va reemplazando.
    const notes = page.locator('.demo-note');
    for (const text of await notes.allTextContents()) {
      expect(text).toMatch(/^\s*Demo/);
      expect(text).toMatch(/Falta|Confirmar|confirmar/);
    }
  });

  test('la foto del Hero es la real, sin aviso demo (T3.27)', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.locator('section[aria-labelledby="hero-title"]');
    await expect(hero.locator('.demo-note')).toHaveCount(0);
    await expect(hero.locator('figure img')).toHaveAttribute(
      'alt',
      /^César Augusto/,
    );
  });

  test('las respuestas demo no se publican en los datos estructurados', async ({
    page,
  }) => {
    await page.goto('/');
    const data = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    );
    const faq = data['@graph'].find(
      (n: { '@type': string }) => n['@type'] === 'FAQPage',
    );
    const questions = faq.mainEntity.map((q: { name: string }) => q.name);
    expect(questions).not.toContain('¿Dónde son las clases presenciales?');
    expect(questions).toContain('¿Cuánto cuesta y cómo pago?');
    const services = data['@graph'].filter(
      (n: { '@type': string }) => n['@type'] === 'Service',
    );
    expect(services.map((s: { name: string }) => s.name).join()).not.toContain(
      'Talleres',
    );
  });

  test('las notas demo van plegadas y se abren al tocarlas (T3.30)', async ({
    page,
  }) => {
    await page.goto('/');
    const note = page.locator('#resultados .demo-note');
    await expect(note).not.toHaveAttribute('open');
    await expect(note.locator('p')).toBeHidden();
    await note.locator('summary').click();
    await expect(note.locator('p')).toBeVisible();
    await expect(note.locator('p')).toContainText('Falta');
  });

  test('Resultados, reseñas y FAQ mejorados sin inventar datos (T3.30)', async ({
    page,
  }) => {
    await page.goto('/');
    // El logro se lee antes que el comparador.
    const result = page.locator('#resultados li').first();
    const order = await result.evaluate((li) => {
      const achievement = li.querySelector('p.text-h3');
      const slider = li.querySelector('[data-compare]');
      return achievement && slider
        ? achievement.compareDocumentPosition(slider) &
            Node.DOCUMENT_POSITION_FOLLOWING
        : 0;
    });
    expect(order).toBeTruthy();
    // Cada reseña resalta una frase que está tal cual en la cita.
    for (const quote of await page.locator('#testimonios blockquote').all()) {
      const strong = quote.locator('strong');
      await expect(strong).toHaveCount(1);
      expect(await quote.textContent()).toContain(await strong.textContent());
    }
    // La respuesta de equipo era de las clases presenciales.
    await expect(page.locator('#faq')).not.toContainText('¿Necesito equipo?');
  });

  test('el aviso de privacidad marca que es un borrador', async ({ page }) => {
    await page.goto('/privacidad/');
    await expect(page.locator('.demo-note')).toContainText('responsable');
    await expect(page.locator('main')).not.toContainText('[[PENDIENTE]]');
  });
});
