import { expect, test } from '@playwright/test';

test('marketing landing page loads, toggles theme, supports interactive preview & FAQ, and links to workspace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Make Every Interview Count.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start an Interview' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore Features' })).toBeVisible();

  // Interactive hero preview: select transcript line and switch preview mode
  await page.getByRole('button', { name: /04:28/ }).click();
  await expect(page.getByText('Linked evidence @ 04:28')).toBeVisible();
  await page.getByRole('tab', { name: 'Report summary' }).click();
  await expect(page.getByText('Recommendation: Hire')).toBeVisible();
  await page.getByRole('tab', { name: 'Live workspace' }).click();

  // FAQ accordion expands cleanly
  const faqTrigger = page.getByText('Does HireLens join the video call as a meeting bot?');
  await faqTrigger.scrollIntoViewIfNeeded();
  await faqTrigger.click();
  await expect(page.getByText(/runs directly inside your browser tab/)).toBeVisible();

  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Start an Interview' }).first().click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { name: /Welcome back|Create your account/i })).toBeVisible({ timeout: 15000 });
});
