from ses import *; m=yukle('bfloat16')
T={
'yigit':("A battle-hardened Turkish warlord god in his fifties, very deep chest voice, gravelly and commanding, slow, proud, epic fantasy game narration","Ben Kızagan. Ordular yola çıkmadan beni anar. Tuğ yere düşerse ordu dağılır. Bunu sakın unutma, alp."),
'barbar':("A Turkish fire god, warm husky middle-aged male voice, low pitch, a slight smile, crackling and kind, storyteller by a campfire","Alaz derler bana. Otur ocağın başına, ateş konuk sever. Közü külle ört ki sabaha yine yansın."),
'suikast':("A dark Turkish trickster god, young adult male, low breathy near-whisper, calm, mysterious, dangerous, slow with pauses","Karaş. Işığın olduğu yerde ben de varım, hep arkanda. Sessiz yürümeyi öğrenmişsin. Hoşuma gitti."),
'saman':("An ancient Turkish creator god, very old wise man, deep soft trembling voice, solemn, slow, gentle, sacred","Yer yokken su vardı, su yokken ben vardım. Bir avuç toprak getirdiler bana. Üstüne üfledim, dünya oldu."),
'ayca':("A luminous Turkish goddess of life, mature woman, soft warm clear voice, tender and melodic, calm, motherly","Ben Ayzıt. Doğan her çocuğun başında dururum. Can dediğin kuş gibidir, avucunu sıkarsan ölür."),
'demir':("A giant Turkish blacksmith god, extremely deep bass male voice, heavy, metallic, blunt, slow, powerful","Demir Han derler bana. Demir sabır ister. Ateşe koyarsın, döversin, suya basarsın. İnsan da böyledir."),
}
for t in (int(x) for x in sys.argv[1].split(',')):
    for k,(d,x) in T.items(): soyle(m,f"({d}){x}",f"{S}/ref/{k}-{t}.wav",tohum=t*7+1)
json.dump({k:v[1] for k,v in T.items()},open(S+'/ref/metin.json','w'),ensure_ascii=False)
