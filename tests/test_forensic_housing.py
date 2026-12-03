import json
from pathlib import Path
import openpyxl
ROOT=Path(__file__).resolve().parents[1]
def test_every_published_rent_and_sample_size_matches_its_original_cell():
    rows=json.loads((ROOT/'public/data/housing-reconciliation.json').read_text())
    wb=openpyxl.load_workbook(ROOT/'data/raw/rta-bond-statistics.xlsx',read_only=True,data_only=True)
    cells={s:{i:row for i,row in enumerate(wb[s].iter_rows(values_only=True),1)} for s in {r[k] for r in rows for k in ['sheet','bondSheet']}}
    for r in rows:
        for value,sheet,row in [('rent',r['sheet'],r['row']),('newBonds',r['bondSheet'],r['bondRow'])]:
            if row is not None:
                original=cells[sheet][row][r['column']-1]
                assert original==r[value]
            else:assert r[value] is None
    by={(r['locality'],r['type']):r for r in rows}
    assert by['Dalby','House 4']['rent']==585 and by['Dalby','House 4']['newBonds']==28
    assert by['Chinchilla','House 4']['rent']==580
    assert by['Tara','House 4']['rent'] is None
    assert by['Western Downs (R)','All dwellings']['rent']==470
