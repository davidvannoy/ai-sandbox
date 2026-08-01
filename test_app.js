import puppeteer from 'puppeteer';
import { createServer } from 'vite';

async function run() {
  const server = await createServer({
    root: '/Users/bo/ai-sandbox/cyber-bulk-tracker',
    server: { port: 3000 }
  });
  await server.listen();
  
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  
  // Intercept network requests to mock the Gemini API
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (request.url().includes('generativelanguage.googleapis.com')) {
      console.log('Intercepted Gemini API Request:', request.postData());
      request.respond({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  name: "Mocked AI Steak & Eggs",
                  calories: 850,
                  protein: 70,
                  carbs: 10,
                  fat: 55,
                  sugar: 2,
                  naturalSugar: 1
                })
              }]
            }
          }]
        })
      });
    } else if (request.url().includes('/.netlify/functions/decode')) {
       request.respond({ status: 500, body: '{"error": "Simulated Netlify Error"}' });
    } else {
      request.continue();
    }
  });

  await page.goto('http://localhost:3000');
  
  // Click on Settings tab (the 4th button in bottom nav)
  console.log("Navigating to settings...");
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button'));
    const profileTab = tabs.find(b => b.textContent && b.textContent.includes('Profile'));
    if (profileTab) profileTab.click();
  });
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Enter a mock API key
  console.log("Entering mock API key...");
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input[type="password"]');
    for (const input of inputs) {
       input.value = "mock_api_key_12345";
       input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const saveBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Save'));
    if (saveBtn) saveBtn.click();
  });
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Go back to Tracker tab
  console.log("Going back to Tracker...");
  await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button'));
    const trackerTab = tabs.find(b => b.textContent && b.textContent.includes('Tracker'));
    if (trackerTab) trackerTab.click();
  });
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Fill the text input
  console.log("Filling text input...");
  await page.evaluate(() => {
    const textInput = document.querySelector('input[placeholder="Describe your meal..."]');
    if (textInput) {
       textInput.value = "Steak and eggs";
       textInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  
  // Click Decode
  console.log("Clicking Decode button...");
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const decodeBtn = buttons.find(b => b.textContent && b.textContent.includes('Decode'));
    if (decodeBtn) decodeBtn.click();
  });
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Check if Modal is open with mocked data
  const result = await page.evaluate(() => {
     const modalTitle = document.querySelector('h2');
     if (!modalTitle) return "No Modal Found";
     return modalTitle.textContent;
  });
  
  console.log("Modal Title:", result);
  
  await browser.close();
  await server.close();
}

run().catch(console.error);
