import * as THREE from 'three';
/** V56: kamera ile kahraman arasına giren dikili taş ve ağaç tacı, kahramanın çevresinde açılır. x: kahramanın uzaklığı, yz: ekrandaki yeri, w: yarıçap (nokta). */
export const PEEK = { value: new THREE.Vector4(0, 0, 0, 1) };
export const PEEK_GLSL = `if (vViewPosition.z < kutPeek.x - 1.) { float pk = length((gl_FragCoord.xy - kutPeek.yz) * vec2(1., .6)) / kutPeek.w; if (pk < 1.) { pk = smoothstep(.6, 1., pk) * .88 + .12;
  #ifdef ALPHA_TO_COVERAGE
    diffuseColor.a *= pk;
  #else
    if (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > pk) discard;
  #endif
  } }
`;
/** Yaprak: kart kart incelir (doku kenarından başlayarak), delik düz bir daire gibi durmaz. */
export const PEEK_LEAF = `if (vViewPosition.z < kutPeek.x - 1.) { float pk = length((gl_FragCoord.xy - kutPeek.yz) * vec2(1., .6)) / (kutPeek.w * 1.15); if (pk < 1.) { pk = smoothstep(.45, 1., pk);
  #ifdef ALPHA_TO_COVERAGE
    if (pk < .04) discard; diffuseColor.a *= pk;
  #else
    if (diffuseColor.a * pk < .5) discard;
  #endif
  } }
`;
/** Ağaç gövdesi: daha dar açılır (yanından geçen gövde ısırılmış gibi durmasın), ortasında nokta kalıntısı bırakmaz. */
export const PEEK_TRUNK = PEEK_GLSL.replace('kutPeek.w; if', '(kutPeek.w * .8); if').replace('pk = smoothstep(.6, 1., pk) * .88 + .12;', 'pk = smoothstep(.55, 1., pk); if (pk < .06) discard;');
