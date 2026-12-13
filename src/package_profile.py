"""Validate rendered SVGs and install them only in the profile checkout."""
from pathlib import Path
import re
import shutil
import sys
import xml.etree.ElementTree as ET


HERE = Path(__file__).resolve().parent
RENDER = HERE / 'profile-ready'


def profile_files():
    readme = RENDER / 'README.md'
    text = readme.read_text(encoding='utf-8')
    refs = set(re.findall(r'(?:srcset|src)="([^"]+)"', text))
    core = ['header', 'save', 'snake', 'bounce', 'flight', 'blocks']
    for name in core:
        for suffix in ['', '-night']:
            if f'assets/{name}{suffix}.svg' not in refs:
                raise ValueError(f'Missing image {name}{suffix}')
    files = {'README.md': readme}
    for ref in sorted(refs):
        if not re.fullmatch(r'assets/[a-z0-9-]+\.svg', ref):
            raise ValueError(ref)
        path = RENDER / ref
        svg = ET.parse(path).getroot()
        if not svg.tag.endswith('}svg') or any(
            e.tag.endswith(('}script', '}foreignObject')) for e in svg.iter()
        ):
            raise ValueError(ref)
        files[ref] = path
    for label in ['devicon', 'pixel-icons']:
        name = f'assets/LICENSE-{label}.txt'
        files[name] = RENDER / name
    return files


def update(files):
    root = Path.cwd().resolve()
    if HERE != root / '.github' / 'beautifier' / 'src':
        raise ValueError('Run --update only from a profile repository containing this engine')
    for name, src in files.items():
        dest = root / name
        if dest.is_symlink() or dest.parent.is_symlink():
            raise ValueError(name)
        dest.parent.mkdir(exist_ok=True)
        if not dest.exists() or dest.read_bytes() != src.read_bytes():
            shutil.copyfile(src, dest)


if __name__ == '__main__':
    output = profile_files()
    if sys.argv[1:] == ['--update']:
        update(output)
    elif sys.argv[1:]:
        raise SystemExit('Expected no arguments or --update')
    print('Validated', len(output), 'profile files')
