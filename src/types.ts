export interface Complaint {
  sentiment: 'pos' | 'neg' | 'neu';
  text: string;
}

export interface HospitalCoverage {
  networkSize: string;
  coverageType: string;
  notableExclusions: string[];
  states: string[];
  lowCoverageAreas: string[];
}

export interface InsuranceData {
  companyName: string;
  founded: string;
  headquarters: string;
  regulatoryStatus: string;
  regulatoryBody: string;
  claimSettlementRatio: string;
  solvencyRatio: string;
  trustScore: number;
  trustRationale: string;
  keyStrengths: string[];
  keyWeaknesses: string[];
  commonComplaints: Complaint[];
  hospitalCoverage: HospitalCoverage;
  validityNotes: string;
  sourcesSummary: string;
}
