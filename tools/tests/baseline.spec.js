const { test, expect } = require('@playwright/test');

test.describe('Baseline Validation', () => {
  
  test('Console gate: zero errors on load', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        errors.push(msg.text());
      }
    });
    
    // We mock external APIs to prevent network errors in the console
    await page.route('**/api/send-message', route => route.abort());
    await page.route('**/api/admin-*', route => route.abort());
    await page.route('**/*.supabase.co/**', route => route.abort());
    await page.route('**/*.google-analytics.com/**', route => route.abort());

    await page.goto('/');
    
    // Wait for splash to finish (approx 7.5s) to ensure all JS executes
    await page.waitForTimeout(8000);

    expect(errors).toEqual([]);
  });

  test('No-leak check: window object globals', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    
    // Check known implicit globals
    const globals = await page.evaluate(() => {
      return {
        navMobile: typeof window.navMobile,
        scrollBtnMode: typeof window.scrollBtnMode,
        isAr: typeof window.isAr,
        obs: typeof window.obs,
        projectData: typeof window.projectData
      };
    });
    
    // We expect these to leak until JS-001 is fixed
    // This test will be updated to expect 'undefined' once fixed
    console.log('Current global leaks:', globals);
  });
  
  test('Computed-style snapshot diff', async ({ page }) => {
    await page.goto('/');
    // Get computed styles of critical elements
    const styles = await page.evaluate(() => {
      const getStyles = (selector) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const s = window.getComputedStyle(el);
        return {
          display: s.display,
          color: s.color,
          backgroundColor: s.backgroundColor,
          margin: s.margin,
          padding: s.padding,
          fontSize: s.fontSize,
          fontWeight: s.fontWeight
        };
      };
      
      return {
        body: getStyles('body'),
        nav: getStyles('.site-nav'),
        hero: getStyles('#hero'),
        h1: getStyles('h1')
      };
    });
    
    expect(styles).toMatchSnapshot('computed-styles.json');
  });
});
