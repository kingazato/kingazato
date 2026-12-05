// =====================================================================
//  CAMERAS — no morphs (BRIDGES = []): every boundary is a hard cut on the beat.
//  close / xclose zoom about the ship's anchor, so it holds its screen spot through the rush.
// =====================================================================
const ERA_BG = SHOT_LIST.map(([, sc]) => ({ fjord: '#f8c3d4', home: '#cfe2ee', waves: '#cfe2ee', ice: '#dceaf2', aurora: '#141c40', whale: '#a9d9c6', fog: '#c9c6cf', storm: '#2b2f45', strike: '#b9b6c0', calm: '#b9b6c0', land: '#cfe2ee' }[sc]));
const ANC = [SHIP[0], SHIP[1] - 120], ANS = [SHIP[0], SHIP[1]], ZW = 1.12;   // the anchor in world / on screen
const CAMS = {
  wide: { z: ZW, p: ANC, to: ANS },
  close: { z: ZW * 1.3, p: ANC, to: ANS },
  xclose: { z: ZW * 1.75, p: ANC, to: ANS },
  shore: null,
};
function pieceCam(era, t) {
  const kind = SHOT_LIST[era][2];
  if (kind === 'fjord') {   // wide, then onto the ship (it ends up exactly as in the journey) and along with it
    const u = EZ.io(seg(t, 1.2, 2.4)), sx = shipXAt(t), z1 = ZW / 0.82, ty = ANS[1] + z1 * 0.82 * 120;
    return camOf({ z: lerp(1, z1, u), p: [lerp(540, sx, u), lerp(960, SHORE_SHIP[1], u)], to: [lerp(540, SHIP[0], u), lerp(960, ty, u)] });
  }
  if (kind === 'storm') { const u = EZ.io(seg(t, TIMELINE.cues.hush, TIMELINE.cues.hush + 0.8)); return camMix(camOf(CAMS.wide), camOf({ z: 2.4, p: [SERP[0] - 30, SERP[1] - 30], to: [520, 820] }), u); }
  const c = CAMS[kind]; return c ? camOf(c) : null;
}
const BRIDGES = [];
