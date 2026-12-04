"""Council strategy tracker: baselines reproduced from raw data and comparability rules."""
import json,csv
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
T=json.loads((ROOT/'data/processed/strategy-tracker.json').read_text())
G={t['id']:t for t in T['targets']}
def test_census_baselines_reproduce_the_strategy():
 assert T['census']['wd']['participation']==59.6 and T['census']['qld']['participation']==61.6
 assert T['census']['wd']['postschool']==42.2 and T['census']['qld']['postschool']==53.5
def test_building_approvals_baseline_and_latest_use_one_series():
 assert T['approvals']['2021–22']==21.5
 assert G['approvals']['status']=='comparable' and G['approvals']['latest']['value']==T['approvals'][max(T['approvals'])]
def test_growth_targets_are_measured_within_one_series():
 erp=G['erp'];yrs=sorted(dict(erp['trend']));assert erp['cagr']==round(100*((erp['latest']['value']/dict(erp['trend'])['2021'])**(1/(int(yrs[-1])-2021))-1),2)
 b=G['business'];r=b['releases']['2025'];assert b['cagr']==round(100*((r['2025']/r['2023'])**0.5-1),2)
def test_no_composite_score_and_valid_statuses():
 assert all(t['status'] in {'comparable','proxy','awaiting','not-comparable','unavailable','council'} for t in T['targets'])
 assert not any(k in T for k in ['score','index','overall'])
def test_register_csv_matches_tracker():
 rows=list(csv.DictReader(open(ROOT/'docs/STRATEGIC_TARGET_REGISTER.csv')))
 assert [r['id'] for r in rows]==[t['id'] for t in T['targets']] and len(rows)==14
def test_strategy_lq_kept_separate_from_census_lq():
 for r in T['reconciliation']['industries']:
  assert r['strategyLQ']!=r['censusLQ']  # two series, never merged
def test_approvals_value_is_paired_with_new_work_and_dwelling_units():
 assert T['approvalsNew'].keys()==T['approvalsUnits'].keys()==T['approvals'].keys()
 assert all(0<T['approvalsNew'][k]<=T['approvals'][k] and T['approvalsUnits'][k]>0 for k in T['approvals'])
