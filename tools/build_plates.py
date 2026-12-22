# Plate boundaries for the Earth tab: joins the PB2002 steps into short lines, by how the plates move.
# Source: Peter Bird (2003), GeoJSON by Hugo Ahlenius/Nordpil, Open Data Commons Attribution License.
import json, sys
K = {'OSR': 0, 'CRB': 0, 'SUB': 1, 'OCB': 1, 'CCB': 1, 'OTF': 2, 'CTF': 2}; out = [[], [], []]; last = None
for f in json.load(open(sys.argv[1]))['features']:
    p = f['properties']; k = K[p['STEPCLASS'].strip(': *')]; a = [round(p['STARTLONG'], 1), round(p['STARTLAT'], 1)]; b = [round(p['FINALLONG'], 1), round(p['FINALLAT'], 1)]
    if a == b: continue
    if last and last[0] == k and last[1][-2:] == a: last[1] += b
    else: last = [k, a + b]; out[k].append(last[1])
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':')); print([len(x) for x in out], [sum(len(l) for l in x) for x in out])
