# Senaryodaki her sahneyi İngilizce seslendirir, kelime zamanlarını kaydeder.
import asyncio,json,re,sys,ssl,pathlib,edge_tts
import edge_tts.communicate as _ec
_ec.SSL_CTX=ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
VOICE=sys.argv[3] if len(sys.argv)>3 else 'en-GB-RyanNeural'
scenes=re.findall(r'^\d+\. (.+)\n(.+)$',src.read_text(),re.M)
async def one(i,text):
    c=edge_tts.Communicate(text,VOICE,rate='-4%',pitch='+2Hz',boundary='WordBoundary')
    words=[];audio=b''
    async for ch in c.stream():
        if ch['type']=='audio':audio+=ch['data']
        elif ch['type']=='WordBoundary':words.append({'w':ch['text'],'t':ch['offset']/1e7,'d':ch['duration']/1e7})
    (out/f'{i:02d}.mp3').write_bytes(audio)
    return {'title':scenes[i][0],'text':text,'audio':f'{i:02d}.mp3','words':words}
async def main():
    res=[await one(i,t) for i,(h,t) in enumerate(scenes)]
    (out/'tts.json').write_text(json.dumps(res,indent=1))
    print(len(res),'scenes',sum(len(r['words']) for r in res),'words')
asyncio.run(main())
