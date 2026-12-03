export type RepaymentMethod = 'equal-payment' | 'equal-principal';

export interface LoanPlanInput {
  principal: number;
  annualRate: number;
  years: number;
  method: RepaymentMethod;
}

export interface RepaymentRow {
  period: number;
  payment: number;
  principal: number;
  interest: number;
  remaining: number;
}

export interface LoanPlan {
  rows: RepaymentRow[];
  totalPayment: number;
  totalInterest: number;
  firstPayment: number;
  lastPayment: number;
}

const toCents = (yuan: number): number => Math.round(yuan * 100);
const fromCents = (cents: number): number => cents / 100;

export function buildLoanPlan(input: LoanPlanInput): LoanPlan {
  const { principal, annualRate, years, method } = input;
  const periods = Math.round(years * 12);

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error('贷款本金必须大于 0');
  }
  if (!Number.isFinite(annualRate) || annualRate < 0) {
    throw new Error('年利率不能为负');
  }
  if (!Number.isInteger(periods) || periods <= 0) {
    throw new Error('贷款期限必须是大于 0 的整数年');
  }

  const monthlyRate = annualRate / 100 / 12;
  let remaining = toCents(principal);
  const rows: RepaymentRow[] = [];

  if (method === 'equal-payment') {
    const factor = Math.pow(1 + monthlyRate, periods);
    const monthlyPayment = monthlyRate === 0
      ? Math.round(remaining / periods)
      : Math.round((remaining * monthlyRate * factor) / (factor - 1));

    for (let i = 1; i <= periods; i += 1) {
      const interest = Math.round(remaining * monthlyRate);
      let principalPart = monthlyPayment - interest;
      let payment = monthlyPayment;
      if (i === periods) {
        principalPart = remaining;
        payment = principalPart + interest;
      }
      principalPart = Math.min(principalPart, remaining);
      remaining -= principalPart;
      rows.push({
        period: i,
        payment: fromCents(payment),
        principal: fromCents(principalPart),
        interest: fromCents(interest),
        remaining: fromCents(Math.max(0, remaining)),
      });
    }
  } else {
    const basePrincipal = Math.floor(remaining / periods);
    for (let i = 1; i <= periods; i += 1) {
      const interest = Math.round(remaining * monthlyRate);
      const principalPart = i === periods ? remaining : basePrincipal;
      remaining -= principalPart;
      rows.push({
        period: i,
        payment: fromCents(principalPart + interest),
        principal: fromCents(principalPart),
        interest: fromCents(interest),
        remaining: fromCents(Math.max(0, remaining)),
      });
    }
  }

  const totalPayment = fromCents(toCents(rows.reduce((sum, row) => sum + row.payment, 0)));
  const totalInterest = fromCents(toCents(rows.reduce((sum, row) => sum + row.interest, 0)));

  return {
    rows,
    totalPayment,
    totalInterest,
    firstPayment: rows[0].payment,
    lastPayment: rows[rows.length - 1].payment,
  };
}
