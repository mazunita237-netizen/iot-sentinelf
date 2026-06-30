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

  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
  
  console.log('Logging in...');
  await page.waitForSelector('input[type="email"]');
  await page.type('input[type="email"]', 'admin@iot-sentinel.com');
  await page.type('input[type="password"]', 'Admin123!');
  await page.click('button[type="submit"]');
  
  console.log('Waiting for crash...');
  await new Promise(r => setTimeout(r, 20000));
  await page.screenshot({ path: 'test_dashboard.png' });
  await browser.close();
})();
