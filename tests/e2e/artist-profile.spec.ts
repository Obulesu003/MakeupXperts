import { test, expect } from '@playwright/test';

test.describe('Artist Profile Management', () => {

  // Mock login state for an artist (Simulated)
  // In a real scenario, we might seed the DB or use a global setup to authenticate
  // For this checking script, we assume specific Artist credentials or handling
  
  test.skip('should allow artist to update price', async ({ page }) => {
    // 1. Login (This part requires seeding a user or using valid auth)
    await page.goto('/login');
    await page.fill('input[type="email"]', 'artist@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Sign In")');
    
    // 2. Navigate to Dashboard -> Settings
    await page.click('text=Settings');
    
    // 3. Update Price
    const bridalInput = page.locator('input[name="bridalPackage"]');
    await bridalInput.fill('20000');
    
    // 4. Update Bio
    await page.fill('textarea[name="bio"]', 'Updated Bio via Playwright');
    
    // 5. Save
    await page.click('button:has-text("Save Changes")');
    
    // 6. Verify Toast Success
    await expect(page.locator('.toast-success')).toBeVisible();
    
    // 7. Verify persistence (mock check)
    await page.reload();
    await expect(bridalInput).toHaveValue('20000');
  });

  test.skip('should validate negative prices', async ({ page }) => {
    // Navigation to settings...
    await page.goto('/dashboard?tab=settings');
    
    // Logic: Enter negative number
    const bridalInput = page.locator('input[name="bridalPackage"]');
    await bridalInput.fill('-500');
    
    await page.click('button:has-text("Save Changes")');
    
    // Expect error message or browser validation
    // Assuming browser validation or UI error
    // check validity
    const isValid = await bridalInput.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isValid).toBeFalsy(); 
  });
});
