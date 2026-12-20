"""Build full visual catalogue manifest with honest status counts, SFX synthesis audit & duplicate detection."""
import json
import subprocess
from collections import defaultdict
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CAT_DIR = ROOT / 'catalogue'

# Strictly verified ledger: ONLY assets visually inspected in Tests A-D or inspected catalogue thumbs!
PRODUCTION_READY_IDS = {
    # Cast tested in multi-frame episode renders A-D + silhouette sheet
    'GARRY', 'C001', 'C004', 'C005', 'C017', 'C023', 'C025', 'C030', 'C032', 'C033', 'C049', 'C053', 'C075',
    # Locations tested across full animated episodes A-D
    'L001', 'L003', 'L005', 'L023',
    # Props visually verified in Tests A-D (3D & 2D close crops)
    'PR001', 'PR002', 'PR006', 'PR017', 'PR018', 'PR026', 'PR028', 'PR051', 'PR053', 'PR058', 'PR061',
    'PR069', 'PR070', 'PR076', 'PR077', 'PR078', 'PR079', 'PR080', 'PR081', 'PR084', 'PR085',
    'PR101', 'PR107', 'PR119', 'PR121', 'PR126', 'PR277', 'PR278', 'PR280', 'PR285', 'PR286',
    # Hand poses verified in contact close-up crops
    'HP01', 'HP02', 'HP03', 'HP06', 'HP07', 'HP09', 'HP11', 'HP16',
    # Moves verified in Tests A-D
    'M001', 'M002', 'M003', 'M004', 'M005', 'M006', 'M007', 'M008', 'M009', 'M010', 'M011',
    # Expressions verified in Tests A-D
    'E01', 'E02', 'E03', 'E04', 'E05', 'E07', 'E08', 'E09', 'E10', 'E11', 'E12', 'E13', 'E14', 'E15', 'E16', 'E17', 'E24',
    # Effects verified in Tests A-D
    'FX003', 'FX006', 'FX008', 'FX019', 'FX021', 'FX030',
}

VISUALLY_VERIFIED_IDS = {
    # Cast visually inspected in cast_silhouettes.jpg
    'C007', 'C037', 'C059', 'C061', 'C085', 'C097', 'C116', 'C138',
}

# SFX IDs verified in Tests A-D loudnormed mixes (-14 LUFS / <= -1.3 dBTP)
VERIFIED_SFX_NAMES = {
    'bazaar_chatter', 'wrapper_crinkle', 'counter_tap', 'sachet_drop', 'step_stone',
    'card_slide', 'sub_drop', 'wooden_knock', 'bell_ting', 'distant_traffic',
    'engine_idle', 'cycle_chain', 'cycle_bell', 'auto_horn', 'cooker_whistle',
    'metal_clang', 'tea_pour', 'ceramic_clink', 'glass_tink', 'step_wood',
    'shoe_scuff', 'ledger_slam', 'pop_ui',
}


def dhash(path: Path) -> str:
    with Image.open(path) as im:
        g = im.convert('L').resize((9, 8), Image.Resampling.BILINEAR)
        arr = np.asarray(g)
        bits = (arr[:, 1:] > arr[:, :-1]).flatten()
        val = 0
        for b in bits:
            val = (val << 1) | int(b)
        return f'{val:016x}'


def main():
    subprocess.run(['node', str(ROOT / 'tools' / 'render_catalogue.mjs')], cwd=ROOT, check=True, timeout=320)
    js_man = json.loads((CAT_DIR / 'manifest_js.json').read_text(encoding='utf-8'))
    sfx_man = json.loads((ROOT / 'assets' / 'sfx' / 'sfx_manifest.json').read_text(encoding='utf-8'))

    for s in sfx_man:
        is_unique = s.get('synthesis_kind') == 'unique_synthesis'
        if s['name'] in VERIFIED_SFX_NAMES:
            st = 'PRODUCTION_READY'
        elif is_unique:
            st = 'IMPLEMENTED'
        else:
            st = 'PROTOTYPE'
        js_man['items'].append({
            'id': s['id'],
            'name': s['name'],
            'category': 'sfx',
            'group': s['category'],
            'audio': '../assets/sfx/' + s['file'],
            'duration_s': s['duration_s'],
            'peak_dbfs': s['peak_dbfs'],
            'synthesis_kind': s.get('synthesis_kind', 'parametric_variant'),
            'variant_of': s.get('variant_of'),
            'license': s['license'],
            'status': st,
            'compat': ['48kHz WAV', 'audio_pipeline.py'],
        })
    js_man['counts']['sfx'] = len(sfx_man)

    # Promote ONLY verified/inspected items that are already IMPLEMENTED (never promote PLANNED/PROTOTYPE!)
    for item in js_man['items']:
        if item['category'] != 'sfx' and item.get('status') == 'IMPLEMENTED':
            if item['id'] in PRODUCTION_READY_IDS:
                item['status'] = 'PRODUCTION_READY'
            elif item['id'] in VISUALLY_VERIFIED_IDS:
                item['status'] = 'VISUALLY_VERIFIED'

    # Verify every single thumbnail / audio file actually exists, compute honest status breakdown, and check duplicates
    missing = []
    status_by_cat = defaultdict(lambda: defaultdict(int))
    overall_status = defaultdict(int)
    per_cat_hashes = defaultdict(lambda: defaultdict(list))

    for item in js_man['items']:
        st = item.get('status', 'PLANNED')
        status_by_cat[item['category']][st] += 1
        overall_status[st] += 1
        if 'thumb' in item:
            p = CAT_DIR / item['thumb']
            if not p.is_file() or p.stat().st_size < 200:
                missing.append(item['id'])
            elif st != 'PLANNED':
                per_cat_hashes[item['category']][dhash(p)].append(item['id'])
        if 'audio' in item:
            p = (CAT_DIR / item['audio']).resolve()
            if not p.is_file() or p.stat().st_size < 200:
                missing.append(item['id'])

    if missing:
        raise SystemExit(f'BLOCKED: Missing rendered assets: {missing[:10]}')

    suspicious_dupes = {}
    for cat, hmap in per_cat_hashes.items():
        dups = [ids for ids in hmap.values() if len(ids) > 1]
        if dups:
            suspicious_dupes[cat] = dups[:10]

    js_man['status_summary'] = {
        'overall': dict(overall_status),
        'by_category': {k: dict(v) for k, v in status_by_cat.items()},
    }
    js_man['duplicate_audit'] = suspicious_dupes

    out = CAT_DIR / 'catalogue.json'
    out.write_text(json.dumps(js_man, indent=2), encoding='utf-8')
    print('Fail-closed tests:', json.dumps(js_man['fail_closed_tests']))
    print('Honest overall status:', json.dumps(js_man['status_summary']['overall']))
    print('Props status:', json.dumps(js_man['status_summary']['by_category'].get('props', {})))
    print('Locations status:', json.dumps(js_man['status_summary']['by_category'].get('locations', {})))
    print('SFX status:', json.dumps(js_man['status_summary']['by_category'].get('sfx', {})))
    print('Effects status:', json.dumps(js_man['status_summary']['by_category'].get('effects', {})))
    print('Duplicate visual hash clusters:', {k: len(v) for k, v in suspicious_dupes.items()})


if __name__ == '__main__':
    main()
