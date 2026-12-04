export type Language='en'|'es'
export type Industry={id:string;name:string;es:string;resident:number;workplace:number;residentLQ:number;workplaceLQ:number;history:Record<string,number>;growth:number|null;shiftShare:{state:number;mix:number;competitive:number;change:number}}
export type Region={code:string;name:string;population:number;medianAge:number;income:number;rent:number;mortgage:number;householdSize:number;young:number;old:number;workingAge:number;dependency:number;employed:number;unemployed:number;labourForce:number;participation:number;unemployment:number;bornAustralia:number;year12:number;age:{age:string;male:number;female:number;persons:number}[];industries:Industry[];history:{year:number;population:number}[];populationGrowth:number;workplaceTotal:number;residentIndustryTotal:number;residentClassifiedTotal:number;workplaceClassifiedTotal:number;residentHHI:number;workplaceHHI:number;seifa:{irsd:number;decileAus:number;decileQld:number;population:number}|null;erp:{erp2024:number;erp2025:number;change:number;changePct:number;naturalIncrease:number;netInternal:number;netOverseas:number;area:number;density:number;series:Record<string,number>}}
export type Geo= {type:'FeatureCollection';features:any[]}
export type Data={regions:Region[];geography:{area:number;bounds:number[];meshblocks:number;sa2:number};mesh:{byCategory:Record<string,number>;population:number;dwellings:number;dots:number;seed:number;peoplePerDot:number;residual:number};sources:any[];projects:any[];strategy:any[];development:Development;registry:unknown[];council:Council;social:{SA2_CODE21:string;name:string;income:number;rent:number;participation:number;unemployment:number;irsd:number;decileAus:number;decileQld:number}[]}

export type Business={total:number;sumOfRows:number;perThousand:number;nonEmployingShare:number;size:Record<'non'|'s1_4'|'s5_19'|'s20_199'|'s200',number>;industry:Record<string,number>}
export type MatrixRow={id:string;category:'primary'|'industrial'|'population'|'business';lq:number;relGrowth:number;growth:number;qldGrowth:number;employment:number;base:number;small:boolean;quadrant:string}
export type Development={
  businesses:Record<string,Record<'2023'|'2024'|'2025',Business>>
  salm:{quarters:string[]}&Record<string,{rate:(number|null)[]}>
  rents:{quarters:string[]}&Record<string,Record<'All dwellings'|'House 3',(number|null)[]>>
  projections:{edition:string}&Record<string,Record<'low'|'medium'|'high',Record<string,number>>>
  matrix:{industries:MatrixRow[];xBoundary:number;yBoundary:number;smallThreshold:number;period:string;universe:string}
}

// Council strategy tracker (scripts/process_strategy.py → data/processed/strategy-tracker.json).
export type Status='comparable'|'proxy'|'awaiting'|'not-comparable'|'unavailable'|'council'
export type Target={id:string;pillar:string;kind:'level'|'benchmark'|'growth';provider:string;page:number;en:string;es:string;baselineEn:string;baselineEs:string;targetEn:string;targetEs:string;status:Status;noteKey:string
  reproduced?:{value:number;qld?:number;source:string}|null;latest?:{value:number;unit?:string;period:string;source:string}|null;gap?:{value:number;unit:string;at:string};trend?:[string,number][]
  cagr?:number;cagrPrev?:number;path?:{value:number;year:string};proxy?:{name:string;series:[string,number][];cagr:number;from:string;to:string};releases?:Record<string,Record<string,number>>
  councilReported:{target:string;doc:string;quote:string;note?:string}[]}
export type Council={documents:Record<string,{title:string;url:string}>;vision:{en:string;es:string;page:number}
  pillars:{id:string;en:string;es:string;aimEn:string;aimEs:string}[];principles:{en:string;es:string;defEn:string;defEs:string}[]
  targets:Target[];qualitative:{id:string;pillar:string;en:string;es:string}[]
  reconciliation:{headline:{id:string;strategy:number;open:number|null;openSource:string;verdict:string}[];industries:{id:string;strategyJobs:number;strategyShare:number;censusJobs:number;censusShare:number;strategyLQ:number;censusLQ:number;residentLQ:number;qldShare:number;impliedBenchmark:number}[]}
  challenges:Record<string,number|string>;census:Record<'wd'|'qld',{p15:number;lf:number;participation:number;postschool:number}>;approvals:Record<string,number>;approvalsNew:Record<string,number>;approvalsUnits:Record<string,number>
  tourism:{snapshot:{visitors:number;nights:number;avgStay:number;valueAddedM:number;employment:number;mix:Record<string,number>};targets:{id:string;en:string;es:string;base:number;target:number;src:string;reported?:number;comparability?:string}[]}
  places:{id:string;name:string;lng:number;lat:number;vic:string|null;events:string[];destination?:boolean}[]
  events:{name:string;place:string;cadenceEn:string;cadenceEs:string;url:string|null;destination:boolean}[]
  programmes:{id:string;en:string;es:string;pillar:string;objectiveEn:string;objectiveEs:string;indicatorEn:string;indicatorEs:string;level:string;evaluationEn:string;evaluationEs:string;doc:string}[]
  partners:{id:string;en:string;es:string;roleEn:string;roleEs:string;areas:string[];verified:string;url:string|null}[];notFound:string[]}
