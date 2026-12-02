export type Language='en'|'es'
export type Industry={id:string;name:string;es:string;resident:number;workplace:number;residentLQ:number;workplaceLQ:number;history:Record<string,number>;growth:number|null;shiftShare:{state:number;mix:number;competitive:number;change:number}}
export type Region={code:string;name:string;population:number;medianAge:number;income:number;rent:number;mortgage:number;householdSize:number;young:number;old:number;workingAge:number;dependency:number;employed:number;unemployed:number;labourForce:number;participation:number;unemployment:number;bornAustralia:number;year12:number;age:{age:string;male:number;female:number;persons:number}[];industries:Industry[];history:{year:number;population:number}[];populationGrowth:number;workplaceTotal:number;residentIndustryTotal:number;residentClassifiedTotal:number;workplaceClassifiedTotal:number;residentHHI:number;workplaceHHI:number;seifa:{irsd:number;decileAus:number;decileQld:number;population:number}|null;erp:{erp2024:number;erp2025:number;change:number;changePct:number;naturalIncrease:number;netInternal:number;netOverseas:number;area:number;density:number;series:Record<string,number>}}
export type Geo= {type:'FeatureCollection';features:any[]}
export type Data={regions:Region[];geography:{area:number;bounds:number[];meshblocks:number;sa2:number};mesh:{byCategory:Record<string,number>;population:number;dwellings:number;dots:number;seed:number;peoplePerDot:number;residual:number};sources:any[];projects:any[];strategy:any[];development:Development;registry:unknown[];social:{SA2_CODE21:string;name:string;income:number;rent:number;participation:number;unemployment:number;irsd:number;decileAus:number;decileQld:number}[]}

export type Business={total:number;sumOfRows:number;perThousand:number;nonEmployingShare:number;size:Record<'non'|'s1_4'|'s5_19'|'s20_199'|'s200',number>;industry:Record<string,number>}
export type MatrixRow={id:string;category:'primary'|'industrial'|'population'|'business';lq:number;relGrowth:number;growth:number;qldGrowth:number;employment:number;base:number;small:boolean;quadrant:string}
export type Development={
  businesses:Record<string,Record<'2023'|'2024'|'2025',Business>>
  salm:{quarters:string[]}&Record<string,{rate:(number|null)[]}>
  rents:{quarters:string[]}&Record<string,Record<'All dwellings'|'House 3',(number|null)[]>>
  projections:{edition:string}&Record<string,Record<'low'|'medium'|'high',Record<string,number>>>
  matrix:{industries:MatrixRow[];xBoundary:number;yBoundary:number;smallThreshold:number;period:string;universe:string}
}
