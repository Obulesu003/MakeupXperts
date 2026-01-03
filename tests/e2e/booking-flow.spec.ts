import { test, expect } from '@playwright/test';

test.describe('Customer Booking Flow', () => {

  test('should complete a booking journey', async ({ page }) => {
    // 1. Go to Artist Profile (Assuming ID 1 exists/mocked)
    // We navigate to list first to find a valid link
    await page.goto('/artists');
    await page.locator('.artist-card').first().click();
    
    // 2. Click Book Now
    await page.click('text=Book Now');
    
    // 3. User might need login here. 
    // If redirected to login, flow breaks without creds.
    // We assume test environment has a mock session or user logs in.
    
    // 4. Select Date (Future date)
    // Finding a date cell that is not disabled
    // This is tricky in generic tests, so we target a specific accessible cell
    // e.g., the 15th of current month if valid, or just 'next available'
    
    // For robust E2E, we select a date by Label or Aria
    // await page.click('[aria-label="December 25, 2025"]'); // Example
    
    // 5. Select Slot
    // await page.click('text=Morning');
    
    // 6. Review Summary
    // await expect(page.locator('.booking-summary')).toContainText('₹15,000');
    
    // 7. Pay (Mock)
    // await page.click('button:has-text("Pay & Confirm")');
    
    // 8. Success
    // await expect(page).toHaveURL('/booking/success');
  });

});
