"""kaynak_yan.py <tohumlar> <iş>: hikâyede az konuşan kişilerin sesleri (V60.1). Sesler yazılı tariften kurulur, gerçek kişi yoktur."""
from ses import *; m=yukle('bfloat16'); O=sys.argv[2]
T={
'sahmeran':("A mysterious ageless Turkish queen, low smooth velvety contralto female voice, calm, dignified, slow, slightly dangerous","Yer altında zaman yavaş akar. Ben burada yüz yıl bekledim, sen bir gecede geldin. Otur, konuşalım."),
'temirhan':("A weary Turkish blacksmith prince in his forties, rough low baritone male voice, sad, honest, gruff, slow","Demir soğuyunca susar, ben de öyle. Örsün başında üç mevsim geçti. Kimse kapıyı çalmadı, sen çaldın."),
'karas':("An arrogant Turkish warlord in his fifties, cold deep bass male voice, proud, bitter, threatening, measured speech","Bu tepeler benim, bu ordu benim. Buraya kadar geldin, demek ki korkmuyorsun. Korkmayı öğreteceğim sana."),
'badis':("A quiet predatory Turkish hunter in his thirties, soft low male voice, almost whispering, patient, melancholic, cold","İzini sabahtan beri sürüyorum. Yorulmadın, hoşuma gitti. Kaçan avı severim, duran avı daha çok severim."),
'singay':("A theatrical Turkish nobleman in his forties, smooth ironic tenor-baritone male voice, playful, mocking, tired underneath","Aynaların hepsi beni gösteriyor ama hiçbiri beni tanımıyor. Gülünç değil mi? Buyur, bir tanesini de sen seç."),
'elci':("A nervous comic Turkish servant in his forties, high nasal male voice, quick, fussy, cowardly, talkative","Ben yalnız haber getiririm, haberi ben yapmam! Kızma bana. Efendim söyledi, ben de geldim, hepsi bu."),
'obali':("A simple Turkish shepherd in his fifties, warm rustic mid-range male voice, grateful, humble, a bit breathless","Koyunlar dağıldı, köpek de korktu. Bütün gece ağacın altında bekledim. Seni görünce yüreğim yerine geldi."),
'genc':("A frightened but brave Turkish boy of eighteen, light youthful male voice, sincere, slightly trembling, hopeful","Koşa koşa geldim, nefesim kesildi. Çadırların hepsini saydım, tek tek. Bana inanırsan yolu da gösteririm."),
'ataalp':("An ancient Turkish ancestor spirit, old deep resonant male voice, wise, gentle, solemn, very slow","Biz bu toprağın altındayız oğul, ama sözümüz üstünde yürür. Sen yürüdükçe biz de yürürüz. Korkma."),
'erlik':("A dark underworld king, extremely deep slow bass male voice, seductive, calm, heavy, hypnotic","Herkes bir gün kapımdan geçer. Acele etme. Sana bir yer ayırdım, soğuktur ama sessizdir."),
'iye':("An ethereal Turkish woman storyteller, soft airy mezzo female voice, dreamy, distant, calm, gentle","Rüzgâr bütün bozkırı dolaşır, duyduğunu saklamaz. Gece olunca suyun başına oturur, usul usul anlatır."),
}
for t in (int(x) for x in sys.argv[1].split(',')):
    for k,(d,x) in T.items():
        p=f"{O}/ref/{k}-{t}.wav"
        if not os.path.exists(p): soyle(m,f"({d}){x}",p,tohum=t*7+1)
F=O+'/ref/kaynak.json'; K=json.load(open(F)); K.update({k:v[1] for k,v in T.items()}); json.dump(K,open(F,'w'),ensure_ascii=False)
