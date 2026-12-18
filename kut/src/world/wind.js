/** Çim ve ağaçlar için ortak rüzgâr zamanı. */
export const wind = { uTime: { value: 0 } };

/** Örneklenmiş (instanced) bir ağ malzemesine rüzgârda sallanma ekler. */
export function addWind(material, strength = 0.15, height = 1) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = wind.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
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
      wk *= wk;
      transformed.x += sway * ${strength.toFixed(3)} * wk;
      transformed.z += cos(uTime * 2.1 + ip.z * 0.37) * ${(strength * 0.5).toFixed(3)} * wk * gust;`,
    );
  };
  material.customProgramCacheKey = () => `wind-${strength}-${height}`;
}
