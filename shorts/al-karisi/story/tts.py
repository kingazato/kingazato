import asyncio, json, re, sys, edge_tts
txt = re.sub(r'\[\w+\]\s*', '', open('script.txt').read())
async def main():
    c = edge_tts.Communicate(txt, sys.argv[1], rate=sys.argv[2], pitch=sys.argv[3], boundary='WordBoundary')
    words = []
    with open('voice_raw.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                s = ch['offset'] / 1e7; words.append({'w': ch['text'], 's': s, 'e': s + ch['duration'] / 1e7})
    json.dump(words, open('words.json', 'w'), ensure_ascii=False)
    print(len(words), words[-1])
asyncio.run(main())
