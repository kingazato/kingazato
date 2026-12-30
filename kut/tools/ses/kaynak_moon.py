"""kaynak_moon.py <tohumlar> <iş>: Bölüm VII'nin üç yeni sesi (V60.1). Sesler yazılı tariften kurulur, gerçek kişi yoktur."""
from ses import *; m=yukle('bfloat16'); O=sys.argv[2]
T={
'ayata':("A very old Turkish man, soft airy deep baritone male voice, tired, kind, wise, quiet, slow night storyteller","Gecenin yarısında adımı kimse bilmez. Yine de başınızı kaldırır, bana bakarsınız. O bakış bana yeter."),
'gunana':("A strong Turkish woman in her forties, bright warm rich alto female voice, radiant, confident, commanding, motherly","Sabahı ben açarım, kapınızı da ben ısıtırım. Bir gün geciksem adımı bağırırsınız, bilirim."),
'yelbegen':("A gigantic brute, extremely deep rough guttural bass male voice, hungry, grumbling, slow, menacing","Yedi ağzım var, hepsi aç. Ne verirseniz yutarım. Doymak nedir, onu bana kimse öğretmedi."),
}
for t in (int(x) for x in sys.argv[1].split(',')):
    for k,(d,x) in T.items():
        p=f"{O}/ref/{k}-{t}.wav"
        if not os.path.exists(p): soyle(m,f"({d}){x}",p,tohum=t*7+1)
os.makedirs(O+'/ref',exist_ok=True); F=O+'/ref/kaynak.json'; K=json.load(open(F)) if os.path.exists(F) else {}; K.update({k:v[1] for k,v in T.items()}); json.dump(K,open(F,'w'),ensure_ascii=False)
