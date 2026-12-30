/**
 * Yumuşak ışık sütunu (V59): düz renkli boru geceleyin kenarı bıçakla kesilmiş bir dikdörtgen gibi duruyordu. Parlaklık kenara ve
 * tepeye doğru söner; ek nesne ve doku yok, yalnız MeshBasicMaterial'ın gölgelendiricisine iki satır girer.
 */
export function softBeam(mat, tall = 46) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTall = { value: tall };
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vKen, vBoy;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvec3 kW = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; vKen = abs(dot(normalize((modelMatrix * vec4(normal, 0.0)).xz + 1e-5), normalize(kW.xz + 1e-5))); vBoy = position.y;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uTall; varying float vKen, vBoy;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vKen * vKen * vKen * 1.7 * (1.0 - smoothstep(uTall * 0.25, uTall, vBoy)) * smoothstep(-0.2, 3.4, vBoy);');
  };
  mat.customProgramCacheKey = () => 'huzme60'; return mat;
}
