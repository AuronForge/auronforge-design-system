import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('consumidor React monta a página de preparação sem erros @integration', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('AuronForge — consumidor de teste');
  await expect(page.getByText('Workspace preparado. Componentes e adapter ainda não implementados.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('HTML da página de preparação passa a verificação axe aplicável @a11y', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);
});
