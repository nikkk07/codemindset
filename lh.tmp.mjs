import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ['--headless=new', '--no-sandbox'] });
for (let i=0;i<2;i++) {
  const r = await lighthouse(process.argv[2], { port: chrome.port, onlyCategories: ['performance'] });
  const a = r.lhr.audits; console.log(Math.round(r.lhr.categories.performance.score*100), 'TBT', a['total-blocking-time'].displayValue, 'LCP', a['largest-contentful-paint'].displayValue);
  if (i===1) console.log(a['bootup-time'].details.items.slice(0,5).map(x=>x.url.slice(-50)+' '+Math.round(x.scripting)).join('\n'));
}
await chrome.kill();
