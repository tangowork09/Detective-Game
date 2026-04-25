import { test, expect } from '@playwright/test';

test('boots into main menu and starts a new case', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /THE/ })).toBeVisible();
  await page.getByRole('button', { name: 'NEW CASE' }).click();
  // Dialogue should appear with Clara's letter
  await expect(page.getByText(/handwriting is unmistakable/i)).toBeVisible({ timeout: 10_000 });
});

test('opens the notebook with the Notebook button', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'NEW CASE' }).click();
  // Advance dialogue
  for (let i = 0; i < 6; i++) {
    const btn = page.getByRole('button', { name: /CONTINUE/ });
    if (await btn.isVisible().catch(() => false)) await btn.click();
    else break;
  }
  await page.getByRole('button', { name: 'NOTEBOOK' }).click();
  await expect(page.getByRole('dialog', { name: 'Notebook' })).toBeVisible();
});
