export const CHECKED_AT = '2026-08-31';
export const PLANS = Object.freeze([
  {id:'sumup-standard',provider:'SumUp',name:'Umsatzbasiertes Zahlen',monthlyFee:0,eligibleRate:.0139,otherRate:.0139,sourceUrl:'https://www.sumup.com/de-de/preise/',checkedAt:CHECKED_AT,note:'1,39 % für Vor-Ort-Zahlungen. Sonderfall SumUp Card mit 0 % ist nicht eingerechnet.'},
  {id:'sumup-plus',provider:'SumUp',name:'Zahlungen Plus',monthlyFee:19,eligibleRate:.0079,otherRate:.0139,sourceUrl:'https://www.sumup.com/de-de/preise/',checkedAt:CHECKED_AT,note:'0,79 % für inländische EC-/Kreditkarten; 1,39 % für Premium-, internationale Karten und American Express.'},
  {id:'mypos-one',provider:'myPOS',name:'One',monthlyFee:0,eligibleRate:.0129,otherRate:.0269,sourceUrl:'https://www.mypos.com/de-de/pricing-and-fees',checkedAt:CHECKED_AT,note:'1,29 % für Girocard, inländische und EWR-Verbraucherkarten; 2,69 % für andere Karten.'},
  {id:'mypos-plus',provider:'myPOS',name:'Plus',monthlyFee:19,eligibleRate:.0089,otherRate:.0249,sourceUrl:'https://www.mypos.com/de-de/pricing-and-fees',checkedAt:CHECKED_AT,note:'0,89 % für Girocard, inländische und EWR-Verbraucherkarten; 2,49 % für andere Karten.'},
  {id:'mypos-pro',provider:'myPOS',name:'Pro',monthlyFee:39,eligibleRate:.0079,otherRate:.0249,sourceUrl:'https://www.mypos.com/de-de/pricing-and-fees',checkedAt:CHECKED_AT,note:'0,79 % für Girocard, inländische und EWR-Verbraucherkarten; 2,49 % für andere Karten.'},
  {id:'flatpay',provider:'Flatpay',name:'Kartenterminal',monthlyFee:0,thresholdAnnualTurnover:200000,lowTurnoverRate:.0139,highTurnoverRate:.0099,sourceUrl:'https://www.flatpay.com/de/preise',checkedAt:CHECKED_AT,note:'Unter 200.000 € Jahreskartenumsatz 1,39 %. Oberhalb zeigt Flatpay 0,99 % und zugleich umsatzabhängige/individuelle Konditionen.'}
]);
const roundMoney = value => Math.round((value + Number.EPSILON) * 100) / 100;
function validateInput({monthlyTurnover, eligibleCardShare}) {
  if (!Number.isFinite(monthlyTurnover) || monthlyTurnover <= 0) throw new RangeError('monthlyTurnover must be positive');
  if (!Number.isFinite(eligibleCardShare) || eligibleCardShare < 0 || eligibleCardShare > 1) throw new RangeError('eligibleCardShare must be between 0 and 1');
}
export function calculatePlanCost(plan, input) {
  if (!plan) throw new TypeError('plan is required');
  validateInput(input);
  const {monthlyTurnover, eligibleCardShare} = input;
  let transactionCost, appliedRate = null, turnoverDependent = false;
  if (plan.thresholdAnnualTurnover) {
    const annual = monthlyTurnover * 12;
    turnoverDependent = annual >= plan.thresholdAnnualTurnover;
    appliedRate = turnoverDependent ? plan.highTurnoverRate : plan.lowTurnoverRate;
    transactionCost = monthlyTurnover * appliedRate;
  } else {
    const eligible = monthlyTurnover * eligibleCardShare;
    const other = monthlyTurnover - eligible;
    transactionCost = eligible * plan.eligibleRate + other * plan.otherRate;
  }
  const monthlyCost = roundMoney(transactionCost + plan.monthlyFee);
  return {plan,monthlyCost,transactionCost:roundMoney(transactionCost),monthlyFee:plan.monthlyFee,effectiveRate:monthlyCost/monthlyTurnover,appliedRate,turnoverDependent};
}
export function rankPlans(input) {
  return PLANS.map(p => calculatePlanCost(p,input)).sort((a,b) => a.monthlyCost-b.monthlyCost || `${a.plan.provider} ${a.plan.name}`.localeCompare(`${b.plan.provider} ${b.plan.name}`,'de'));
}
export const formatEuro = value => new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(value);
export const formatPercent = value => new Intl.NumberFormat('de-DE',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2}).format(value);
