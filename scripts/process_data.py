"""Extract real ABS cells. Every published value retains table/column provenance."""
from pathlib import Path
import zipfile,re,json
import pandas as pd
ROOT=Path(__file__).resolve().parents[1]
CODES={'LGA37310':'Western Downs','LGA36910':'Toowoomba','LGA34860':'Maranoa','LGA36630':'South Burnett','3':'Queensland'}
NAMES=['Agriculture, forestry and fishing','Mining','Manufacturing','Electricity, gas, water and waste','Construction','Wholesale trade','Retail trade','Accommodation and food','Transport, postal and warehousing','Information media and telecommunications','Financial and insurance services','Rental, hiring and real estate','Professional, scientific and technical','Administrative and support','Public administration and safety','Education and training','Health care and social assistance','Arts and recreation','Other services']
ES=['Agricultura, silvicultura y pesca','Minería','Manufactura','Electricidad, gas, agua y residuos','Construcción','Comercio mayorista','Comercio minorista','Alojamiento y alimentación','Transporte, correo y almacenamiento','Información y telecomunicaciones','Finanzas y seguros','Alquiler y bienes raíces','Servicios profesionales, científicos y técnicos','Administración y apoyo','Administración pública y seguridad','Educación y formación','Salud y asistencia social','Arte y recreación','Otros servicios']
RES=['Ag_For_Fshg','Mining','Manufact','El_Gas_Wt_Waste','Constru','WhlesaleTde','RetTde','Accom_food','Trans_post_wrehsg','Info_media_teleco','Fin_Insur','RtnHir_REst','Pro_scien_tec','Admin_supp','Public_admin_sfty','Educ_trng','HlthCare_SocAs','Art_recn','Oth_scs']
WORK=['AgFF','Min','Mnf','EGWWS','Const','WST','RetT','AcFd','TPW','IMT','FinIns','RHRE','ProSTS','AdSup','PubAS','EdTrn','HC_SA','ArtsR','OthSvs']
def table(kind,geo,t):
 z=zipfile.ZipFile(ROOT/f'data/raw/2021_{kind}_{geo}_for_QLD_short-header.zip')
 frames=[pd.read_csv(z.open(n),dtype={0:str}) for n in z.namelist() if re.search(r'_'+t+r'[A-Z]?_',n) and n.endswith('.csv')]
 assert frames,(kind,geo,t)
 out=frames[0]
 for f in frames[1:]:out=out.merge(f,on=out.columns[0],validate='one_to_one')
 out.iloc[:,0]=out.iloc[:,0].astype(str)
 return out.set_index(out.columns[0])
def main():
 regions=[]; observations=[]
 for geo in ['LGA','STE']:
  tabs={t:table('GCP',geo,t) for t in ['G01','G02','G04','G43','G46','G54']}
  ts=table('TSP',geo,'T01'); ti=table('TSP',geo,'T34'); wp=table('WPP',geo,'W09')
  for code,name in CODES.items():
   if code not in tabs['G01'].index:continue
   def cell(t,col):
    v=float(tabs[t].loc[code,col]);observations.append(dict(code=code,region=name,period=2021,table=t,column=col,value=v));return v
   pop=cell('G01','Tot_P_P'); young=cell('G01','Age_0_4_yr_P')+cell('G01','Age_5_14_yr_P');old=sum(cell('G01',x) for x in ['Age_65_74_yr_P','Age_75_84_yr_P','Age_85ov_P'])
   working=sum(cell('G01',x) for x in ['Age_15_19_yr_P','Age_20_24_yr_P','Age_25_34_yr_P','Age_35_44_yr_P','Age_45_54_yr_P','Age_55_64_yr_P'])
   employed=cell('G46','P_Tot_Emp_Tot'); unemployed=cell('G46','P_Tot_Unemp_Tot');labour=cell('G46','P_Tot_LF_Tot')
   age=[]
   for low,high in [(a,a+4) for a in range(0,85,5)]+[(85,89),(90,94),(95,99),(100,104)]:
    field=f'Age_yr_{low}_{high}' if low<100 else 'Age_yr_100_yr_over'
    age.append(dict(age=f'{low}–{high}' if low<100 else '100+',male=cell('G04',field+'_M'),female=cell('G04',field+'_F'),persons=cell('G04',field+'_P')))
   industries=[]
   for i,(r,w) in enumerate(zip(RES,WORK)):
    times={str(year):float(ti.loc[code,next(c for c in ti.columns if c.startswith(['Ag_forest_fish','Mining','Manuf','Ele_gas_wat_was_ser','Constr','Whlesale_tde','Retail_tde','Accom_food_S','Tpt_post_ware','Inf_Medi_Tele','Finan_Insu_S','Rent_hir_re_est_S','Prof_scie_tech_S','Admin_supp_S','Pub_admin_safet','Educ_trn','Hea_car_soc_assist','Arts_rec_S','Oth_services'][i]+f'_C{str(year)[2:]}') and c.endswith('_P'))]) for year in [2011,2016,2021]}
    industries.append(dict(id=chr(65+i),name=NAMES[i],es=ES[i],resident=cell('G54',f'P_{r}_Tot'),workplace=float(wp.loc[code,w+'_Tot_P']),history=times))
   regions.append(dict(code=code,name=name,population=pop,medianAge=cell('G02','Median_age_persons'),income=cell('G02','Median_tot_hhd_inc_weekly'),rent=cell('G02','Median_rent_weekly'),mortgage=cell('G02','Median_mortgage_repay_monthly'),householdSize=cell('G02','Average_household_size'),bornAustralia=cell('G01','Birthplace_Australia_P'),year12=cell('G01','High_yr_schl_comp_Yr_12_eq_P'),young=young,old=old,workingAge=working,dependency=100*(young+old)/working,employed=employed,unemployed=unemployed,labourForce=labour,participation=cell('G43','Percnt_LabForc_prticipation_P'),unemployment=cell('G43','Percent_Unem_loyment_P'),age=age,industries=industries,history=[dict(year=y,population=float(ts.loc[code,f'Tot_persons_C{str(y)[2:]}_P'])) for y in [2011,2016,2021]],workplaceTotal=float(wp.loc[code,'Tot_P']),residentIndustryTotal=cell('G54','P_Tot_Tot')))
 out=ROOT/'data/processed';out.mkdir(exist_ok=True)
 pd.DataFrame(observations).to_parquet(out/'observations.parquet',index=False)
 (out/'regions.json').write_text(json.dumps(regions,indent=2))
 print([(r['name'],r['population']) for r in regions])
if __name__=='__main__':main()
