import { expect, test } from '@playwright/test';

test('marketing landing page loads, toggles theme, and links to workspace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Make Every Interview Count.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start an Interview' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore Features' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Start an Interview' }).first().click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { name: /Welcome back|Create your account/i })).toBeVisible();
});
