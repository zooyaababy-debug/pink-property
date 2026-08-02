/** EMI, amortisation and loan-eligibility maths used by the property page. */

export interface EmiResult {
  emi: number;
  totalInterest: number;
  totalPayable: number;
  principal: number;
}

/**
 * Standard reducing-balance EMI.
 * @param principal loan amount in rupees
 * @param annualRate interest rate in percent per annum
 * @param years tenure in years
 */
export function calculateEmi(
  principal: number,
  annualRate: number,
  years: number,
): EmiResult {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 12 / 100;

  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);

  const totalPayable = emi * months;

  return {
    emi: Math.round(emi),
    totalInterest: Math.round(totalPayable - principal),
    totalPayable: Math.round(totalPayable),
    principal: Math.round(principal),
  };
}

export interface YearlySchedule {
  year: number;
  principalPaid: number;
  interestPaid: number;
  balance: number;
}

export function amortisationByYear(
  principal: number,
  annualRate: number,
  years: number,
): YearlySchedule[] {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 12 / 100;
  const { emi } = calculateEmi(principal, annualRate, years);

  const rows: YearlySchedule[] = [];
  let balance = principal;

  for (let y = 1; y <= Math.ceil(months / 12); y++) {
    let principalPaid = 0;
    let interestPaid = 0;
    for (let m = 0; m < 12 && (y - 1) * 12 + m < months; m++) {
      const interest = balance * r;
      const principalPart = Math.min(emi - interest, balance);
      balance -= principalPart;
      principalPaid += principalPart;
      interestPaid += interest;
    }
    rows.push({
      year: y,
      principalPaid: Math.round(principalPaid),
      interestPaid: Math.round(interestPaid),
      balance: Math.max(0, Math.round(balance)),
    });
  }

  return rows;
}

export interface EligibilityInput {
  monthlyIncome: number;
  existingEmi: number;
  annualRate: number;
  tenureYears: number;
  /** Share of net income a lender will allow towards all EMIs (FOIR). */
  foir?: number;
  /** Loan-to-value cap applied on the property price. */
  ltv?: number;
  propertyPrice?: number;
}

export interface EligibilityResult {
  maxEmi: number;
  eligibleLoan: number;
  ltvCappedLoan?: number;
  finalLoan: number;
  downPayment?: number;
  foirUsed: number;
}

/**
 * Reverse-EMI eligibility. Lenders allow a fixed share of net monthly income
 * (FOIR) toward total EMIs, then cap the sanction at an LTV of the price.
 */
export function calculateEligibility({
  monthlyIncome,
  existingEmi,
  annualRate,
  tenureYears,
  foir = 0.5,
  ltv = 0.8,
  propertyPrice,
}: EligibilityInput): EligibilityResult {
  const maxEmi = Math.max(0, monthlyIncome * foir - existingEmi);
  const months = Math.max(1, Math.round(tenureYears * 12));
  const r = annualRate / 12 / 100;

  const eligibleLoan =
    r === 0
      ? maxEmi * months
      : (maxEmi * (Math.pow(1 + r, months) - 1)) / (r * Math.pow(1 + r, months));

  const ltvCappedLoan = propertyPrice ? propertyPrice * ltv : undefined;
  const finalLoan =
    ltvCappedLoan !== undefined
      ? Math.min(eligibleLoan, ltvCappedLoan)
      : eligibleLoan;

  return {
    maxEmi: Math.round(maxEmi),
    eligibleLoan: Math.round(eligibleLoan),
    ltvCappedLoan: ltvCappedLoan ? Math.round(ltvCappedLoan) : undefined,
    finalLoan: Math.round(finalLoan),
    downPayment: propertyPrice
      ? Math.max(0, Math.round(propertyPrice - finalLoan))
      : undefined,
    foirUsed: foir,
  };
}

/** Indicative stamp duty + registration, used on the cost-breakup card. */
export function registrationCosts(price: number, state = "default") {
  const dutyRate = state === "Maharashtra" ? 0.06 : 0.055;
  const stampDuty = Math.round(price * dutyRate);
  const registration = Math.round(Math.min(price * 0.01, 30_000));
  const gst = 0; // resale / ready-to-move attracts no GST
  return {
    stampDuty,
    registration,
    gst,
    total: stampDuty + registration + gst,
  };
}
