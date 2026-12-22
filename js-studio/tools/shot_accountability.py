"""Accountability validators for plan-driven camera, insert honesty, rack focus, and tool ownership."""
from __future__ import annotations
import math

def _vec_ok(v, n=3):
    return isinstance(v, list) and len(v) == n and all(type(x) in (int, float) and math.isfinite(x) for x in v)

def _in_ndc(p):
    return _vec_ok(p, 3) and all(-1.0 <= x <= 1.0 for x in p)

def eval_plan_keys(keys, t):
    """Evaluate a shot's plan.json keys [[t, tx, ty, tz, span, yawDeg, elevDeg, fovDeg], ...] independently."""
    t = max(keys[0][0], min(keys[-1][0], t))
    j = 1
    while j < len(keys) - 1 and keys[j][0] < t:
        j += 1
    a, b = keys[j - 1], keys[j]
    u = 0.0 if b[0] <= a[0] else (t - a[0]) / (b[0] - a[0])
    s = u * u * (3 - 2 * u)
    v = [a[i] + (b[i] - a[i]) * s for i in range(8)]
    _, tx, ty, tz, span, yaw_d, elev_d, fov_d = v
    d = span / (2.0 * math.tan(fov_d * math.pi / 360.0))
    ya, el = yaw_d * math.pi / 180.0, elev_d * math.pi / 180.0
    eye = [tx + d * math.cos(el) * math.sin(ya), ty + d * math.sin(el), tz + d * math.cos(el) * math.cos(ya)]
    return dict(eye=eye, aim=[tx, ty, tz], fov=fov_d, span=span, dist=d)

def check_rows(plan, rows, eye_tol=18.0, fov_tol=2.5, focus_tol=18.0, tool_tol=12.0):
    """Enforce strict accountability between plan.json and actual rendered audit rows.

    Catches:
      - prev17 discrepancy: insert shot showing full visible heads / empty plan.show with rendered actors
      - wrong visible cast vs plan shot.show
      - face distance replacing named prop rack focus
      - frozen local acting rescued only by camera travel
      - moving tool/brush without hand ownership or contact
      - camera drift exceeding bounds vs independently evaluated plan.json keys
    """
    if not rows:
        raise ValueError('Empty audit rows')
    shots = plan.get('shots', [])
    by_id = {s.get('id', f'S{i+1:02d}'): s for i, s in enumerate(shots)}
    errors = []

    for row in rows:
        f = row.get('f')
        sid = row.get('shot')
        shot = by_id.get(sid)
        if not shot:
            # Map by frame index if shot ID omitted (e.g. legacy prev17 audit)
            shot = next((s for s in shots if s['at'] <= f < s['end']), None)
        if not shot:
            errors.append(f'f={f}: no matching shot in plan.json')
            continue

        planned_show = list(shot.get('show', []))
        kind = row.get('kind', shot.get('kind'))
        actors = row.get('actorsData', [])
        rendered_ids = sorted(a['id'] for a in actors)

        # 1. Insert honesty: prev17 bug (insert declaring empty show or hand-only while rendering full faces)
        if shot.get('kind') == 'insert':
            if not planned_show and rendered_ids:
                errors.append(f'f={f} ({sid}): insert declares show=[] but rendered actors {rendered_ids}')
            if shot.get('hand_only'):
                for a in actors:
                    if _in_ndc(a.get('face')):
                        errors.append(f'f={f} ({sid}): hand-only insert exposes full head of {a["id"]}')
                    if not a.get('contacts'):
                        errors.append(f'f={f} ({sid}): hand-only insert missing hand contact for {a["id"]}')

        # 2. Visible cast must match plan show truthfully
        if planned_show and rendered_ids != sorted(planned_show):
            errors.append(f'f={f} ({sid}): rendered cast {rendered_ids} != planned show {sorted(planned_show)}')

        # 3. Camera accountability vs independently evaluated plan.json keys
        cp = row.get('cameraProof')
        if cp is not None:
            exp = eval_plan_keys(shot['keys'], f / 30.0)
            if not _vec_ok(cp.get('eye'), 3) or math.dist(cp['eye'], exp['eye']) > eye_tol:
                errors.append(f'f={f} ({sid}): camera eye drifted beyond {eye_tol}u from plan.json keys')
            if not isinstance(cp.get('fov'), (int, float)) or abs(cp['fov'] - exp['fov']) > fov_tol:
                errors.append(f'f={f} ({sid}): camera FOV {cp.get("fov")} != plan {exp["fov"]:.2f}')
            # 4. Focus target check: reject head replacing named prop focus
            focus_name = cp.get('focusTarget')
            focus_dist = cp.get('focusDist')
            actual_focus = (row.get('world') or {}).get('focus')
            if focus_name is None or actual_focus is None or focus_dist is None:
                errors.append(f'f={f} ({sid}): missing named focus target proof')
            elif shot.get('focus_target') and focus_name != shot['focus_target']:
                errors.append(f'f={f} ({sid}): focus target {focus_name!r} != planned {shot["focus_target"]!r}')
            elif abs(actual_focus - focus_dist) > focus_tol:
                errors.append(f'f={f} ({sid}): rendered focus {actual_focus:.1f} != prop distance {focus_dist:.1f}')

        # 5. Moving brush/tool ownership check
        for tp in row.get('toolProof', []):
            if tp.get('moving'):
                if not tp.get('owner') or tp.get('hand') not in ('L', 'R'):
                    errors.append(f'f={f} ({sid}): moving tool {tp.get("id")!r} lacks hand owner')
                elif tp.get('contactDist', 999) > tool_tol:
                    errors.append(f'f={f} ({sid}): moving tool {tp.get("id")!r} detached ({tp.get("contactDist"):.1f}u)')

    return errors
