import { registerCalculator } from '../core/registry';
import { mortgageCalculator } from './mortgage';
import { loanCalculator } from './loan';
import { pensionCalculator } from './pension';
import { bmiCalculator } from './health/bmi';
import { unitConverterCalculator } from './utility/unit-converter';
import { taxCalculator } from './tax';
import { socialInsuranceCalculator } from './social-insurance';
import { compoundCalculator } from './compound';
import { fireCalculator } from './fire';
import { inflationCalculator } from './inflation';
import { roiCalculator } from './roi';
import { dateCalculator } from './date-calculator';
import { baseConverterCalculator } from './base-converter';
import { quadraticCalculator } from './quadratic';
import { geometryCalculator } from './geometry';
import { trigonometryCalculator } from './trigonometry';
import { ellipseCalculator } from './ellipse';
import { sequenceCalculator } from './sequence';
import { physicsCalculator } from './physics';
import { exchangeRateCalculator } from './exchange-rate';
import { rmbUppercaseCalculator } from './rmb-uppercase';
import { kinshipCalculator } from './kinship';
import { depositInterestCalculator } from './deposit-interest';
import { creditInstallmentCalculator } from './credit-installment';
import { vatCalculator } from './vat';
import { statisticsCalculator } from './statistics';
import { permutationCalculator } from './permutation';
import { gcdLcmCalculator } from './gcd-lcm';
import { triangleSolverCalculator } from './triangle-solver';
import { sectorCalculator } from './sector';
import { bodyFatCalculator } from './body-fat';
import { tdeeCalculator } from './tdee';
import { idealWeightCalculator } from './ideal-weight';
import { dueDateCalculator } from './due-date';
import { menstrualCalculator } from './menstrual';
import { calorieBurnCalculator } from './calorie-burn';
import { sleepCycleCalculator } from './sleep-cycle';
import { waterIntakeCalculator } from './water-intake';
import { bloodPressureCalculator } from './blood-pressure';
import { ageCalculator } from './age-calculator';
import { fuelConsumptionCalculator } from './fuel-consumption';
import { discountCalculator } from './discount';
import { percentCalculator } from './percent';

let registered = false;

export function registerAllCalculators(): void {
  if (registered) return;
  [
    mortgageCalculator,
    loanCalculator,
    pensionCalculator,
    taxCalculator,
    socialInsuranceCalculator,
    compoundCalculator,
    fireCalculator,
    inflationCalculator,
    roiCalculator,
    depositInterestCalculator,
    creditInstallmentCalculator,
    vatCalculator,
    bmiCalculator,
    bodyFatCalculator,
    tdeeCalculator,
    idealWeightCalculator,
    dueDateCalculator,
    menstrualCalculator,
    calorieBurnCalculator,
    sleepCycleCalculator,
    waterIntakeCalculator,
    bloodPressureCalculator,
    quadraticCalculator,
    geometryCalculator,
    trigonometryCalculator,
    ellipseCalculator,
    sequenceCalculator,
    physicsCalculator,
    statisticsCalculator,
    permutationCalculator,
    gcdLcmCalculator,
    triangleSolverCalculator,
    sectorCalculator,
    exchangeRateCalculator,
    rmbUppercaseCalculator,
    kinshipCalculator,
    ageCalculator,
    fuelConsumptionCalculator,
    discountCalculator,
    dateCalculator,
    unitConverterCalculator,
    baseConverterCalculator,
    percentCalculator,
  ].forEach(registerCalculator);
  registered = true;
}
