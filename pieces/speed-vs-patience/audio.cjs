// renders only the score -> renders/audio.wav
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+__dirname+'/index.html?export=1');fs.writeFileSync(__dirname+'/renders/audio.wav',Buffer.from(await p.evaluate(()=>renderAudioWav()),'base64'));await b.close()})()
