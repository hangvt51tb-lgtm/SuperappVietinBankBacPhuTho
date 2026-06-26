export interface FAQStep {
  stepNumber: number;
  text: string;
  imageUrl: string;
}

export interface FAQGuide {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  steps: FAQStep[];
}

export interface Advisor {
  name: string;
  phone: string;
  avatar: string;
  unresolvedResponse: string;
  thanksResponse: string;
}

export interface DepositInterestTerm {
  months: number;
  rate: number;
  label: string;
}

export interface DepositInterestConfig {
  guideVideoUrl: string;
  terms: DepositInterestTerm[];
  minDepositAmount: number;
  maxRateLimit: number;
  errorMessages: {
    invalidAmount: string;
    invalidTerm: string;
    invalidRate: string;
    amountTooLow: string;
  };
}

export interface LoanMethod {
  id: string;
  name: string;
  description: string;
}

export interface LoanCycle {
  id: string;
  name: string;
  divider: number;
}

export interface LoanRounding {
  id: string;
  name: string;
  value: number;
}

export interface LoanCalculatorConfig {
  methods: LoanMethod[];
  cycles: LoanCycle[];
  roundings: LoanRounding[];
}

export interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
  mapEmbedUrl: string;
}

export interface TradingHours {
  weekday: string;
  weekend: string;
}

export interface BranchNetworkConfig {
  tradingHours: TradingHours;
  branches: Branch[];
}

export interface BankContentData {
  logoUrl: string;
  bankName: string;
  branchSystemName: string;
  advisor: Advisor;
  faqGuides: FAQGuide[];
  depositInterest: DepositInterestConfig;
  loanCalculator: LoanCalculatorConfig;
  branchNetwork: BranchNetworkConfig;
}

// Result types for calculators
export interface RepaymentPeriod {
  period: number;
  dueDate: string;
  beginningBalance: number;
  principalPay: number;
  interestPay: number;
  totalPay: number;
  endingBalance: number;
}

export interface RepaymentSummary {
  totalPrincipal: number;
  totalInterest: number;
  totalPayment: number;
  initialMonthlyPayment: number;
  finalMonthlyPayment: number;
}
