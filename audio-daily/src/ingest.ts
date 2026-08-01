import * as cheerio from 'cheerio';
import fetch from 'node-fetch';

export async function fetchCustomContent(urls: string[]): Promise<string> {
  if (!urls || urls.length === 0) return '';
  
  console.log('Fetching custom URLs: ', urls);
  let content = '';

  for (const url of urls) {
    if (!url.trim()) continue;
    try {
      const response = await fetch(url);
      const html = await response.text();
      const $ = cheerio.load(html);
      
      // Remove scripts, styles, navs, headers, footers to get clean text
      $('script, style, nav, header, footer, aside, iframe, noscript').remove();
      
      // Extract text from body
      let text = $('body').text();
      
      // Clean up whitespace
      text = text.replace(/\s+/g, ' ').trim();
      
      // Limit to ~3000 chars per URL to avoid blowing up the LLM context
      if (text.length > 3000) {
        text = text.substring(0, 3000) + '...';
      }

      content += `\n\n--- Source: ${url} ---\n${text}\n`;
      console.log('Successfully fetched and extracted text from: ' + url);
    } catch (error) {
      console.error('Failed to fetch custom url ' + url, error);
      content += `\n\n--- Source: ${url} ---\n(Failed to retrieve content. The user requested this URL but the server could not scrape it.)\n`;
    }
  }

  return content;
}
