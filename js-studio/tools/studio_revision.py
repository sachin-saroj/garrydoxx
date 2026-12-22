"""Startup compatibility check. No network, installs or silent fallback."""
from pathlib import Path

REVISION = 'shot-life-1'
SKILL = 'garrydoxx-animation-studio'
DOCS = ('SKILL.md', 'references/v6-production.md', 'references/shot-life.md')

def verify(root, engine, packaged, home=None):
    if engine != 'garrydoxx-js-webgl-1':
        raise ValueError('Unsupported GarryDox renderer')
    requirements = {
        'acting.mjs': ('./physical.mjs', 'score.physical'),
        'physical.mjs': ('export function physical(',),
        'lived.mjs': ('export function dressSet(', 'export function observe('),
        'art.mjs': ('./lived.mjs', 'art.dress'),
        'cinema.mjs': ('observe(T,o,camera,binding,layers)',),
        'world.mjs': ('animateDetails',),
        'dimension.mjs': ('score.walk', 'proof.soles'),
    }
    for name, markers in requirements.items():
        path = root / 'character-v6' / name
        source = path.read_text(encoding='utf-8-sig')
        if name not in packaged or not all(m in source for m in markers):
            raise ValueError(f'Outdated V6 runtime or package list at {path}')
    from .shot_life import inspect_shot, verify as verify_life
    if not callable(inspect_shot) or not callable(verify_life):
        raise ValueError('Missing shot review')
    project = root.parent / '.agents' / 'skills' / SKILL
    def contents(folder):
        return {n:(folder/n).read_text(encoding='utf-8-sig') for n in DOCS}
    docs = contents(project)
    if REVISION not in docs['SKILL.md'] or 'shot-life.md' not in docs[DOCS[1]]:
        raise ValueError(f'Outdated project skill at {project}')
    count = 0
    for location in ('.agents/skills', '.gemini/antigravity/skills'):
        folder = (home or Path.home()) / location / SKILL
        if not folder.exists():
            continue  # Clean clones may only have the project skill.
        for name, text in contents(folder).items():
            if text != docs[name]:
                raise ValueError(f'Stale skill {folder/name}. Compare against {project/name} before continuing.')
        count += 1
    return f'V6 {REVISION} verified, project skill + {count} installed mirrors'
