import re,sys,urllib.parse,subprocess,json
q,sp=sys.argv[1],sys.argv[2] if len(sys.argv)>2 else ''
u='https://www.youtube.com/results?search_query='+urllib.parse.quote(q)+('&sp='+sp if sp else '')
s=subprocess.run(['curl','-s','-m','25','-H','Accept-Language: en',u],capture_output=True,text=True,errors='ignore').stdout
d=json.loads(re.search(r'var ytInitialData = (\{.*?\});</script>',s,re.S).group(1));out={}
def w(o):
    if isinstance(o,dict):
        if 'shortsLockupViewModel' in o:
            x=o['shortsLockupViewModel'];i=re.search(r'"videoId": "([\w-]{11})"',json.dumps(x));out[i.group(1) if i else '?']=x.get('accessibilityText','')
        if 'videoRenderer' in o:
            x=o['videoRenderer'];out[x['videoId']]=x['title']['runs'][0]['text']+' | '+x.get('viewCountText',{}).get('simpleText','?')+' | '+x.get('ownerText',{}).get('runs',[{}])[0].get('text','')+' | '+x.get('lengthText',{}).get('simpleText','')
        for v in o.values(): w(v)
    elif isinstance(o,list):
        for v in o: w(v)
w(d);print('==',q,sp)
for k,v in out.items(): print(k,v)
