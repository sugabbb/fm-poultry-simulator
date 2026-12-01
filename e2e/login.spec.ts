import { expect, test } from '@playwright/test';

test('shows the provisioned-account login experience', async ({ page }) => {
  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ code: 'UNAUTHENTICATED', detail: 'Authentication is required.' }),
    }),
  );
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Sign in to your farm' })).toBeVisible();
  await expect(page.getByText('Accounts are provisioned by the farm administrator.')).toBeVisible();
});
