import { expect, test } from '@playwright/test';

test('guias de uso carregam no site estático, sem erros de execução', async ({ page, request }) => {
  const response = await request.get('/index.json');
  expect(response.ok()).toBe(true);
  const index = await response.json() as { entries: Record<string, { id: string; title: string; type: string }> };
  const guides = Object.values(index.entries).filter((entry) => entry.type === 'docs' && entry.title.startsWith('Guias/'));
  expect(guides).toHaveLength(6);

  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const guide of guides) {
    await page.goto(`/iframe.html?id=${encodeURIComponent(guide.id)}&viewMode=docs`);
    await expect(page.locator('.sbdocs-content h1')).toHaveCount(1);
    await expect(page.locator('.sbdocs-content')).not.toContainText('No Preview');
  }
  expect(errors).toEqual([]);
});

test('instalação diferencia o guia público dos pacotes ainda não distribuídos', async ({ page, request }) => {
  const response = await request.get('/index.json');
  expect(response.ok()).toBe(true);
  const index = await response.json() as { entries: Record<string, { id: string; title: string; type: string }> };
  const guide = Object.values(index.entries).find((entry) => entry.type === 'docs' && entry.title === 'Guias/Instalação e acesso');
  if (!guide) throw new Error('Guia de instalação ausente do índice publicado');
  await page.goto(`/iframe.html?id=${encodeURIComponent(guide.id)}&viewMode=docs`);
  await expect(page.getByRole('heading', { name: 'Instalação e acesso', exact: true })).toBeVisible();
  await expect(page.locator('.sbdocs-content')).toContainText('Ainda não existe uma versão distribuída');
  await expect(page.locator('.sbdocs-content')).toContainText('VERSAO_CONFIRMADA');
  await expect(page.locator('.sbdocs-content')).toContainText('read:packages');
});
