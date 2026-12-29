from ses import *; m=yukle('bfloat16'); O=sys.argv[2]
T={
'kam':("An old Turkish shaman man in his seventies, dry cracked wise voice, slow, warm, slightly raspy, telling a secret by the fire at night","Ateş sönerse kül konuşur. Ben külden bilirim olanı da olacağı da. Otur şöyle, sana eski bir söz söyleyeyim."),
'temur':("A Turkish village blacksmith in his late fifties, sturdy rough baritone voice, down to earth, friendly, plain spoken, a little out of breath","Demir ateşten çıkınca konuşmaya başlar. Sen yalnız dinle. Çekici de bana bırak, kolum daha sağlam."),
'kiyan':("A very old Turkish grandmother, tribal elder, thin weathered female voice, dignified, gentle but firm, slow, a little shaky","Ben bu vadide doğdum, anam da burada doğdu. Gökyüzünü hep dar bir yarıktan gördük. Yine de her sabah selam verdik."),
'nukuz':("A stern Turkish clan chief in his fifties, low gruff male voice, grieving, restrained, short sentences, proud","Ben çok konuşmam. Ağabeyim gitti, sözü bende kaldı. O söz yerine gelene kadar bu ateş sönmez."),
'borte':("A lively ten year old Turkish girl, bright cheerful child voice, curious, excited, quick","Bak, bak! Taşın altından su çıkıyor! Yarın dağın öbür yanına da gideceğim, orada kuşlar var!"),
'demiraga':("An empty suit of iron armor speaking, extremely deep hollow slow male voice, sad, tired, echoing, monotone, long pauses","Kapı... kapalı. Ben buradayım. Kimse geçmedi. Kimse gelmedi. Demir uyumaz, demir bekler."),
}
for t in (int(x) for x in sys.argv[1].split(',')):
    for k,(d,x) in T.items():
        p=f"{O}/ref/{k}-{t}.wav"
        if not os.path.exists(p): soyle(m,f"({d}){x}",p,tohum=t*7+1)
json.dump({k:v[1] for k,v in T.items()},open(O+'/ref/kaynak.json','w'),ensure_ascii=False)
