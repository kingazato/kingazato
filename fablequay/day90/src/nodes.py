"""Tiny shader DSL. Every material is wrapped in distance haze, so depth reads without noisy volumes."""
import bpy
TIME = []
class N:
    def __init__(s, name, haze=True):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.haze = haze
    def n(s, ty, **k):
        o = s.t.nodes.new(ty)
        for a, b in k.items(): setattr(o, a, b)
        return o
    def put(s, sock, v):
        if v is None: return
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else:
            if hasattr(sock.default_value, '__len__'):
                n = len(sock.default_value)
                v = tuple(v) if hasattr(v, '__len__') else (v,)*n
                if n == 4 and len(v) == 3: v = (*v, 1)
            sock.default_value = v
    def math(s, op, a, b=None, c=None, clamp=False):
        o = s.n('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, x in enumerate((a, b, c)): s.put(o.inputs[i], x)
        return o.outputs[0]
    def vm(s, op, a, b=None):
        o = s.n('ShaderNodeVectorMath', operation=op); s.put(o.inputs[0], a)
        if op == 'SCALE': s.put(o.inputs['Scale'], b)
        elif b is not None: s.put(o.inputs[1], b)
        return o.outputs['Value' if op in ('LENGTH', 'DOT_PRODUCT', 'DISTANCE') else 0]
    def attr(s, name, out='Vector'): return s.n('ShaderNodeAttribute', attribute_name=name).outputs[out]
    def obj(s): return s.n('ShaderNodeTexCoord').outputs['Object']
    def pos(s): return s.n('ShaderNodeNewGeometry').outputs['Position']
    def nrm(s): return s.n('ShaderNodeNewGeometry').outputs['Normal']
    def rnd(s): return s.n('ShaderNodeObjectInfo').outputs['Random']
    def sep(s, v): o = s.n('ShaderNodeSeparateXYZ'); s.put(o.inputs[0], v); return o.outputs
    def comb(s, x, y, z):
        o = s.n('ShaderNodeCombineXYZ')
        for i, a in enumerate((x, y, z)): s.put(o.inputs[i], a)
        return o.outputs[0]
    def noise(s, v, scale=5, detail=2, rough=.5, w=None, dist=0):
        o = s.n('ShaderNodeTexNoise', noise_dimensions='4D' if w is not None else '3D'); s.put(o.inputs['Vector'], v)
        s.put(o.inputs['Scale'], scale); s.put(o.inputs['Detail'], detail); s.put(o.inputs['Roughness'], rough); s.put(o.inputs['Distortion'], dist)
        if w is not None: s.put(o.inputs['W'], w)
        return o.outputs[0]
    def voro(s, v, scale, feature='F1', out='Distance'):
        o = s.n('ShaderNodeTexVoronoi', feature=feature); s.put(o.inputs['Vector'], v); s.put(o.inputs['Scale'], scale); return o.outputs[out]
    def ramp(s, f, stops):
        o = s.n('ShaderNodeValToRGB'); e = o.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for i, (p, c) in enumerate(stops): e[i].position = p; e[i].color = (*c, 1) if hasattr(c, '__len__') else (c, c, c, 1)
        s.put(o.inputs[0], f); return o.outputs[0]
    def step(s, f, a, b): 
        o = s.n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); s.put(o.inputs[0], f); s.put(o.inputs[1], a); s.put(o.inputs[2], b); return o.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        o = s.n('ShaderNodeMix', data_type='RGBA', blend_type=mode); s.put(o.inputs[0], f); s.put(o.inputs[6], a); s.put(o.inputs[7], b); return o.outputs[2]
    def bump(s, h, dist=.01, strength=1, normal=None):
        o = s.n('ShaderNodeBump'); s.put(o.inputs['Height'], h); s.put(o.inputs['Distance'], dist); s.put(o.inputs['Strength'], strength)
        if normal is not None: s.put(o.inputs['Normal'], normal)
        return o.outputs[0]
    def pr(s, color, rough=.7, normal=None, sss=0, sheen=0, spec=.35, emit=0, metal=0, coat=0, trans=0):
        o = s.n('ShaderNodeBsdfPrincipled'); i = o.inputs
        s.put(i['Base Color'], color); s.put(i['Roughness'], rough); s.put(i['Specular IOR Level'], spec); s.put(i['Metallic'], metal)
        if normal is not None: s.put(i['Normal'], normal)
        if sss: s.put(i['Subsurface Weight'], sss); s.put(i['Subsurface Radius'], (1, .35, .2)); s.put(i['Subsurface Scale'], .012)
        if sheen: s.put(i['Sheen Weight'], sheen); s.put(i['Sheen Roughness'], .4)
        if coat: s.put(i['Coat Weight'], coat); s.put(i['Coat Roughness'], .05)
        if emit: s.put(i['Emission Color'], color); s.put(i['Emission Strength'], emit)
        return o.outputs[0]
    def mixs(s, f, a, b):
        o = s.n('ShaderNodeMixShader'); s.put(o.inputs[0], f); s.put(o.inputs[1], a); s.put(o.inputs[2], b); return o.outputs[0]
    def translucent(s, col): o = s.n('ShaderNodeBsdfTranslucent'); s.put(o.inputs[0], col); return o.outputs[0]
    def emission(s, col, st=1): o = s.n('ShaderNodeEmission'); s.put(o.inputs[0], col); s.put(o.inputs[1], st); return o.outputs[0]
    def time(s):
        o = s.n('ShaderNodeValue'); TIME.append(o); return o.outputs[0]
    def out(s, sh):
        if s.haze:
            cd = s.n('ShaderNodeCameraData'); lp = s.n('ShaderNodeLightPath'); x = s.sep(cd.outputs['View Vector'])
            d = s.math('MAXIMUM', s.math('SUBTRACT', cd.outputs['View Distance'], 5.), 0.)
            f = s.math('SUBTRACT', 1., s.math('EXPONENT', s.math('MULTIPLY', d, -.0135)))
            f = s.math('MULTIPLY', s.math('MULTIPLY', f, .82), lp.outputs['Is Camera Ray'])
            warm = s.step(s.math('ADD', s.math('MULTIPLY', x[0], -1.), x[1]), -.35, .75)
            sh = s.mixs(f, sh, s.emission(s.mix(warm, (.50, .60, .52), (1.05, .80, .42)), 1.))
        o = s.n('ShaderNodeOutputMaterial'); s.t.links.new(sh, o.inputs[0]); return s.m
