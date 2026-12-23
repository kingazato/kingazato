import { ShaderChunk } from 'three';

/**
 * Hafif ışık hesabı (bütün malzemeler, görünüş aynı):
 *  - Menzili dışında kalınan nokta ışığın pahalı yüzey hesabı atlanır (oyunda 5 nokta ışık var, piksellerin çoğu hepsinin dışında).
 *  - Pürüzlü yüzeyde (toprak, kumaş, taş) gökyüzü yansıması ayrıca örneklenmez; zaten okunan yaygın ışık kullanılır.
 */
function patch(chunk, from, to) {
  if (!ShaderChunk[chunk].includes(from)) { console.warn('Gölgelendirici parçası değişmiş:', chunk); return; }
  ShaderChunk[chunk] = ShaderChunk[chunk].replace(from, to);
}
const DIRECT = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
patch('lights_fragment_begin', DIRECT, `if ( directLight.visible ) { ${DIRECT} }`);
const IBL = 'vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );';
patch('lights_fragment_maps', IBL, `vec3 iblRadiance; if ( material.roughness > 0.74 ) iblRadiance = iblIrradiance * RECIPROCAL_PI; else iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`);

// Işığa sırtını dönen ya da gölgede kalan yüzeyde parlama hesabı zaten sıfırla çarpılıyordu: hiç yapılmaz
const HEAD = 'vec3 irradiance = dotNL * directLight.color;\n\t#ifdef USE_CLEARCOAT';
patch('lights_physical_pars_fragment', HEAD, `if ( dotNL <= 0.0 || max3( directLight.color ) <= 0.0 ) return;\n\t${HEAD}`);

/** Telefonda: çok pürüzlü yüzeyde (toprak, keçe, kumaş) zaten seçilmeyen ayna parlaması hesaplanmaz. */
export function lightenForPhone() {
  patch('lights_physical_pars_fragment', 'vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );',
    `if ( material.roughness > 0.88 ) { reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * 0.98; reflectedLight.directSpecular += irradiance * material.specularColor * 0.09; return; }
    vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );`);
}
