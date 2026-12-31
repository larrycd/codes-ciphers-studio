const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  await p.goto('http://localhost:8771/'); await p.waitForTimeout(1500);
  for (const id of process.argv.slice(2)) {
    await p.evaluate(id => CC.open(id), id); await p.waitForTimeout(300);
    if (id === 'totp') { await p.fill('#inp', 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'); await p.dispatchEvent('#inp', 'input'); }
    await p.click('#enc'); await p.waitForTimeout(id === 'bombe' ? 3000 : 900);
    if (id === 'ecdh') { for (let i = 0; i < 6; i++) await p.click('#objhost [data-d="1"]'); }
    if (id === 'microdot') { await p.click('#objhost [data-m="1"]'); await p.waitForTimeout(1000); }
    const host = await p.$('#objhost'); const vis = await host.isVisible();
    await (vis ? host : await p.$('main') || await p.$('body')).screenshot({ path: 'shots/' + id + '.png' });
    if (id === 'bombe') await (await p.$('#out')).screenshot({ path: 'shots/bombe-out.png' });
    if (id === 'colossus') await (await p.$('#out')).screenshot({ path: 'shots/colossus-out.png' });
  }
  await b.close();
})();
