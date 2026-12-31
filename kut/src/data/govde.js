// tools/kahraman/veri.mjs üretir, elle değiştirme. Yeni kahraman gövdelerinin dinlenme duruşundaki ölçüleri (metre; sol el, sağ el aynasıdır):
// f önkol yönü · q eli önkolla düz çizgiye getiren dönme · b o hâlde namlu yönü · o avuç içi · n namlu, d sırt yönü · goz sol göz · ten göz kapağı rengi (doku yeri) · ayak bilekten ölçüler
export const GOVDE = {
  yigit: { f: [0.5073,-0.4813,0.7149], q: [0.1206,0.1384,0.0142,0.9829], b: [-0.0912,0.1397,0.986], o: [0.5623,1.0477,0.2801], n: [-0.344,0.3727,0.8619], d: [0.5784,-0.6389,0.5071], goz: [0.0311,1.6907,0.1333], ten: [0.6634,0.7626], ayak: { ah: 0.0741, ball: 0.115, heel: 0.0758, toe: 0.1999 } },
  suikast: { f: [0.5077,-0.4802,0.7153], q: [0.1198,0.1387,0.0149,0.9829], b: [-0.0912,0.1403,0.9859], o: [0.5459,1.058,0.27], n: [-0.3442,0.3721,0.862], d: [0.5781,-0.6394,0.5069], goz: [0.0301,1.6792,0.1285], ten: [0.0927,0.6746], ayak: { ah: 0.0715, ball: 0.115, heel: 0.0734, toe: 0.1849 } },
  ayca: { f: [0.5159,-0.5722,0.6375], q: [0.1407,0.144,0.0198,0.9793], b: [-0.0671,0.0206,0.9975], o: [0.4968,1.0428,0.23], n: [-0.3384,0.3001,0.8918], d: [0.5807,-0.6792,0.4489], goz: [0.0316,1.6708,0.1244], ten: [0.4826,0.5159], ayak: { ah: 0.0727, ball: 0.098, heel: 0.0707, toe: 0.1688 } },
};
