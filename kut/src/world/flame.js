import * as THREE from 'three';

/**
 * Alev (V12, V56'da ortak dosya): kameraya dönük tek düzlemde, gürültüyle kıvrılan alev ve üstünde ince duman.
 * Eski 36 parçalı alev dillerinin yerine; her kare yalnız bir saat değeri değişir. Boyu düğümün ölçeğinden gelir.
 */
let shared = null;
function flameMaterial() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { clock: { value: 0 } },
    vertexShader: `varying vec2 coord;
     void main(){
       coord=uv;
       vec4 base=modelViewMatrix*vec4(0.,0.,0.,1.);
       base.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
       gl_Position=projectionMatrix*base;
     }`,
    fragmentShader: `varying vec2 coord; uniform float clock;
   float hash(vec2 p){
     vec3 h=fract(p.xyx*.1031);
     h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
   }
   float noise2d(vec2 p){
     vec2 a=floor(p),s=fract(p);s=s*s*(3.-2.*s);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),s.x),
                mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),s.x),s.y);
   }
   void main(){
     float y=coord.y*4.2,x=(coord.x-.5)*3.4;
     vec2 p=vec2(x*4.,y*1.8-clock*3.7);
     float curl=noise2d(p)*.57+noise2d(p*2.4+clock*.7)*.28+noise2d(p*5.1)*.15;
     float bend=x-y*.12-y*.135*sin(y*2.-clock*2.2)-.31*(curl-.5);
     float core=.69-abs(bend)*1.42-y*.62+1.43*(curl-.49);
     vec3 fire=mix(vec3(2.4,.19,.006),vec3(5.4,2.35,.18),smoothstep(.0,.39,core));
     fire+=vec3(3.8,3.1,1.9)*smoothstep(.39,.8,core);
     float alpha=smoothstep(-.14,.11,core)*smoothstep(.0,.18,y);
     float smoke=(1.-smoothstep(.05,.19+.24*y,abs(bend)))*smoothstep(.52,1.5,y)*(1.-smoothstep(1.6,4.1,y))*smoothstep(.32,.74,curl)*.24;
     gl_FragColor=vec4(mix(vec3(.146,.129,.12),fire,alpha),max(alpha,smoke));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`,
  });
  mat.forceSinglePass = true;
  return mat;
}
const GEO = new THREE.PlaneGeometry(3.4, 4.2).translate(0, 2.1, 0);

/** Oba ateşi: kendi saatiyle. */
export function buildFlame(parent) {
  const mat = flameMaterial(), mesh = new THREE.Mesh(GEO, mat);
  mesh.position.y = 0.13;
  mesh.frustumCulled = false;
  parent.add(mesh);
  return (t, visible) => { mesh.visible = visible; mat.uniforms.clock.value = t; };
}

/** Küçük alev (ocak, kandil): ortak malzeme; saat çizilirken ilerler, her alev yerinden dolayı başka anda kıvrılır. */
export function smallFlame(x, y, z, size) {
  if (!shared) {
    shared = flameMaterial();
    shared.vertexShader = shared.vertexShader.replace('varying vec2 coord;', 'varying vec2 coord; varying float faz;').replace('coord=uv;', 'coord=uv; faz=fract(sin(dot(modelMatrix[3].xz,vec2(12.98,78.23)))*437.5)*40.;');
    shared.fragmentShader = shared.fragmentShader.replace('varying vec2 coord; uniform float clock;', 'varying vec2 coord; varying float faz; uniform float clock;').replace(/clock\*/g, '(clock+faz)*');
  }
  const m = new THREE.Mesh(GEO, shared); m.position.set(x, y, z); m.userData.size = size; m.scale.setScalar(size); m.name = 'alev'; m.renderOrder = 2;
  m.onBeforeRender = () => { shared.uniforms.clock.value = (performance.now() / 1000) % 3600; };
  return m;
}
