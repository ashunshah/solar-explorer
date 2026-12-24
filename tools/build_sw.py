"""Writes sw.js, the service worker with the list of all files of the site.
Run it after every change:  python3 build_sw.py <site folder>"""
import hashlib, json, os, sys
site = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); files = {}
for d, dirs, names in os.walk(site):
    dirs[:] = sorted(x for x in dirs if not x.startswith('.') and x != 'tools')
    for n in sorted(names):
        f = os.path.relpath(os.path.join(d, n), site).replace(os.sep, '/')
        if n.startswith('.') or f in ('sw.js', 'README.md'): continue
        b = open(os.path.join(d, n), 'rb').read()
        files[f] = [hashlib.sha256(b).hexdigest()[:10], len(b)] + ([1] if f.rsplit('.', 1)[-1] in ('html', 'css', 'js', 'json', 'woff2') else [])
t = open(os.path.join(here, 'sw.template.js')).read()
open(os.path.join(site, 'sw.js'), 'w').write(t.replace('{/*FILES*/}', json.dumps(files, separators=(',', ':'))))
print(len(files), 'files,', round(sum(v[1] for v in files.values()) / 1e6, 1), 'MB; at start', round(sum(v[1] for v in files.values() if len(v) > 2) / 1e6, 1), 'MB')
