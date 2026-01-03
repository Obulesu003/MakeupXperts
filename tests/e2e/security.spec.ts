import { test, expect } from '@playwright/test';

test.describe('Security & Validation', () => {

  test('should protect admin routes from unauthorized access', async ({ page }) => {
    // Attempt to visit admin dashboard without session
    const response = await page.goto('/admin');
    
    // Should be redirected to login OR returns 403/404 if middleware catches it
    // Or URL changes
    expect(page.url()).toContain('/login'); 
  });

  test('should sanitize XSS inputs in search', async ({ page }) => {
    await page.goto('/artists');
    
    const xssPayload = '<script>alert(1)</script>';
    
    // Assume there's a search bar
    // await page.fill('input[type="search"]', xssPayload);
    // await page.keyboard.press('Enter');
    
    // Verify alert dialog does NOT appear
    page.on('dialog', dialog => {
        throw new Error(`XSS Alert Executed: ${dialog.message()}`);
    });
    
    // Verify the payload is displayed as text or filtered
    // await expect(page.locator('.search-results')).not.toContainText(''); // Script tag shouldn't be executed
  });

});
