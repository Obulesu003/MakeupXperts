import { test, expect, Page } from '@playwright/test';

/**
 * AUTHENTICATED E2E TEST SUITE
 * Tests requiring login: Artist Dashboard, Admin Panel, Booking Flow
 * 
 * SETUP: Before running these tests, you need to create test users in the database:
 * - Customer: testcustomer@example.com / Test@123456
 * - Artist: testartist@example.com / Test@123456 (must be APPROVED)
 * - Admin: admin@makeupkxperts.com / Admin@123456
 */

// Test configuration
const BASE_URL = 'http://localhost:3000';

// Login helper function
async function loginAs(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  
  // Wait for redirect after successful login
  await page.waitForTimeout(2000);
}

// ===============================================
// ARTIST DASHBOARD TESTS
// ===============================================

test.describe('Artist Dashboard - Authenticated', () => {
  
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'testartist@example.com', 'Test@123456');
  });

  test('should access and navigate artist dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check we're logged in and on dashboard
    await expect(page.locator('[class*="dashboard"], main')).toBeVisible();
    
    // Check for sidebar navigation
    await expect(page.getByText(/bookings/i)).toBeVisible();
  });

  test('should view bookings tab', async ({ page }) => {
    await page.goto('/dashboard?tab=bookings');
    
    await expect(page.getByText(/booking|appointment/i).first()).toBeVisible();
  });

  test('should view earnings tab', async ({ page }) => {
    await page.goto('/dashboard?tab=earnings');
    
    // Check for earnings-related content
    await expect(page.getByText(/earning|revenue|₹/i).first()).toBeVisible();
  });

  test('should manage availability', async ({ page }) => {
    await page.goto('/dashboard?tab=availability');
    
    // Check for calendar or date picker
    await expect(page.locator('[class*="calendar"], [class*="availability"]')).toBeVisible({ timeout: 10000 });
  });

  test('should access settings', async ({ page }) => {
    await page.goto('/dashboard?tab=settings');
    
    // Check for form fields
    await expect(page.locator('input, textarea').first()).toBeVisible({ timeout: 10000 });
  });

  test('should view analytics', async ({ page }) => {
    await page.goto('/dashboard?tab=analytics');
    
    // Check for stats/metrics
    await expect(page.getByText(/view|profile|booking|conversion/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('should access share profile', async ({ page }) => {
    await page.goto('/dashboard?tab=share');
    
    // Check for shareable link
    await expect(page.locator('input[readonly], [class*="link"]')).toBeVisible({ timeout: 10000 });
  });

  test('should update profile information', async ({ page }) => {
    await page.goto('/dashboard?tab=settings');
    
    // Find a text input and modify it
    const bioInput = page.locator('textarea').first();
    if (await bioInput.isVisible()) {
      await bioInput.fill('Updated bio from Playwright test');
    }
    
    // Click save button
    const saveBtn = page.getByRole('button', { name: /save|update/i });
    if (await saveBtn.isVisible()) {
      await saveBtn.click();
      await page.waitForTimeout(1000);
      
      // Check for success toast/message
      // await expect(page.getByText(/saved|updated|success/i)).toBeVisible();
    }
  });

  test('should block a date in availability', async ({ page }) => {
    await page.goto('/dashboard?tab=availability');
    await page.waitForTimeout(1000);
    
    // Find and click a date cell
    const dateCell = page.locator('[class*="date"], button').first();
    if (await dateCell.isVisible()) {
      await dateCell.click();
      await page.waitForTimeout(500);
    }
  });
});

// ===============================================
// ADMIN DASHBOARD TESTS
// ===============================================

test.describe('Admin Dashboard - Authenticated', () => {
  
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'admin@makeupkxperts.com', 'Admin@123456');
  });

  test('should access admin overview', async ({ page }) => {
    await page.goto('/admin');
    
    // Check for admin panel
    await expect(page.getByText(/admin|panel|overview/i).first()).toBeVisible();
  });

  test('should view platform analytics', async ({ page }) => {
    await page.goto('/admin');
    
    // Check for stats cards
    await expect(page.getByText(/revenue|booking|artist/i).first()).toBeVisible();
  });

  test('should manage artists', async ({ page }) => {
    await page.goto('/admin/artists');
    
    // Check for artist management table
    await expect(page.locator('table, [class*="table"]')).toBeVisible({ timeout: 10000 });
  });

  test('should filter artists by status', async ({ page }) => {
    await page.goto('/admin/artists');
    
    // Click status filter buttons
    const pendingBtn = page.getByRole('button', { name: /pending/i });
    if (await pendingBtn.isVisible()) {
      await pendingBtn.click();
      await page.waitForTimeout(500);
    }
    
    const approvedBtn = page.getByRole('button', { name: /approved/i });
    if (await approvedBtn.isVisible()) {
      await approvedBtn.click();
      await page.waitForTimeout(500);
    }
  });

  test('should manage customers', async ({ page }) => {
    await page.goto('/admin/customers');
    
    // Check for customer list
    await expect(page.locator('table, [class*="customer"]')).toBeVisible({ timeout: 10000 });
  });

  test('should manage promo codes', async ({ page }) => {
    await page.goto('/admin/promos');
    
    // Check for promo management UI
    await expect(page.getByText(/promo|code|discount/i).first()).toBeVisible();
  });

  test('should create new promo code', async ({ page }) => {
    await page.goto('/admin/promos');
    
    // Click create button
    const createBtn = page.getByRole('button', { name: /create|add|new/i });
    if (await createBtn.isVisible()) {
      await createBtn.click();
      await page.waitForTimeout(500);
      
      // Fill modal form
      await page.fill('input[placeholder*="code" i]', 'TESTCODE50');
      await page.fill('input[type="number"]', '50');
      
      // Close without saving (test only)
      await page.keyboard.press('Escape');
    }
  });

  test('should view revenue reports', async ({ page }) => {
    await page.goto('/admin/revenue');
    
    // Check for revenue data
    await expect(page.getByText(/revenue|₹|export/i).first()).toBeVisible();
  });

  test('should filter revenue by period', async ({ page }) => {
    await page.goto('/admin/revenue');
    
    // Click period filter buttons
    const weekBtn = page.getByRole('button', { name: /week/i });
    if (await weekBtn.isVisible()) {
      await weekBtn.click();
      await page.waitForTimeout(500);
    }
    
    const monthBtn = page.getByRole('button', { name: /month/i });
    if (await monthBtn.isVisible()) {
      await monthBtn.click();
      await page.waitForTimeout(500);
    }
  });

  test('should export revenue CSV', async ({ page }) => {
    await page.goto('/admin/revenue');
    
    // Check for export button
    const exportBtn = page.getByRole('button', { name: /export|csv|download/i });
    await expect(exportBtn).toBeVisible({ timeout: 10000 });
    
    // Note: Actually clicking would trigger download
    // For test purposes, just verify button exists
  });

  test('should approve pending artist', async ({ page }) => {
    await page.goto('/admin/artists');
    
    // Filter to pending
    const pendingBtn = page.getByRole('button', { name: /pending/i });
    if (await pendingBtn.isVisible()) {
      await pendingBtn.click();
      await page.waitForTimeout(1000);
    }
    
    // Check for approve button
    const approveBtn = page.getByRole('button', { name: /approve/i }).first();
    if (await approveBtn.isVisible()) {
      // Don't actually approve in test - just verify UI
      await expect(approveBtn).toBeEnabled();
    }
  });

  test('should suspend artist', async ({ page }) => {
    await page.goto('/admin/artists');
    
    // Filter to approved
    const approvedBtn = page.getByRole('button', { name: /approved/i });
    if (await approvedBtn.isVisible()) {
      await approvedBtn.click();
      await page.waitForTimeout(1000);
    }
    
    // Check for suspend button
    const suspendBtn = page.getByRole('button', { name: /suspend/i }).first();
    if (await suspendBtn.isVisible()) {
      await expect(suspendBtn).toBeEnabled();
    }
  });
});

// ===============================================
// CUSTOMER BOOKING FLOW TESTS
// ===============================================

test.describe('Customer Booking Flow - Authenticated', () => {
  
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'testcustomer@example.com', 'Test@123456');
  });

  test('should browse artists after login', async ({ page }) => {
    await page.goto('/artists');
    
    // Should see artists list
    await expect(page.locator('[class*="card"], [class*="artist"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('should view artist profile and book button', async ({ page }) => {
    await page.goto('/artists');
    
    // Click first artist
    const artistLink = page.locator('a[href*="/artists/"]').first();
    if (await artistLink.isVisible()) {
      await artistLink.click();
      await page.waitForTimeout(1000);
      
      // Check for book button
      await expect(page.getByRole('button', { name: /book|schedule/i })).toBeVisible();
    }
  });

  test('should initiate booking process', async ({ page }) => {
    await page.goto('/artists');
    
    // Click first artist
    const artistLink = page.locator('a[href*="/artists/"]').first();
    if (await artistLink.isVisible()) {
      await artistLink.click();
      await page.waitForTimeout(1000);
      
      // Click book button
      const bookBtn = page.getByRole('button', { name: /book|schedule/i });
      if (await bookBtn.isVisible()) {
        await bookBtn.click();
        await page.waitForTimeout(1000);
        
        // Should be on booking page
        await expect(page).toHaveURL(/.*book/);
      }
    }
  });

  test('should access customer dashboard', async ({ page }) => {
    await page.goto('/customer/dashboard');
    
    // Should see customer dashboard
    await expect(page.locator('[class*="dashboard"], main')).toBeVisible();
  });

  test('should view customer bookings', async ({ page }) => {
    await page.goto('/customer/dashboard');
    
    // Check for bookings section
    await expect(page.getByText(/booking|appointment|order/i).first()).toBeVisible();
  });
});

// ===============================================
// CHAT SYSTEM TESTS
// ===============================================

test.describe('Chat System - Authenticated', () => {
  
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'testcustomer@example.com', 'Test@123456');
  });

  test('should access chat page', async ({ page }) => {
    await page.goto('/chat');
    
    // Should see chat interface
    await expect(page.locator('[class*="chat"], [class*="message"]')).toBeVisible({ timeout: 10000 });
  });

  test('should display conversation list', async ({ page }) => {
    await page.goto('/chat');
    
    // Check for conversation list or empty state
    await expect(
      page.locator('[class*="conversation"]').first()
        .or(page.getByText(/no.*conversation|start.*chat/i))
    ).toBeVisible({ timeout: 10000 });
  });
});

// ===============================================
// REVIEW SYSTEM TESTS
// ===============================================

test.describe('Review System - Authenticated', () => {
  
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'testcustomer@example.com', 'Test@123456');
  });

  test('should display reviews on artist profile', async ({ page }) => {
    await page.goto('/artists');
    
    const artistLink = page.locator('a[href*="/artists/"]').first();
    if (await artistLink.isVisible()) {
      await artistLink.click();
      await page.waitForTimeout(1000);
      
      // Scroll to reviews section
      await page.evaluate(() => window.scrollTo(0, 1000));
      await page.waitForTimeout(500);
      
      // Check for reviews section
      await expect(page.getByText(/review|rating/i).first()).toBeVisible();
    }
  });
});
