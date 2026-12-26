const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:8765/index.html#test');await p.waitForFunction(()=>!document.querySelector('#mPlay').disabled,null,{timeout:30000});
const s=await p.evaluate(()=>__km.ex());fs.writeFileSync('/tmp/claude-0/s/875186156225/scratchpad/one/mj_raw.json',s);console.log(s.length);await b.close()})();
