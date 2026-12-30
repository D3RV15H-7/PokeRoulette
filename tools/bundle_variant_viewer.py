"""Publish the viewer and its styles in the same document as its controls."""
import re
import sys
from pathlib import Path


def bundle_variant_viewer(html, directory):
    """Preserve the original execution order and fail if a required asset is missing."""
    for name in ('owner-default-artwork', 'cardcorpus-artwork', 'vintage-unlimited', 'zoom-variant-artwork'):
        path = directory / f'{name}.js'
        code = path.read_text(encoding='utf-8')
        if not code.strip() or re.search(r'</script\b', code, re.I):
            raise ValueError(f'Invalid viewer script: {path}')
        tag = rf'<script src="assets/variant-artwork/{re.escape(name)}\.js\?v=[^"]+"></script>'
        html, count = re.subn(tag, lambda _: f'<script data-viewer-module="{name}">\n{code}\n</script>', html)
        if count != 1:
            raise ValueError(f'Expected one script tag for {path}, got {count}')

    style = directory / 'zoom-variant-artwork.css'
    css = style.read_text(encoding='utf-8')
    if not css.strip() or re.search(r'</style\b', css, re.I):
        raise ValueError(f'Invalid viewer stylesheet: {style}')
    tag = r'<link rel="stylesheet" href="assets/variant-artwork/zoom-variant-artwork\.css\?v=[^"]+">'
    html, count = re.subn(tag, lambda _: f'<style data-viewer-module="zoom-style">\n{css}\n</style>', html)
    if count != 1:
        raise ValueError(f'Expected one stylesheet tag, got {count}')
    return html


if __name__ == '__main__':
    index = Path(sys.argv[1])
    index.write_text(bundle_variant_viewer(index.read_text(encoding='utf-8'), Path(sys.argv[2])), encoding='utf-8')
