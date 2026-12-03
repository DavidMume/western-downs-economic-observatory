"""Regression for replacing official margins with perturbed industry-cell sums."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def test_official_business_size_margins_are_retained_including_small_positive_cells():
    d=json.loads((ROOT/'public/data/observatory.json').read_text())['development']['businesses']
    # Original ABS 8165DC10: Table 1 row 5973, columns F:J; Table 3 same row.
    assert d['LGA37310']['2025']['size']==dict(non=3619,s1_4=1107,s5_19=382,s20_199=107,s200=0)
    assert d['LGA37310']['2023']['size']['s200']==3
    assert abs(d['LGA37310']['2025']['nonEmployingShare']-100*3619/5215)<1e-10
    assert d['3']['2025']['size']['non']==324798
