"""Published values against figures read independently from ABS/Council originals (Dec 2026 audit)."""
from pathlib import Path
import json, subprocess, sys
import pytest
ROOT = Path(__file__).resolve().parents[1]
D = json.loads((ROOT / 'public/data/observatory.json').read_text())
WD = next(r for r in D['regions'] if r['code'] == 'LGA37310')

def test_known_official_values():
    assert WD['population'] == 33843                      # ABS 2021 GCP G01 Tot_P_P
    assert [h['population'] for h in WD['history']] == [31591, 33444, 33843]  # TSP T01
    assert (WD['participation'], WD['unemployment']) == (59.6, 4.6)          # GCP G43
    assert (WD['income'], WD['rent'], WD['medianAge']) == (1374, 240, 38)    # GCP G02
    assert WD['industries'][0]['workplace'] == 2732       # WPP W09 AgFF_Tot_P
    assert round(WD['industries'][0]['workplaceLQ'], 2) == 6.51
    assert WD['erp']['erp2025'] == 35452 and WD['erp']['erp2024'] == 35237   # ABS 3218.0, 2024-25
    assert D['geography']['area'] == pytest.approx(37922.5, abs=0.01)        # ASGS LGA 2021 AREASQKM21

def test_maranoa_uses_abs_published_rate_not_recomputed():
    # Recomputing from perturbed counts gives 2.48 (shown 2.5); ABS publishes 2.4.
    assert next(r for r in D['regions'] if r['code'] == 'LGA34860')['unemployment'] == 2.4

def test_projects_match_report_rows():
    rows = {(p['name'], p['location'], p['valueMillionAUD'], p['status'], p['page']) for p in D['projects']}
    assert ('Brigalow Peaking Power Station', 'Brigalow', 1000, 'Underway', 4) in rows
    assert ('Atlas Expansion Project', 'Wandoan', 494, 'Recently completed', 9) in rows
    assert all(p['coordinates'] is None and p['jobs'] is None for p in D['projects'])

@pytest.mark.skipif(not (ROOT / 'data/raw/2021_GCP_LGA_for_QLD_short-header.zip').exists(), reason='raw ABS archives not downloaded')
def test_independent_recalculation_matches_every_published_value():
    r = subprocess.run([sys.executable, str(ROOT / 'scripts/audit_recalculate.py')], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr

def test_seifa_and_queensland_erp():
    assert (WD['seifa']['irsd'], WD['seifa']['decileAus'], WD['seifa']['decileQld']) == (946, 3, 5)  # SEIFA 2021 LGA Tables 1-2
    q = next(r for r in D['regions'] if r['code'] == '3')
    assert q['seifa'] is None                                           # no state-level SEIFA score
    assert q['erp']['series']['2001'] == 3571469 and q['erp']['series']['2025'] == 5669764  # 3218.0 DS0003 T5 / DS0002 T8
    sa2 = {f['properties']['SA2_NAME21']: f['properties'] for f in json.loads((ROOT / 'public/data/social.geojson').read_text())['features']}
    assert (sa2['Tara']['irsd'], sa2['Tara']['irsdDecile']) == (841, 1)
