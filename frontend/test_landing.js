import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText));

  // 1. Capture Desktop View
  await page.setViewport({ width: 1400, height: 2600 });
  console.log('Navigating to landing page (Desktop)...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
  
  console.log('Waiting 8 seconds for Three.js and animation to stabilize...');
  await new Promise(r => setTimeout(r, 8000));
  
  console.log('Taking Desktop screenshot...');
  await page.screenshot({ path: 'test_landing_screenshot_desktop.png', fullPage: false });
  console.log('Saved to test_landing_screenshot_desktop.png');
 
  // 2. Capture Mobile View
  await page.setViewport({ width: 375, height: 3500, isMobile: true, hasTouch: true });
  console.log('Navigating to landing page (Mobile)...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle2' });
  
  console.log('Waiting 5 seconds for Mobile layout stabilization...');
  await new Promise(r => setTimeout(r, 5000));
 
  console.log('Taking Mobile screenshot...');
  await page.screenshot({ path: 'test_landing_screenshot_mobile.png', fullPage: false });
  console.log('Saved to test_landing_screenshot_mobile.png');
  
  await browser.close();
})();
