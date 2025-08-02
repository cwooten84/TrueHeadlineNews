import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu'
    ]
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  console.log('Navigating to landing page...');
  await page.goto('http://localhost:5000/', { waitUntil: 'networkidle2' });
  await page.screenshot({ path: '/tmp/landing_page.png' });
  console.log('Landing page screenshot saved to /tmp/landing_page.png');
  
  // Try to navigate to dashboard
  console.log('Navigating to dashboard...');
  try {
    await page.goto('http://localhost:5000/dashboard', { waitUntil: 'networkidle2' });
    await page.screenshot({ path: '/tmp/dashboard_before.png' });
    console.log('Dashboard screenshot saved to /tmp/dashboard_before.png');
  } catch (error) {
    console.log('Could not access dashboard:', error.message);
  }
  
  await browser.close();
})();