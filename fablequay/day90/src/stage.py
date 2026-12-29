"""Scene, light, camera, and deterministic film grade."""
import bpy, numpy as np, os
from sdf import V, unit
from mathutils import Vector
from geo import *
SUN = unit((-.84, .30, .60))
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'
    c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.use_light_tree = False; c.denoising_prefilter = 'ACCURATE'; c.denoising_quality = 'FAST'; c.max_bounces = 2; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.transmission_bounces = 1; c.transparent_max_bounces = 6; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 4; c.caustics_reflective = c.caustics_refractive = False; c.seed = 90
    r.use_persistent_data = True; r.fps = 30; s.frame_start = 0; s.frame_end = 299; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .62
    r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16'; r.image_settings.color_mode = 'RGB'
    w = bpy.data.worlds.new('sky'); s.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear()
    n = lambda ty, **k: [o := t.nodes.new(ty), [setattr(o, a, b) for a, b in k.items()]][0]
    g = n('ShaderNodeTexCoord'); sp = n('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Generated'], sp.inputs[0]); rp = n('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e.new(.5)
    for i, (p, c) in enumerate(((0, (.95, .84, .60)), (.10, (.62, .78, .86)), (.55, (.20, .42, .72)))): e[i].position = p; e[i].color = (*c, 1)
    t.links.new(sp.outputs[2], rp.inputs[0]); no = n('ShaderNodeTexNoise'); mp = n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.2, 2.2, 9); t.links.new(g.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], no.inputs['Vector']); no.inputs['Detail'].default_value = 5
    mr = n('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = .56; mr.inputs[2].default_value = .70; t.links.new(no.outputs[0], mr.inputs[0]); mx = n('ShaderNodeMix', data_type='RGBA'); t.links.new(mr.outputs[0], mx.inputs[0]); t.links.new(rp.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (1.1, 1.02, .9, 1)
    b = n('ShaderNodeBackground'); t.links.new(mx.outputs[2], b.inputs[0]); b.inputs[1].default_value = .85; o = n('ShaderNodeOutputWorld'); t.links.new(b.outputs[0], o.inputs[0])
    def sun(nm, d, e, col, ang, sh=True):
        l = bpy.data.lights.new(nm, 'SUN'); l.energy = e; l.color = col; l.angle = ang; l.use_shadow = sh; q = bpy.data.objects.new(nm, l); s.collection.objects.link(q); q.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); return q
    sun('sun', SUN, 5.2, (1, .80, .54), .035); sun('fill', unit((.5, -.8, .6)), .55, (.95, .92, 1), .9)
    al = bpy.data.lights.new('bounce', 'AREA'); al.size = 1.2; al.energy = 7; al.color = (1, .86, .68); ao = bpy.data.objects.new('bounce', al); s.collection.objects.link(ao); ao.location = (.35, -1.0, 1.5); ao.rotation_euler = Vector((.35, -1.1, 1.4)).to_track_quat('Z', 'Y').to_euler()   # soft bounce into the crate
    cd = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cd); s.collection.objects.link(co); s.camera = co; cd.sensor_width = 36; cd.clip_start = .02; cd.clip_end = 300; return s
def res(k, spp): r = bpy.context.scene.render; r.resolution_x, r.resolution_y = 1920, 1080; r.resolution_x, r.resolution_y = round(1920*k), round(1080*k); r.resolution_percentage = 100; bpy.context.scene.cycles.samples = spp
def cam(p, look, lens, focus=None, fstop=2.8, shift=(0, 0)):
    c = bpy.context.scene.camera; c.location = Vector([float(a) for a in p]); d = V(look) - V(p); c.rotation_euler = Vector([float(a) for a in d]).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = lens; c.data.shift_x, c.data.shift_y = shift
    c.data.dof.use_dof = focus is not None
    if focus: c.data.dof.focus_distance = float(focus); c.data.dof.aperture_fstop = fstop
def shot(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
_g = {}
def grade(a):
    """a: float RGB display-referred. soft bloom, warm sun haze from upper left, gentle vignette. no randomness."""
    from scipy.ndimage import gaussian_filter, zoom
    h, w = a.shape[:2]; lum = a.max(2, keepdims=True); hi = a*np.clip((lum - .72)/.28, 0, 1); s = hi[::4, ::4]; bl = np.stack([gaussian_filter(s[..., i], w/4*.012) + .5*gaussian_filter(s[..., i], w/4*.04) for i in range(3)], 2); bl = zoom(bl, (h/bl.shape[0], w/bl.shape[1], 1), order=1)
    if (h, w) not in _g:
        y, x = np.mgrid[0:h, 0:w]; x = x/w; y = y/h; g = np.exp(-(np.hypot(x + .02, (y + .06)*.5625)/.30)**1.5)[..., None]*np.array([.27, .19, .085]); v = 1 - .24*np.clip(np.hypot((x - .5)*1.0, (y - .5)*.8)/.62, 0, 1)[..., None]**2.6; _g[h, w] = g.astype(np.float32), v.astype(np.float32)
    g, v = _g[h, w]; a = a*v; add = np.clip(bl*.38 + g, 0, 1); a = 1 - (1 - np.clip(a, 0, 1))*(1 - add); a = np.clip((a - .5)*1.05 + .505, 0, 1); return a
