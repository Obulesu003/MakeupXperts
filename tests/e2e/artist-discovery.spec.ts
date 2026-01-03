import { test, expect } from '@playwright/test';

test.describe('Artist Discovery', () => {
    
  test('should list artists and allow filtering', async ({ page }) => {
    await page.goto('/artists');
    
    // Wait for artists to load
    await expect(page.locator('.artist-card').first().or(page.getByText('No artists found'))).toBeVisible({ timeout: 10000 });
    
    // Filter interaction (Simulated)
    // Assuming we have a select dropdown for City
    const citySelect = page.locator('select').first(); 
    if (await citySelect.isVisible()) {
        await citySelect.selectOption({ index: 1 }); // Select first city available
        // Verify URL updates or list refreshes
        await expect(page).toHaveURL(/.*location=.*/);
    }
  });

  test('should navigate to artist profile', async ({ page }) => {
    await page.goto('/artists');
    
    // Click first artist
    const firstCard = page.locator('a[href^="/artists/"]').first();
    
    if (await firstCard.count() > 0) {
        const artistName = await firstCard.innerText();
        await firstCard.click();
        
        // Check Profile Page
        await expect(page).toHaveURL(/\/artists\/.+/);
        // Expect some profile element
        await expect(page.getByRole('button', { name: 'Book Now' })).toBeVisible();
    } else {
        console.log('No artists found to test profile navigation');
    }
  });

});
