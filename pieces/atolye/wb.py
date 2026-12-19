import asyncio, sys, json, edge_tts, os
async def main(text, out):
    c = edge_tts.Communicate(text, os.environ.get('VOICE','tr-TR-AhmetNeural'), rate=os.environ.get('RATE','+10%'), pitch=os.environ.get('PITCH','-6Hz'), boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY'))
    words=[]
    with open(out+'.mp3','wb') as f:
        async for ch in c.stream():
            if ch['type']=='audio': f.write(ch['data'])
            elif ch['type']=='WordBoundary': words.append([ch['offset']/1e7, (ch['offset']+ch['duration'])/1e7, ch['text']])
    json.dump(words, open(out+'.json','w'), ensure_ascii=False)
t = open(sys.argv[1], encoding='utf-8').read().strip() if sys.argv[1].endswith('.txt') else sys.argv[1]
asyncio.run(main(t, sys.argv[2]))
