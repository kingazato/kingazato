# Senaryodaki her sahneyi İngilizce seslendirir, kelime zamanlarını kaydeder.
import asyncio,json,re,sys,ssl,pathlib,edge_tts
import edge_tts.communicate as _ec
_ec.SSL_CTX=ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
VOICE=sys.argv[3] if len(sys.argv)>3 else 'en-GB-RyanNeural'
scenes=re.findall(r'^\d+\. (.+)\n(.+)$',src.read_text(),re.M)
async def speak(text):
    c=edge_tts.Communicate(text,VOICE,rate='-4%',pitch='+2Hz',boundary='WordBoundary')
    words=[];audio=b''
    async for ch in c.stream():
        if ch['type']=='audio':audio+=ch['data']
        elif ch['type']=='WordBoundary':words.append({'w':ch['text'],'t':ch['offset']/1e7,'d':ch['duration']/1e7})
    return audio,words
def dur(p):
    import subprocess
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)]))
async def one(i,text):
    import subprocess
    res={'title':scenes[i][0],'text':text.replace('[[CHANGE]]',''),'audio':f'{i:02d}.mp3'}
    if '[[CHANGE]]' in text:
        a,b=[t.strip() for t in text.split('[[CHANGE]]')]
        au1,w1=await speak(a);au2,w2=await speak(b)
        (out/'p1.mp3').write_bytes(au1);(out/'p2.mp3').write_bytes(au2)
        d1=dur(out/'p1.mp3');gap=1.2
        subprocess.run(['ffmpeg','-y','-v','error','-i',str(out/'p1.mp3'),'-f','lavfi','-t',str(gap),'-i','anullsrc=r=24000:cl=mono','-i',str(out/'p2.mp3'),
            '-filter_complex','[0:a][1:a][2:a]concat=n=3:v=0:a=1','-b:a','96k',str(out/f'{i:02d}.mp3')],check=True)
        for w in w2: w['t']+=d1+gap
        res.update(words=w1+w2,change=d1+0.25)
    else:
        au,w=await speak(text);(out/f'{i:02d}.mp3').write_bytes(au);res['words']=w
    return res
async def main():
    res=[await one(i,t) for i,(h,t) in enumerate(scenes)]
    (out/'tts.json').write_text(json.dumps(res,indent=1))
    print(len(res),'scenes',sum(len(r['words']) for r in res),'words')
asyncio.run(main())
