from ses import *; m=yukle('bfloat16'); O=sys.argv[2]
T={
'toyun':("A tired Turkish gatekeeper in his seventies, soft hoarse low male voice, ashamed, honest, slow, speaks quietly at night","Kapının önünde yetmiş kış durdum. Gelen geçti, giden dönmedi. Ben hep aynı yerde bekledim."),
'kerey':("A gentle young Turkish man in his early twenties, light clear tenor voice, lonely, thoughtful, calm, as if remembering his own name","Adımı uzun zaman kimse söylemedi. Şimdi sen söyleyince yabancı geldi. Bir daha söyle, alışayım."),
'kazan':("A big broad-chested Turkish man in his late forties, very deep low bass male voice, hearty, proud, relaxed, slow confident speech","Meydan açık, davul hazır! Kılıcına güvenen gelsin, güvenmeyen seyretsin. Ben ikisini de severim!"),
'basat':("A Turkish man in his thirties, deep low baritone male voice, calm rough hunter, dry humour, friendly, steady pace","Dağda büyüdüm ben, aslan sütü içtim. Bana kapalı oda gösterme, bana iz göster, gideyim."),
'ayse':("A kind Turkish village woman in her fifties, warm motherly alto female voice, practical, caring, slightly worried","Gel otur evladım, çorban soğumasın. Yaran derin değil ama ihmale gelmez. Şu otu sıcakken bas."),
}
for t in (int(x) for x in sys.argv[1].split(',')):
    for k,(d,x) in T.items():
        p=f"{O}/ref/{k}-{t}.wav"
        if not os.path.exists(p): soyle(m,f"({d}){x}",p,tohum=t*7+1)
K=json.load(open(O+'/ref/kaynak.json')); K.update({k:v[1] for k,v in T.items()}); json.dump(K,open(O+'/ref/kaynak.json','w'),ensure_ascii=False)
