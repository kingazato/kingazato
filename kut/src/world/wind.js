import * as THREE from 'three';
/** Çim ve ağaçlar için ortak rüzgâr zamanı. */
export const wind = { uTime: { value: 0 }, uTrample: { value: new THREE.Vector3(0, 0, 0) }, uBos: { value: new THREE.Vector3(0, 0, 0) } }; // uBos: x, z, yarıçap; içinde ot bitmez (demir evin tabanı, yarılan yer)

/** Örneklenmiş (instanced) bir ağ malzemesine rüzgârda sallanma ekler; trample: oyuncu çevresinde yatar; near: bu uzaklıktan yakında kısalır (dev yaprak ekranı bölmez). */
export function addWind(material, strength = 0.15, height = 1, trample = false, near = 0) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = wind.uTime;
    sh.uniforms.uTrample = wind.uTrample; sh.uniforms.uBos = wind.uBos;
    sh.vertexShader = 'uniform float uTime; uniform vec3 uTrample, uBos;\n' + sh.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz;
      #else
        vec3 ip = vec3(0.0);
      #endif
      float gust = 0.6 + 0.4 * sin(uTime * 0.35 + ip.x * 0.02);
      float sway = (sin(uTime * 1.7 + ip.x * 0.31 + ip.z * 0.23) * 0.65 + sin(uTime * 3.3 + ip.x * 0.9 + ip.z * 0.7) * 0.35) * gust;
      float wk = clamp(position.y / ${height.toFixed(2)}, 0.0, 1.0);
      wk *= wk;${near ? `
      transformed.y *= smoothstep(${(near * 0.35).toFixed(2)}, ${near.toFixed(2)}, distance(cameraPosition, ip + vec3(0., .5, 0.)));` : ''} // kameranın dibindeki ot yere iner
      transformed.x += sway * ${strength.toFixed(3)} * wk;
      transformed.z += cos(uTime * 2.1 + ip.z * 0.37) * ${(strength * 0.5).toFixed(3)} * wk * gust;${trample ? `
      #ifdef USE_INSTANCING
      { // Ayak altında ezilme: dünyadaki yönü örneğin kendi eksenine çevirip dışa doğru yatır
        vec3 wp = (modelMatrix * vec4(ip, 1.0)).xyz;
        vec2 dv = wp.xz - uTrample.xy;
        float tf = (1.0 - smoothstep(uTrample.z * 0.35, uTrample.z, length(dv))) * wk;
        if (tf > 0.0) {
          vec3 ld = transpose(mat3(instanceMatrix)) * vec3(normalize(dv + 1e-4), 0.0).xzy;
          transformed.xz += normalize(ld.xz + 1e-4) * tf * ${(height * 0.55).toFixed(3)};
          transformed.y *= 1.0 - tf * 0.45;
        }
        transformed *= step(uBos.z, distance(wp.xz, uBos.xy));
      }
      #endif` : ''}`,
    );
  };
  material.customProgramCacheKey = () => `wind-${strength}-${height}${trample ? '-t' : ''}-${near}`;
}
