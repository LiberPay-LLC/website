"""Assemble the static homepage alongside the existing privacy policy build."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'frontend' / 'dist'
SITE = ROOT / 'liberpay-site'


def assemble():
    # Save the React entry point for the existing legal page before replacing it.
    legacy = (DIST / 'index.html').read_text(encoding='utf-8')
    if 'id="root"' not in legacy:
        raise RuntimeError('Run the frontend build before assembling the site.')
    privacy = DIST / 'privacy-policy'
    privacy.mkdir(parents=True, exist_ok=True)
    (privacy / 'index.html').write_text(legacy, encoding='utf-8')

    preview = DIST / 'test-site'
    preview.mkdir(parents=True, exist_ok=True)
    html = (SITE / 'index.html').read_text(encoding='utf-8')
    noindex = '<meta name="robots" content="noindex, nofollow" />'
    if html.count(noindex) != 1:
        raise RuntimeError('Expected one noindex directive in the test site source.')
    (preview / 'index.html').write_text(html, encoding='utf-8')
    shutil.copy2(SITE / 'favicon.ico', preview / 'favicon.ico')
    shutil.copytree(SITE / 'assets', preview / 'assets', dirs_exist_ok=True)

    homepage = html.replace(noindex, '<meta name="robots" content="index, follow" />\n  <link rel="canonical" href="https://liberpay.co/" />')
    (DIST / 'index.html').write_text(homepage, encoding='utf-8')
    shutil.copy2(SITE / 'favicon.ico', DIST / 'favicon.ico')
    # Existing hashed React assets remain available to the privacy policy.
    shutil.copytree(SITE / 'assets', DIST / 'assets', dirs_exist_ok=True)
    print('Published homepage, privacy policy, and noindex test site.')


if __name__ == '__main__':
    assemble()
