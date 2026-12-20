"""Wombat Cube Mystery — Oddities Fair animated Short (81.4s)."""

from math import cos, pi, sin, sqrt

import numpy as np

from engine.animation import gesture, turn, walk
from engine.camera import Shot
from engine.characters import CharacterSpec, pose
from engine.core import V, eye3, lerp, roll, rot, sat, tilt, unit, up
from engine.environments import bank, bell, house, lantern, pine, terrain
from engine.scene import Scene

# ---------------------------------------------------------------------------
# Cast (5 hero beans + 3 distinct background crowd beans)
# ---------------------------------------------------------------------------
willa = CharacterSpec(
    "Willa",
    style="curl",
    skin="#f5d9b8",
    body="#8c5330",
    clothes="#f3d6a4",
    hair="#59331e",
    hat="#b86b35",
    cheek="#f08976",
    eyes="#1c1124",
    mouth="#281421",
    ratio=1.07,
    band=(1.02, 1.12),
    expression="smile",
)
mayor = CharacterSpec(
    "Mayor",
    style="brim",
    skin="#ffebd0",
    body="#2a4369",
    clothes="#f2c44d",
    hair="#1f2538",
    hat="#1d2b45",
    cheek="#eb8c82",
    eyes="#1a1224",
    mouth="#261321",
    ratio=1.05,
    band=(1.00, 1.10),
    expression="neutral",
)
dot = CharacterSpec(
    "Dot",
    style="swept",
    skin="#ffe0bd",
    body="#d45c2c",
    clothes="#f7ce59",
    hair="#382018",
    hat="#8a3519",
    cheek="#f08172",
    eyes="#1e1222",
    mouth="#291420",
    ratio=1.06,
    band=(1.01, 1.11),
    expression="smile",
)
bristle = CharacterSpec(
    "Bristle",
    style="bowler",
    skin="#ffe8cf",
    body="#eef2f6",
    clothes="#267b87",
    hair="#473c4a",
    hat="#232136",
    cheek="#ea8b85",
    eyes="#1a1122",
    mouth="#25131f",
    ratio=1.07,
    band=(1.02, 1.12),
    expression="determined",
)
asst = CharacterSpec(
    "Asst",
    style="knit",
    skin="#ffdfba",
    body="#537a46",
    clothes="#f2e8cd",
    hair="#352520",
    hat="#334c2b",
    cheek="#eb887a",
    eyes="#1a1120",
    mouth="#25131f",
    ratio=1.05,
    band=(1.00, 1.10),
    expression="neutral",
)
crowd1 = CharacterSpec(
    "CrowdA", style="flat", skin="#ffd9b3", body="#c94b56", clothes="#f9e3ad", ratio=1.06, band=(1.01, 1.11)
)
crowd2 = CharacterSpec(
    "CrowdB", style="plain", skin="#f6d2ac", body="#366ea6", clothes="#ffd36b", ratio=1.05, band=(1.00, 1.10)
)
crowd3 = CharacterSpec(
    "CrowdC", style="curl", skin="#ffe3c4", body="#805196", clothes="#ffe6d0", ratio=1.06, band=(1.01, 1.11)
)

# ---------------------------------------------------------------------------
# Custom GLSL Shader — Warm Australian Fairground & Custom Prop Materials
# ---------------------------------------------------------------------------
SHADER = """
void deform(inout vec3 P, inout vec3 N) {
    // Keep the plaza flat near center so feet always plant cleanly.
    float d = length(P.xz);
    float hills = smoothstep(19.0, 48.0, d);
    float h = hills * (3.2 + 2.4 * sin(P.x * 0.08 + 0.5) * cos(P.z * 0.07) + 1.2 * sin(P.x * 0.19 - P.z * 0.14));
    P.y += h;
    if (hills > 0.01) {
        vec2 e = vec2(0.4, 0.0);
        float hx = smoothstep(19.0, 48.0, length(P.xz + e)) * 2.4 * cos(P.x * 0.08 + 0.5) * cos(P.z * 0.07) * 0.08;
        float hz = smoothstep(19.0, 48.0, length(P.xz + e.yx)) * (-2.4) * sin(P.x * 0.08 + 0.5) * sin(P.z * 0.07) * 0.07;
        N = normalize(vec3(-hx, 1.0, -hz));
    }
}

void paint(inout vec3 col, int k, vec3 P, vec3 n, float nl, float a, float grit) {
    float lit = 0.28 + 0.72 * smoothstep(-0.18, 0.58, nl);
    vec3 sunTint = mix(vec3(0.42, 0.34, 0.48), vec3(1.18, 1.04, 0.88), lit);
    float spec = pow(sat(dot(normalize(normalize(eye - P) + light), n)), 28.0);

    // Warm fairground plaza & ochre Australian grass terrain
    if (k == 20) {
        float dist = length(P.xz - vec2(0.0, 1.5));
        float plaza = 1.0 - smoothstep(12.5, 16.5, dist);
        vec3 grass = mix(vec3(0.48, 0.58, 0.24), vec3(0.68, 0.64, 0.30), 0.5 + 0.5 * sin(P.x * 0.17 + P.z * 0.13));
        vec3 cobble = mix(vec3(0.84, 0.67, 0.48), vec3(0.75, 0.57, 0.39), smoothstep(0.4, 0.8, abs(sin(P.x * 1.4) * cos(P.z * 1.4))));
        float path = 1.0 - smoothstep(2.0, 2.8, abs(P.z - 2.6));
        col = mix(grass, cobble, max(plaza, path * 0.75));
        col *= mix(vec3(0.45, 0.39, 0.52), vec3(1.12, 1.01, 0.86), 0.35 + 0.65 * smoothstep(-0.15, 0.62, nl));
        col += 0.03 * grit;
        return;
    }
    // Replace winter snowcaps (24) on trees/props with sunlit eucalyptus sage-cream blossoms
    if (k == 24) {
        col = mix(vec3(0.42, 0.58, 0.36), vec3(0.62, 0.73, 0.44), sat(n.y * 0.7 + 0.3)) * sunTint;
        return;
    }
    // Pine needles -> warm eucalyptus teal-green
    if (k == 23) {
        col = mix(vec3(0.20, 0.40, 0.28), vec3(0.37, 0.56, 0.34), sat(0.45 + 0.5 * nl)) * sunTint;
        return;
    }
    // Town Hall sandstone wall (47)
    if (k == 47) {
        float course = smoothstep(0.42, 0.48, abs(fract(P.y * 1.15) - 0.5));
        col = mix(vec3(0.86, 0.71, 0.49), vec3(0.72, 0.56, 0.38), course * 0.35) * sunTint;
        return;
    }
    // Custom material palette (80..95)
    if (k == 80) { // Modeling clay cube (wet brown)
        col = vec3(0.44, 0.26, 0.14) * sunTint + 0.14 * spec;
    } else if (k == 81) { // Dried clay cube (matte terracotta-brown)
        col = vec3(0.56, 0.37, 0.23) * sunTint + 0.03 * grit;
    } else if (k == 82) { // Pink/coral dough
        col = vec3(0.95, 0.56, 0.58) * sunTint + 0.12 * spec;
    } else if (k == 83) { // Red shiny balloon
        col = vec3(0.92, 0.21, 0.24) * sunTint + 0.38 * spec;
    } else if (k == 84) { // Stretchy sock (warm striped teal/cream)
        float stripe = step(0.5, fract(P.x * 2.2));
        col = mix(vec3(0.18, 0.63, 0.66), vec3(0.97, 0.91, 0.76), stripe) * sunTint;
    } else if (k == 85) { // Tight elastic band (gold-amber)
        col = vec3(0.98, 0.74, 0.14) * sunTint + 0.22 * spec;
    } else if (k == 86) { // Soft intestine segment (coral-peach)
        col = vec3(0.92, 0.48, 0.46) * sunTint + 0.16 * spec;
    } else if (k == 87) { // Stiff intestine band (deep indigo-teal)
        col = vec3(0.15, 0.30, 0.48) * sunTint + 0.18 * spec;
    } else if (k == 88) { // Cast iron machine body (slate-blue steel)
        col = vec3(0.24, 0.29, 0.37) * sunTint + 0.24 * spec;
    } else if (k == 89) { // Pie golden crust & berry filling
        col = (n.y > 0.7 ? vec3(0.76, 0.21, 0.27) : vec3(0.89, 0.63, 0.28)) * sunTint;
    } else if (k == 90) { // Parking lot asphalt grey slab
        float dash = step(0.65, fract(P.z * 0.8));
        float line = smoothstep(0.06, 0.02, abs(fract(P.x * 0.5) - 0.5)) * dash;
        col = mix(vec3(0.27, 0.29, 0.32), vec3(0.96, 0.86, 0.28), line) * sunTint;
    } else if (k == 91) { // Bright golden trophy / grant scroll
        col = mix(vec3(0.86, 0.58, 0.08), vec3(1.18, 0.92, 0.26), lit) + 0.45 * spec;
    } else if (k == 92) { // Cream cushion / padded belly pad
        col = vec3(0.96, 0.88, 0.72) * sunTint;
    } else if (k == 93) { // Red warning / cross mark
        col = vec3(0.94, 0.16, 0.18) * sunTint;
    } else if (k == 94) { // Bunting / festive green pennant
        col = vec3(0.19, 0.68, 0.48) * sunTint;
    } else if (k == 95) { // Parchment scroll / lab note
        col = vec3(0.98, 0.94, 0.82) * sunTint;
    }
}
"""


# ---------------------------------------------------------------------------
# Helpers & Reusable Props
# ---------------------------------------------------------------------------
def _smoothstep(a, b, x):
    u = sat((x - a) / max(1e-6, b - a))
    return u * u * (3 - 2 * u)


def draw_trophy(m, pos, scale=1.0, R=eye3):
    """Golden Cube Trophy on a small stepped brass base."""
    s = scale
    m.box(pos + R @ V(0, 0.10 * s, 0), (0.48 * s, 0.20 * s, 0.48 * s), 48, R=R)
    m.rod(pos + R @ V(0, 0.20 * s, 0), pos + R @ V(0, 0.42 * s, 0), 0.07 * s, 48, n=10)
    m.box(pos + R @ V(0, 0.68 * s, 0), (0.44 * s, 0.44 * s, 0.44 * s), 91, R=R @ rot(0.35))
    # Tiny sculpted corners accent
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.ball(pos + R @ V(0.18 * sx * s, 0.88 * s, 0.18 * sz * s), 0.04 * s, 91, n=8, m=6)


def draw_pie(m, pos, scale=1.0, missing_slice=False):
    s = scale
    m.shape(pos, [0.34 * s, 0.42 * s, 0.44 * s, 0.01], [0, 0.14 * s, 0.19 * s, 0.20 * s], 89, n=18)
    m.ball(pos + V(0, 0.18 * s, 0), (0.36 * s, 0.08 * s, 0.36 * s), 89, n=14, m=8)
    if missing_slice:
        # Show crumbs beside the plate where "Rectangle" ate a slice
        for dx, dz in [(0.34, 0.18), (0.42, 0.04), (0.28, -0.22)]:
            m.ball(pos + V(dx * s, 0.03 * s, dz * s), 0.05 * s, 89, n=8, m=6)


def draw_grant_scroll(m, pos, R=eye3):
    m.rod(pos + R @ V(-0.26, 0, 0), pos + R @ V(0.26, 0, 0), 0.085, 95, n=12)
    for sx in (-1, 1):
        m.rod(pos + R @ V(sx * 0.26, 0, 0), pos + R @ V(sx * 0.31, 0, 0), 0.095, 91, n=12)
    m.ball(pos, (0.08, 0.10, 0.10), 93, n=10, m=8)


def draw_gear(m, center, radius, teeth, angle, axis="z", mat=48):
    R = rot(angle) if axis == "y" else (tilt(pi / 2) @ rot(angle) if axis == "z" else roll(pi / 2) @ rot(angle))
    m.shape(center, [radius * 0.86, radius * 0.86, 0.01], [-0.07, 0.07, 0.08], mat, R=R, n=20)
    m.shape(center, [radius * 0.26, radius * 0.26], [-0.11, 0.11], 88, R=R, n=12)
    for i in range(teeth):
        a = angle + 2 * pi * i / teeth
        if axis == "z":
            p = center + V(cos(a) * radius, sin(a) * radius, 0)
            m.box(p, (0.14, 0.12, 0.13), mat, R=roll(a))
        else:
            p = center + V(0, sin(a) * radius, cos(a) * radius)
            m.box(p, (0.13, 0.12, 0.14), mat, R=tilt(a))


def draw_square_machine(m, base, crank_angle=0.0, hatch_open=0.0, belt_offset=0.0, wobble=0.0, n_cubes=0, dry=0.0):
    """Chunky comedic 'Square-Exit' stamping machine at `base` (around x=7.6, z=-1.6)."""
    W = rot(0.0) @ roll(wobble)
    o = base
    # Heavy legs
    for sx in (-1.2, 1.2):
        for sz in (-0.85, 0.85):
            m.box(o + W @ V(sx, 0.45, sz), (0.28, 0.90, 0.28), 88, R=W)
    # Main iron boiler body
    m.box(o + W @ V(0, 1.75, 0), (2.7, 1.85, 1.95), 88, R=W)
    # Brass trim frame bands
    for sy in (0.92, 2.58):
        m.box(o + W @ V(0, sy, 0), (2.82, 0.16, 2.08), 48, R=W)
    # Hopper on top
    m.shape(o + W @ V(-0.4, 2.68, 0), [0.42, 0.85, 0.90], [0, 0.72, 0.82], 48, R=W, n=4)
    # Smokestack
    m.rod(o + W @ V(0.8, 2.65, -0.45), o + W @ V(0.8, 4.10, -0.45), 0.22, 88, n=12)
    m.rod(o + W @ V(0.8, 3.98, -0.45), o + W @ V(0.8, 4.22, -0.45), 0.30, 48, n=12)

    # Spinning gears on front face
    draw_gear(m, o + W @ V(-0.62, 1.82, 1.04), 0.46, 8, crank_angle, axis="z", mat=48)
    draw_gear(m, o + W @ V(0.28, 1.38, 1.04), 0.34, 7, -crank_angle * 1.25, axis="z", mat=48)

    # Crank wheel on left side (-X)
    cx = o + W @ V(-1.52, 1.65, 0.55)
    m.rod(o + W @ V(-1.32, 1.65, 0.55), cx, 0.08, 48, n=10)
    arm_end = cx + V(0, 0.52 * sin(crank_angle), 0.52 * cos(crank_angle))
    m.rod(cx, arm_end, 0.07, 48, n=10)
    m.rod(arm_end, arm_end + V(-0.34, 0, 0), 0.075, 44, n=10)

    # Square exit hatch on right side (+X) facing Bristle
    hatch_pos = o + W @ V(1.36, 1.98, 0.0)
    m.box(hatch_pos, (0.28, 1.18, 1.18), 48, R=W)  # chute collar
    m.box(hatch_pos + W @ V(0.08, 0, 0), (0.14, 0.90, 0.90), 35, R=W)  # dark opening inside
    # Hinged hatch door swinging upward-outward
    hinge = hatch_pos + W @ V(0.18, 0.52, 0.0)
    HR = W @ roll(-hatch_open * 1.95)
    m.box(hinge + HR @ V(0.05, -0.52, 0.0), (0.10, 1.06, 1.06), 48, R=HR)
    m.ball(hinge + HR @ V(0.16, -0.82, 0.0), 0.09, 93, n=10, m=8)

    # Conveyor belt running right (+X) beneath hatch
    belt_c = o + V(2.95, 0.85, 0.0)
    m.box(belt_c, (3.25, 0.18, 1.05), 35)
    for rx in (1.45, 2.95, 4.45):
        m.rod(o + V(rx, 0.72, -0.58), o + V(rx, 0.72, 0.58), 0.14, 48, n=10)
        m.box(o + V(rx, 0.36, 0.0), (0.16, 0.72, 1.02), 88)

    # Moving clay cubes along the conveyor belt
    cube_mat = 81 if dry > 0.5 else 80
    for i in range(n_cubes):
        u = ((i * 0.56 + belt_offset) % 3.0)
        px = 1.55 + u
        pz = 0.22 * sin(i * 2.1)
        m.box(o + V(px, 1.14, pz), (0.38, 0.38, 0.38), cube_mat, R=rot(0.15 * (i % 3)))

    # Small square-stencil display sign above chute
    m.box(o + W @ V(0.0, 3.08, 0.98), (1.35, 0.55, 0.10), 48, R=W)
    m.box(o + W @ V(0.0, 3.08, 1.04), (0.32, 0.32, 0.06), 93, R=W)


def draw_spectacles(m, head, H):
    """Big round professor glasses sitting right across the nose bridge."""
    for sx in (-0.145, 0.145):
        c = head + H @ V(sx, 0.01, 0.45)
        for j in range(12):
            a0 = 2 * pi * j / 12
            a1 = 2 * pi * (j + 1) / 12
            p0 = c + H @ V(0.11 * cos(a0), 0.11 * sin(a0), 0.0)
            p1 = c + H @ V(0.11 * cos(a1), 0.11 * sin(a1), 0.0)
            m.rod(p0, p1, 0.018, 48, n=6)
    m.rod(head + H @ V(-0.04, 0.01, 0.46), head + H @ V(0.04, 0.01, 0.46), 0.016, 48, n=6)


def draw_bunting(m, a, b, droop=0.8, count=11):
    for i in range(count):
        f0 = i / count
        f1 = (i + 1) / count
        p0 = lerp(a, b, f0) - up * droop * 4 * f0 * (1 - f0)
        p1 = lerp(a, b, f1) - up * droop * 4 * f1 * (1 - f1)
        m.rod(p0, p1, 0.025, 35, n=6)
        mid = (p0 + p1) * 0.5 - up * 0.24
        mat = 93 if i % 3 == 0 else (91 if i % 3 == 1 else 94)
        m.ball(mid, (0.14, 0.22, 0.04), mat, n=6, m=4)


def draw_demo_sock(m, origin, push=0.0, bulge=0.0, squeeze=0.0):
    """Balloon filled with pink dough inside a striped stretchy sock & tight gold bands."""
    y = origin[1]
    x0 = origin[0] - 1.35
    # Continuous inner balloon/sock core rod so segments read as one connected stretchy tube
    m.rod(V(x0 - 0.15 + push * 0.30, y + 0.36, origin[2]), V(x0 + 2.55 + push * 0.42, y + 0.36, origin[2]), 0.24, 83, n=14)
    for i in range(7):
        px = x0 + i * 0.42 + push * 0.35
        is_band = (i in (1, 3, 5))
        if is_band:
            rad = 0.28 - 0.08 * squeeze
            # Tight golden elastic ring
            m.shape(V(px, y + 0.36, origin[2]), [rad + 0.08, rad + 0.08], [-0.075, 0.075], 85, R=roll(pi / 2), n=16)
        else:
            # Soft bulging sock section
            r = 0.31 + 0.14 * bulge
            sq = 0.86 if squeeze > 0.35 else 1.0
            m.ball(V(px, y + 0.36, origin[2]), (0.31, r * sq, r), 84, n=16, m=10)
    # Pink dough poking out the open balloon end
    dough_x = origin[0] + 1.30 + push * 0.52
    if squeeze > 0.45:
        m.box(V(dough_x, y + 0.36, origin[2]), (0.48, 0.48, 0.48), 82, R=rot(0.18 * squeeze))
    else:
        m.ball(V(dough_x, y + 0.36, origin[2]), (0.30, 0.26, 0.28), 82, n=14, m=10)
    # Red tied balloon knot at the back end
    m.ball(V(x0 - 0.28 + push * 0.30, y + 0.36, origin[2]), (0.30, 0.28, 0.28), 83, n=14, m=10)
    m.ball(V(x0 - 0.62 + push * 0.30, y + 0.36, origin[2]), (0.10, 0.10, 0.10), 83, n=10, m=6)


# ---------------------------------------------------------------------------
# Static World (Town Hall, Pie Shop, Fair Plaza, Eucalyptus Trees, Hills)
# ---------------------------------------------------------------------------
def world(m):
    axis = np.linspace(-70, 70, 95)
    terrain(m, axis, axis, lambda x, z: 0.0)

    # Warm sandstone Town Hall centerpiece at back (-Z)
    hall = V(-1.5, 0, -10.5)
    house(m, hall, w=9.2, h=7.2, c=0.55, shop=False)
    # Grand Town Hall columns + awning sign
    for cx in (-4.8, -2.1, 0.7, 3.4):
        m.rod(V(cx, 0, -6.1), V(cx, 4.9, -6.1), 0.28, 31, n=12)
        m.box(V(cx, 0.22, -6.1), (0.72, 0.44, 0.72), 31)
    m.box(V(-0.7, 5.2, -6.0), (9.0, 0.55, 1.15), 47)
    # Front Town Hall sign (material 50 = signs[1] = "ODDITIES FAIR")
    m.box(V(-0.7, 6.25, -5.85), (6.4, 1.35, 0.22), 48)
    m.box(V(-0.7, 6.25, -5.70), (6.05, 1.10, 0.10), 50)
    # Brass bell hanging under gable
    bell(m, V(-1.5, 8.85, -6.2), wool=False)

    # Pie Shop on the left (-X)
    shop = V(-11.2, 0, -4.6)
    house(m, shop, w=7.0, h=5.8, c=0.35, shop=True)
    # Pie Shop sign (material 51 = signs[2] = "PIE SHOP")
    m.box(V(-10.4, 4.95, -0.92), (5.2, 1.10, 0.20), 48)
    m.box(V(-10.4, 4.95, -0.78), (4.85, 0.88, 0.08), 51)
    # Pie display table in front of Pie Shop
    m.box(V(-6.2, 0.58, -1.2), (2.4, 1.16, 1.2), 44)
    m.box(V(-6.2, 1.18, -1.2), (2.55, 0.09, 1.32), 31)

    # Looming Parking Lot slab & post on far left (for stakes shot!)
    m.box(V(-13.8, 0.06, 2.5), (5.6, 0.12, 4.8), 90)
    m.rod(V(-11.4, 0, 1.1), V(-11.4, 3.25, 1.1), 0.10, 88, n=8)
    m.box(V(-11.4, 3.05, 1.1), (0.18, 1.0, 3.6), 35)
    m.box(V(-11.30, 3.05, 1.1), (0.08, 0.80, 3.35), 37)  # signs[0] = "PARKING LOT" (along Z)

    # Wooden fairground arch poles + bunting across the plaza
    for px, pz in [(-6.5, 4.2), (6.5, 4.2), (-6.5, -4.8), (11.2, -4.5)]:
        m.rod(V(px, 0, pz), V(px, 4.9, pz), 0.13, 44, n=10)
        lantern(m, V(px, 4.95, pz))
    draw_bunting(m, V(-6.5, 4.7, 4.2), V(6.5, 4.7, 4.2), droop=0.95, count=15)
    draw_bunting(m, V(-6.5, 4.7, -4.8), V(11.2, 4.7, -4.5), droop=1.0, count=17)

    # Museum pedestal (holds Golden Cube Trophy in Act 1, Bristle's Hat in Finale!)
    m.box(V(-1.1, 0.62, -1.5), (1.35, 1.24, 1.35), 31)
    m.box(V(-1.1, 1.28, -1.5), (1.52, 0.14, 1.52), 48)
    m.box(V(-1.1, 0.10, -1.5), (1.56, 0.20, 1.56), 48)

    # Science demo table placed in its own clear foreground-right zone (z=11.0, never clips Act 1!)
    m.box(V(0.6, 0.56, 11.0), (3.8, 1.12, 1.45), 44)
    m.box(V(0.6, 1.14, 11.0), (3.98, 0.10, 1.62), 31)

    # Eucalyptus-styled trees (using engine pine builder recolored warm sage-green in GLSL)
    rng = np.random.default_rng(2018)
    for i in range(44):
        ang = rng.uniform(0, 2 * pi)
        dist = rng.uniform(19, 38)
        x, z = cos(ang) * dist, sin(ang) * dist - 4.0
        if -14 < x < 16 and z > 10:
            continue
        pine(m, V(x, 0.0, z), rng.uniform(4.5, 9.5), i)
    for i, (x, z, h) in enumerate([(-16, -2, 6.2), (-15, -9, 7.0), (15, -5, 6.5), (14, -11, 7.4), (2, -18, 8.2)]):
        pine(m, V(x, 0, z), h, i + 10)
        bank(m, V(x, 0.06, z), (1.3, 0.4, 1.1))


# ---------------------------------------------------------------------------
# Camera Shots (9 dynamic, smooth shots covering 0.00s -> 81.40s)
# ---------------------------------------------------------------------------
s01_crash = Shot(
    "crash",
    0.0,
    [
        (0.0, (2.6, 2.75, 9.2), (-0.8, 2.2, -1.6), 52),
        (2.4, (2.4, 2.55, 8.2), (-0.8, 1.9, -0.8), 50),
        (5.5, (1.8, 2.25, 6.4), (-1.0, 1.55, -0.2), 48),
        (8.5, (1.5, 2.15, 6.0), (-1.0, 1.50, -0.2), 48),
    ],
    light="dusk",
    shadow=((0, 0, -2), 20),
    sd=0.28,
    fast=((0.0, 1.8), (4.6, 6.4)),
)

s02_stakes = Shot(
    "stakes",
    8.5,
    [
        (8.5, (0.8, 4.3, 14.2), (-5.2, 2.1, -3.2), 54),
        (13.0, (-2.8, 3.4, 11.2), (-6.2, 1.9, -1.2), 52),
        (17.8, (-5.0, 2.6, 9.8), (-7.8, 1.8, -0.8), 50),
    ],
    light="dusk",
    shadow=((-4, 0, -3), 24),
    sd=0.35,
)

s03_dot = Shot(
    "dot",
    17.8,
    [
        (17.8, (-2.6, 2.3, 6.9), (-5.7, 1.65, -0.6), 48),
        (21.4, (-3.1, 2.2, 6.2), (-5.6, 1.65, -0.6), 46),
        (24.85, (-3.3, 2.25, 6.6), (-5.7, 1.65, -0.8), 47),
    ],
    light="dusk",
    shadow=((-6, 0, -1), 16),
    sd=0.28,
)

s04_bristle = Shot(
    "bristle",
    24.85,
    [
        (24.85, (12.8, 3.0, 9.6), (9.3, 1.9, -0.8), 52),
        (29.8, (11.8, 2.7, 9.2), (9.4, 1.85, -0.8), 50),
        (32.5, (6.4, 2.4, 6.8), (3.4, 1.65, -0.4), 48),
        (35.8, (5.2, 2.2, 6.0), (3.0, 1.60, -0.4), 46),
    ],
    light="noon",
    shadow=((6, 0, -1), 18),
    sd=0.30,
)

s05_overload = Shot(
    "overload",
    35.8,
    [
        (35.8, (11.8, 2.8, 7.6), (8.6, 1.85, -1.2), 50),
        (40.2, (13.6, 2.9, 6.9), (9.6, 1.85, -1.2), 52),
        (45.45, (14.4, 2.6, 6.4), (10.4, 1.75, -0.8), 48),
    ],
    light="noon",
    shadow=((9, 0, -1), 16),
    sd=0.30,
    fast=((38.0, 42.5),),
)

s06_hatch = Shot(
    "hatch",
    45.45,
    [
        (45.45, (12.8, 2.8, 6.8), (9.4, 2.4, -1.4), 46),
        (48.2, (12.5, 3.1, 6.6), (9.4, 2.75, -1.4), 48),
        (50.8, (13.2, 3.3, 7.4), (9.5, 2.95, -1.4), 52),
        (52.4, (12.8, 2.7, 7.0), (9.5, 2.15, -1.4), 50),
    ],
    light="noon",
    shadow=((9, 0, -1), 16),
    sd=0.25,
    fast=((47.5, 52.3),),
)

s06b_wait = Shot(
    "wait",
    52.4,
    [
        (52.4, (2.8, 2.25, 7.8), (2.8, 1.65, 1.2), 46),
        (53.55, (2.8, 2.15, 7.2), (2.8, 1.65, 1.2), 44),
    ],
    light="noon",
    shadow=((2.8, 0, 1.2), 12),
    sd=0.25,
)

s07_balloon = Shot(
    "balloon",
    53.55,
    [
        (53.55, (0.7, 2.75, 17.8), (0.6, 1.65, 10.6), 48),
        (57.8, (0.7, 2.65, 16.9), (0.6, 1.65, 10.6), 46),
        (61.9, (0.8, 2.55, 16.4), (0.7, 1.65, 10.6), 45),
    ],
    light="dawn",
    shadow=((0.6, 0, 10.6), 12),
    sd=0.28,
)

s08_science = Shot(
    "science",
    61.9,
    [
        (61.9, (0.2, 3.1, 21.4), (0.0, 2.15, 10.8), 54),
        (67.2, (0.2, 2.9, 20.8), (0.1, 2.15, 10.8), 52),
        (72.85, (0.6, 2.8, 20.6), (0.3, 2.15, 10.8), 52),
    ],
    light="dawn",
    shadow=((0.6, 0, 10.8), 14),
    sd=0.32,
)

s09_finale = Shot(
    "finale",
    72.85,
    [
        (72.85, (-2.8, 2.9, 9.6), (-3.8, 1.9, -1.2), 50),
        (75.5, (2.5, 2.6, 7.2), (-1.1, 1.85, -1.5), 48),
        (79.0, (-3.6, 2.5, 6.9), (-0.7, 1.6, -0.3), 48),
        (81.4, (-3.4, 2.4, 6.5), (-0.7, 1.6, -0.3), 47),
    ],
    light="dusk",
    shadow=((-1, 0, -1), 18),
    sd=0.32,
    fast=((76.6, 79.4),),
)


# ---------------------------------------------------------------------------
# Frame Animation
# ---------------------------------------------------------------------------
def animate(m, t):
    # Subtle festive dust/pollen motes drifting gently
    m.air.snow(m.eye, t, count=80, span=14)

    # Trophy default position on pedestal
    ped_top = V(-1.1, 1.35, -1.5)
    trophy_drawn = False

    # ── Shot 1: Willa Cannonball & Trophy Catch (0.0 -> 8.5s) ──────────────
    if t < 8.5:
        # Cannonball entrance burst at 0.22s "DHAAM!"
        if 0.15 < t < 1.8:
            m.uniforms["flash"] = 1.6 * exp_decay(t - 0.22, 0.28) if t >= 0.22 else 0.0
            m.uniforms["burst"] = V(-0.9, 1.4, 0.6)
            m.air.powder(V(-0.9, 0.9, 0.6), sat((t - 0.22) * 0.7), 1.9)

        # Willa arcs faster into view right after DHAAM (visible by 1.2s!)
        if t < 4.5:
            u = sat((t - 0.12) / 1.95)
            wx = 2.6 * (1 - u) + (-1.0) * u
            wz = 1.1 * (1 - u) + 0.15 * u
            wy = 1.95 * 4 * u * (1 - u)
            face = "surprised" if t < 1.6 else "determined"
            if t < 2.07:
                # Mid-air tucked cannonball spin! (unplanted feet so contact check ignores airborne arc)
                spin = u * 2.2 * pi
                m.ball(V(wx, wy + 0.85, wz), (0.62, 0.62, 0.68), 92, R=roll(spin), n=16, m=10)
                air_feet = ((V(wx - 0.18, wy + 0.12, wz), None), (V(wx + 0.18, wy + 0.12, wz), None))
                h, H = pose(m, t, willa, V(wx, wy, wz), yaw=-0.6, lean=0.45 * sin(spin), feet=air_feet, id="willa_air", expression=face)
            else:
                h, H = pose(m, t, willa, V(-1.0, 0, 0.15), yaw=-0.2, nod=-0.2, id="willa_s1", expression=face)
        else:
            # Padded belly catch pose!
            catch = _smoothstep(5.4, 6.7, t)
            h, H = pose(
                m,
                t,
                willa,
                V(-1.0, 0, 0.15),
                yaw=-0.1,
                lean=-0.28 * catch,
                nod=0.18 * catch,
                hands=(V(-1.35, 1.05 + 0.15 * catch, 0.78), V(-0.65, 1.05 + 0.15 * catch, 0.78)),
                id="willa_s1",
                expression="smile" if t > 6.8 else "determined",
            )
            # Padded belly cushion strapped to front
            m.ball(V(-1.0, 0.96, 0.56), (0.48, 0.36, 0.30), 92, n=14, m=10)

        # Falling trophy catches cleanly on Willa's padded belly around 6.7s
        if t < 4.9:
            wob = 0.08 * sin(t * 9.0) * _smoothstep(0.2, 1.0, t)
            draw_trophy(m, ped_top, 1.0, rot(0.2) @ roll(wob))
        elif t < 6.75:
            u = sat((t - 4.9) / 1.85)
            tp = lerp(ped_top, V(-1.0, 1.12, 0.68), u) + V(0, 1.05 * 4 * u * (1 - u), 0)
            draw_trophy(m, tp, 1.0, roll(u * 2.1 * pi))
        else:
            bounce = 0.14 * abs(sin((t - 6.75) * 8.0)) * exp_decay(t - 6.75, 0.6)
            draw_trophy(m, V(-1.0, 1.16 + bounce, 0.68), 1.0, rot(0.15))
        trophy_drawn = True

        # Crowd watching in background
        pose(m, t, mayor, V(-4.2, 0, -2.5), yaw=0.7, id="mayor_s1", expression="surprised" if t < 3 else "neutral")
        pose(m, t, crowd1, V(2.4, 0, -3.1), yaw=-0.6, id="c1_s1", expression="surprised")
        pose(m, t, crowd2, V(3.8, 0, -2.3), yaw=-0.8, id="c2_s1", expression="smile")

    # ── Shot 2: Stakes — Fair closing, Grant, Parking Lot (8.5 -> 17.8s) ───
    elif t < 17.8:
        # Mayor stands cleanly in front of Pie Shop table pointing toward parking lot sign
        pt = _smoothstep(12.3, 15.2, t)
        h_m, H_m = pose(
            m,
            t,
            mayor,
            V(-5.4, 0, 0.6),
            yaw=0.35 - 0.75 * pt,
            turn=turn(t, 12.2, 14.5, 0.2, -0.5),
            hands=(V(-6.05, 1.45, 0.95), V(-4.75, 1.62 + 0.28 * pt, 0.95)),
            id="mayor_s2",
            expression="sad" if t > 13.0 else "neutral",
        )
        draw_grant_scroll(m, V(-4.72, 1.69 + 0.28 * pt, 1.02), rot(0.25))
        pose(m, t, willa, V(-1.1, 0, -0.1), yaw=-0.35, id="willa_s2", expression="determined")
        draw_trophy(m, ped_top, 1.0)
        trophy_drawn = True
        pose(m, t, crowd1, V(-3.8, 0, -3.2), yaw=0.1, id="c1_s2", expression="sad" if t > 14 else "neutral")
        pose(m, t, crowd2, V(-8.2, 0, -2.6), yaw=0.4, id="c2_s2", expression="sad")
        # Pies sitting safely on Pie Shop table (for now!)
        draw_pie(m, V(-6.5, 1.24, -1.2), 1.0)
        draw_pie(m, V(-5.8, 1.24, -1.1), 0.85)

    # ── Shot 3: Dot Dingo's Pie Joke (17.8 -> 24.85s) ──────────────────────
    elif t < 24.85:
        laugh = gesture(t, 22.8, 24.6)
        pose(
            m,
            t,
            dot,
            V(-6.1, 0, -0.2),
            yaw=0.55,
            nod=0.15 * sin(t * 7.0) * laugh,
            hands=(V(-6.65, 1.38 + 0.25 * laugh, 0.3), V(-5.45, 1.42, 0.2)),
            id="dot_s3",
            expression="blink" if 19.6 < t < 19.8 else "smile",
        )
        draw_pie(m, V(-6.15, 1.24, -1.15), 1.15, missing_slice=True)
        # Giant comedic wooden "RECTANGLE" floating prop joke at 20.86-24.84s
        if 20.8 < t < 24.85:
            pop = _smoothstep(20.8, 21.3, t)
            m.box(V(-4.9, 1.95 * pop, -0.9), (0.65 * pop, 0.95 * pop, 0.22 * pop), 93, R=rot(0.35 + 0.12 * sin(t * 5)))
            m.box(V(-4.9, 1.95 * pop, -0.77), (0.48 * pop, 0.72 * pop, 0.06 * pop), 91, R=rot(0.35 + 0.12 * sin(t * 5)))
        pose(m, t, crowd3, V(-8.0, 0, -1.9), yaw=0.7, id="c3_s3", expression="smile")

    # ── Shot 4: Professor Bristle & Square Machine vs Willa (24.85 -> 35.8s)
    elif t < 35.8:
        base = V(7.6, 0, -1.4)
        crank_a = (t - 29.0) * 2.2 if t > 29.5 else 0.0
        n_c = 1 if t > 30.2 else 0
        draw_square_machine(m, base, crank_angle=crank_a, hatch_open=0.0, belt_offset=(t - 29.5) * 0.4, n_cubes=n_c)

        # Bristle walks in proudly and stands beside the machine
        bw_t = sat((t - 24.9) / 2.6)
        bx = lerp(11.6, 9.65, bw_t)
        if t < 27.6:
            hb, Hb = walk(m, t - 24.9, bristle, V(11.6, 0, -0.2), yaw=-1.55, stride=0.55, cadence=2.0, id="bristle_walk")
        else:
            hb, Hb = pose(
                m,
                t,
                bristle,
                V(9.65, 0, -0.2),
                yaw=-0.35,
                nod=0.12 * gesture(t, 29.5, 31.8),
                hands=(V(9.05, 1.45, 0.1), V(10.1, 1.65 + 0.25 * gesture(t, 29.5, 31.8), 0.1)),
                id="bristle_s4",
                expression="smile" if t > 30.2 else "determined",
            )
        draw_spectacles(m, hb, Hb)

        # Willa standing sheepishly holding her tiny round clay ball (32.5 -> 35.8s)
        pose(
            m,
            t,
            willa,
            V(3.0, 0, -0.35),
            yaw=0.35,
            nod=-0.16 * _smoothstep(32.5, 34.0, t),
            hands=(V(2.5, 1.28, 0.15), V(3.35, 1.38, 0.25)),
            id="willa_s4",
            expression="sad" if t > 32.8 else "neutral",
        )
        m.ball(V(3.38, 1.44, 0.30), 0.18, 80, n=14, m=10)

    # ── Shot 5: Machine Overload & Assistant Fanning (35.8 -> 45.45s) ─────
    elif t < 45.45:
        base = V(7.6, 0, -1.4)
        speed = 2.0 + 7.5 * _smoothstep(36.0, 41.2, t)
        crank_a = (t - 35.8) * speed
        wob = 0.045 * sin(t * 28.0) * _smoothstep(41.0, 42.5, t)
        n_c = 1 if t < 38.6 else (6 if t < 39.8 else 12)
        dry = _smoothstep(43.8, 45.2, t)
        draw_square_machine(
            m,
            base,
            crank_angle=crank_a,
            hatch_open=0.0,
            belt_offset=(t - 35.8) * (0.6 + 1.4 * _smoothstep(37.5, 41.0, t)),
            wobble=wob,
            n_cubes=n_c,
            dry=dry,
        )
        # Steam puffs from boiler stack when gears shriek!
        if t > 41.0:
            m.air.smoke(base + V(0.8, 4.3, -0.45), t, r=0.65)
            m.air.smoke(base + V(0.8, 5.1, -0.45), t + 0.35, r=0.9)

        # Bristle cranking furiously at left side of machine
        hb, Hb = pose(
            m,
            t,
            bristle,
            V(6.0, 0, -0.8),
            yaw=0.6,
            lean=0.14 * sin(crank_a * 0.5),
            hands=(V(6.05, 1.65 + 0.35 * sin(crank_a), -0.8 + 0.35 * cos(crank_a)), V(5.55, 1.35, -0.35)),
            id="bristle_s5",
            expression="determined" if t < 41.2 else "surprised",
        )
        draw_spectacles(m, hb, Hb)

        # Assistant frantically waving a big wooden hand fan at drying clay!
        fan = sin(t * 14.0) * _smoothstep(42.3, 43.0, t)
        pose(
            m,
            t,
            asst,
            V(11.3, 0, -0.2),
            yaw=-1.2,
            nod=0.08 * fan,
            hands=(V(10.80, 1.55 + 0.18 * fan, -0.55), V(11.55, 1.25, 0.1)),
            id="asst_s5",
            expression="surprised" if t > 42.3 else "determined",
        )
        # Handle + wooden paddle fan attached right to assistant's hand
        hand_p = V(10.80, 1.55 + 0.18 * fan, -0.55)
        paddle_p = V(10.35, 1.76 + 0.22 * fan, -0.82)
        m.rod(hand_p, paddle_p, 0.04, 44, n=8)
        m.box(paddle_p, (0.62, 0.44, 0.06), 44, R=roll(0.35 * fan) @ rot(-0.6))

    # ── Shot 6: Hatch Opens -> Cube Tower Collapses on Bristle (45.45 -> 52.4s)
    elif t < 52.4:
        base = V(7.6, 0, -1.4)
        hatch_open = _smoothstep(46.2, 47.3, t)
        draw_square_machine(m, base, crank_angle=0.0, hatch_open=hatch_open, belt_offset=0.0, n_cubes=4, dry=1.0)

        collapse = _smoothstep(50.8, 51.9, t)
        sway = 0.22 * sin(t * 11.0) * _smoothstep(48.8, 50.8, t)
        squish = _smoothstep(51.4, 52.1, t)
        # Bristle standing directly under the hatch chute (keep feet planted at y=0, drop torso with nod/lean/bob)
        hb, Hb = pose(
            m,
            t,
            bristle,
            V(9.55, 0.0, -1.4),
            yaw=0.2,
            bob=-0.28 * squish,
            lean=0.20 * squish,
            nod=-0.25 * _smoothstep(47.3, 48.3, t) + 0.45 * squish,
            hands=(V(9.05, 1.65 - 0.35 * squish, -0.95), V(10.05, 1.65 - 0.35 * squish, -0.95)),
            id="bristle_s6",
            expression="smile" if t < 47.4 else "surprised",
        )
        draw_spectacles(m, hb, Hb)

        # Towering avalanche of 12 dry clay cubes stacking onto Bristle's hat!
        if t > 47.4:
            for i in range(12):
                ti = 47.5 + i * 0.24
                if t < ti:
                    continue
                drop = sat((t - ti) / 0.32)
                if collapse < 0.05:
                    # Stack higher and higher directly above Bristle's hat
                    y_target = 2.65 + i * 0.36
                    y = lerp(2.25, y_target, drop)
                    x = lerp(8.9, 9.55 + sway * (i * 0.14), drop)
                    z = -1.4 + 0.05 * sin(i * 1.7)
                    R = rot(0.14 * i) @ roll(sway * (i * 0.06))
                else:
                    # Tower crashes right over Bristle!
                    ang = i * 2.1
                    r = 0.25 + 0.72 * (i / 11.0)
                    y = lerp(2.65 + i * 0.34, 0.22 + (i % 3) * 0.34, collapse)
                    x = lerp(9.55 + sway * (i * 0.14), 9.55 + cos(ang) * r, collapse)
                    z = lerp(-1.4, -1.4 + sin(ang) * r, collapse)
                    R = rot(ang + collapse * 1.4) @ tilt(collapse * 0.8)
                m.box(V(x, y, z), (0.37, 0.37, 0.37), 81, R=R)

        # Big dusty impact puff on collapse!
        if 51.3 < t < 52.4:
            m.air.powder(V(9.55, 0.75, -1.4), sat((t - 51.3) * 0.85), 2.1)

    # ── Shot 6b: "Ruko kya?" — Willa blinks in surprise (52.4 -> 53.55s) ───
    elif t < 53.55:
        pose(
            m,
            t,
            willa,
            V(2.8, 0, 1.2),
            yaw=0.0,
            nod=0.08,
            hands=(V(2.35, 1.25, 1.5), V(3.22, 1.82, 1.6)),
            id="willa_s6b",
            expression="blink" if 52.55 < t < 52.72 else "surprised",
        )

    # ── Shot 7: Balloon + Dough + Stretchy Sock Demo (53.55 -> 61.9s) ──────
    elif t < 61.9:
        push = _smoothstep(54.2, 57.6, t)
        bulge = _smoothstep(58.15, 59.4, t)
        squeeze = _smoothstep(59.7, 61.3, t)
        draw_demo_sock(m, V(0.6, 1.19, 11.0), push=push, bulge=bulge, squeeze=squeeze)
        pose(
            m,
            t,
            willa,
            V(0.6, 0, 9.5),
            yaw=0.0,
            nod=0.14 * push,
            hands=(V(-0.6 + push * 0.55, 1.52, 10.65), V(1.75, 1.48, 10.65)),
            id="willa_s7",
            expression="determined" if t < 59.7 else "smile",
        )

    # ── Shot 8: 2018 Study — Variable-Stiffness Intestine Tube (61.9 -> 72.85s)
    elif t < 72.85:
        draw_demo_sock(m, V(0.6, 1.19, 11.0), push=1.0, bulge=1.0, squeeze=1.0)
        pose(
            m,
            t,
            willa,
            V(-1.7, 0, 10.0),
            yaw=0.55,
            hands=(V(-1.1, 1.78, 10.45), V(-2.1, 1.35, 10.3)),
            id="willa_s8",
            expression="smile",
        )
        # Stylized hovering intestinal stiffness diagram above the table
        pulse = 0.5 + 0.5 * sin(t * 5.0)
        for i in range(6):
            tx = -0.55 + i * 0.52
            stiff = (i % 2 == 1)
            r = (0.28 if stiff else 0.34 + 0.08 * pulse)
            m.shape(
                V(tx, 2.80, 11.0),
                [r, r],
                [-0.23, 0.23],
                87 if stiff else 86,
                R=roll(pi / 2),
                n=16,
            )
        # Waste morphing sphere -> solid rounded cube exiting a ROUND ring!
        exit_u = sat((t - 68.7) / 2.2)
        wx = lerp(-0.45, 2.55, exit_u)
        if exit_u < 0.55:
            m.ball(V(wx, 2.80, 11.42), 0.22, 80, n=12, m=10)
        else:
            m.box(V(wx, 2.80, 11.42), (0.38, 0.38, 0.38), 81, R=rot(exit_u * 2.5))
        # Red crossed-out square warning badge ("NOT square exit!")
        if t > 70.6:
            cx, cy, cz = 2.55, 3.62, 11.0
            m.box(V(cx, cy, cz), (0.58, 0.58, 0.06), 31)
            m.rod(V(cx - 0.28, cy - 0.28, cz + 0.06), V(cx + 0.28, cy + 0.28, cz + 0.06), 0.045, 93, n=8)
            m.rod(V(cx - 0.28, cy + 0.28, cz + 0.06), V(cx + 0.28, cy - 0.28, cz + 0.06), 0.045, 93, n=8)

    # ── Shot 9: Finale — Grant Saved, Hat Exhibit, Belly Catch (72.85 -> 81.4s)
    else:
        # Mayor raises glowing grant scroll!
        cheer = gesture(t, 72.9, 76.0)
        pose(
            m,
            t,
            mayor,
            V(-4.1, 0, -2.0),
            yaw=0.4,
            hands=(V(-4.6, 1.38, -1.5), V(-3.55, 1.72 + 0.32 * cheer, -1.5)),
            id="mayor_s9",
            expression="smile",
        )
        draw_grant_scroll(m, V(-3.55, 1.80 + 0.32 * cheer, -1.45), rot(0.25))
        w1 = gesture(t, 73.1, 78.0)
        w2 = gesture(t, 73.4, 80.5)
        pose(m, t, crowd1, V(-5.9, 0, -3.2), yaw=0.45, hands=(V(-6.35, 1.38, -2.85), V(-5.45, 1.48 + 0.55 * w1, -2.85)), id="c1_s9", expression="smile")
        pose(m, t, crowd2, V(2.4, 0, -3.1), yaw=-0.55, hands=(V(1.95, 1.48 + 0.55 * w2, -2.75), V(2.85, 1.38, -2.75)), id="c2_s9", expression="smile")
        pose(m, t, dot, V(-6.4, 0, -1.1), yaw=0.75, id="dot_s9", expression="smile")

        # Exhibit Pedestal now displays Bristle's hat + cube tower!
        m.shape(ped_top, [0.46, 0.30, 0.28, 0.26], [0, 0.06, 0.08, 0.44], 35, n=18)
        for j in range(3):
            m.box(ped_top + V(0.03 * sin(j * 2), 0.62 + j * 0.34, 0), (0.32, 0.32, 0.32), 81, R=rot(0.25 * j))

        # Willa's triumphant second cannonball & belly landing ("trophy safe!")
        if t < 76.6:
            pose(m, t, willa, V(1.6, 0, 0.8), yaw=-0.35, id="willa_s9a", expression="smile")
            draw_trophy(m, V(1.6, 1.15, 1.3), 0.9)
        elif t < 78.55:
            u = sat((t - 76.6) / 1.95)
            wx = lerp(1.6, -0.5, u)
            wy = 2.6 * 4 * u * (1 - u)
            wz = lerp(0.8, 0.3, u)
            m.ball(V(wx, wy + 0.82, wz), (0.58, 0.58, 0.62), 92, R=roll(u * 2.0 * pi), n=14, m=10)
            air_feet = ((V(wx - 0.16, wy + 0.12, wz), None), (V(wx + 0.16, wy + 0.12, wz), None))
            pose(m, t, willa, V(wx, wy, wz), yaw=-0.1, feet=air_feet, id="willa_s9b", expression="surprised")
            draw_trophy(m, V(wx, wy + 1.35, wz + 0.35), 0.9)
        else:
            if t < 79.3:
                m.air.powder(V(-0.5, 0.45, 0.3), sat((t - 78.55) * 1.3), 1.45)
            bounce = 0.08 * sin((t - 78.55) * 9.0) * exp_decay(t - 78.55, 0.8)
            pose(
                m,
                t,
                willa,
                V(-0.5, 0.0, 0.3),
                yaw=0.0,
                bob=bounce,
                lean=-0.25,
                nod=0.1,
                hands=(V(-0.92, 1.25, 0.82), V(-0.08, 1.25, 0.82)),
                id="willa_s9c",
                expression="smile",
            )
            m.ball(V(-0.5, 0.88 + bounce, 0.70), (0.48, 0.34, 0.28), 92, n=14, m=10)
            draw_trophy(m, V(-0.5, 1.15 + bounce, 0.86), 1.0, rot(0.18))
        trophy_drawn = True

    if not trophy_drawn:
        draw_trophy(m, ped_top, 1.0)


def exp_decay(dt, tau):
    import math

    return math.exp(-max(0.0, dt) / max(1e-4, tau))


# ---------------------------------------------------------------------------
# Audio SFX Cues synced to spoken timestamps
# ---------------------------------------------------------------------------
cues = [
    (0.22, "thump"),
    (0.25, "rumble"),
    (2.45, "thump"),
    (4.95, "crack"),
    (6.75, "thump"),
    (6.95, "chime"),
    (12.30, "click"),
    (20.90, "chime"),
    (29.80, "click"),
    (30.25, "thump"),
    (36.30, "click"),
    (37.40, "click"),
    (38.10, "click"),
    (39.00, "click"),
    (40.10, "click"),
    (41.35, "rumble"),
    (41.80, "crack"),
    (42.80, "wind"),
    (46.50, "click"),
    (47.60, "thump"),
    (48.35, "thump"),
    (49.20, "thump"),
    (50.10, "thump"),
    (51.40, "rumble"),
    (51.90, "thump"),
    (52.45, "chime"),
    (58.25, "click"),
    (59.80, "click"),
    (68.80, "chime"),
    (72.95, "chime"),
    (74.80, "click"),
    (78.55, "thump"),
    (80.40, "chime"),
]

scene = Scene(
    length=81.4,
    fps=30,
    shots=[
        s01_crash,
        s02_stakes,
        s03_dot,
        s04_bristle,
        s05_overload,
        s06_hatch,
        s06b_wait,
        s07_balloon,
        s08_science,
        s09_finale,
    ],
    world=world,
    animate=animate,
    cast=(willa, mayor, dot, bristle, asst, crowd1, crowd2, crowd3),
    cues=cues,
    signs=("PARKING LOT", "ODDITIES FAIR", "PIE SHOP"),
    shader=SHADER,
    music=1,
)
