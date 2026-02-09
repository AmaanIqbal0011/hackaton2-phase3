/**
 * Integration test for the complete user flow:
 * login → chat widget appears → create task via chat
 */

import { test, expect, Page } from '@playwright/test';

let page: Page;

test.describe('Complete User Flow Test', () => {
  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('login -> chat widget appears -> create task via chat', async () => {
    // Step 1: Navigate to the application
    await page.goto('http://localhost:3000');
    
    // Step 2: Verify we're on the login page initially
    await expect(page.locator('h1')).toContainText('Sign In');
    
    // Step 3: Log in with test credentials
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Step 4: Wait for redirect to dashboard after login
    await page.waitForURL('**/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
    
    // Step 5: Verify the chat widget appears (it should be in the bottom-right)
    const chatButton = page.locator('button[aria-label="Open chat"]');
    await expect(chatButton).toBeVisible();
    
    // Step 6: Click the chat widget to open it
    await chatButton.click();
    
    // Step 7: Verify the chat panel is now visible
    await expect(page.locator('.bg-blue-600')).toBeVisible(); // Chat header
    await expect(page.locator('input[placeholder="Type your message..."]')).toBeVisible();
    
    // Step 8: Type a natural language command to create a task
    await page.fill('input[placeholder="Type your message..."]', 'Add buy groceries to my list');
    
    // Step 9: Submit the message
    await page.click('button:text("Send")');
    
    // Step 10: Verify the user message appears in the chat
    await expect(page.locator('.bg-blue-500')).toContainText('Add buy groceries to my list');
    
    // Step 11: Wait for and verify the AI response
    await page.waitForTimeout(3000); // Wait for AI response
    const aiResponses = page.locator('.bg-gray-200');
    await expect(aiResponses.last()).toContainText(/(added|created|task)/i);
    
    // Step 12: Close the chat widget
    await page.click('svg'); // The close button in the header
    
    // Step 13: Verify the chat widget is minimized again
    await expect(chatButton).toBeVisible();
    
    // Step 14: Navigate to the tasks page to verify the task was created
    await page.click('nav a:text("Todos")');
    await expect(page.locator('text="buy groceries"')).toBeVisible();
    
    console.log('✓ Complete user flow test passed!');
  });
});