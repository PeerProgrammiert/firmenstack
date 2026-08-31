import { rankPlans, formatEuro, formatPercent } from './pricing.js';
import { recordEvent } from './analytics.js';
const $ = id => document.getElementById(id);
const turnover = $('turnover'), turnoverRange = $('turnoverRange'), eligible = $('eligibleCardShare'), eligibleLabel = $('eligibleCardShareLabel'), business = $('businessType'), feePreference = $('feePreference'), results = $('terminalResults'), form = $('calculatorForm');
const params = new URLSearchParams(location.search);
if (['gastronomie','friseur','einzelhandel','hoher-umsatz'].includes(params.get('businessType'))) business.value = params.get('businessType');
if (business.value === 'hoher-umsatz' && Number(turnover.value) < 20000) { turnover.value='20000'; turnoverRange.value='20000'; }
const providerUrls = {SumUp:'https://www.sumup.com/de-de/preise/',Flatpay:'https://www.flatpay.com/de/preise',myPOS:'https://www.mypos.com/de-de/pricing-and-fees'};
let started=false;
function markStarted(){ if(!started){ started=true; recordEvent('calculator_started',{businessType:business.value || 'allgemein',page:'kartenterminal'}); } }
function syncTurnover(source,target){ target.value=source.value; markStarted(); }
turnover.addEventListener('input',()=>syncTurnover(turnover,turnoverRange));
turnoverRange.addEventListener('input',()=>syncTurnover(turnoverRange,turnover));
eligible.addEventListener('input',()=>{eligibleLabel.textContent=`${eligible.value} %`;markStarted();});
business.addEventListener('change',markStarted); feePreference.addEventListener('change',markStarted);
function preferenceNote(plan){ if(feePreference.value==='avoid' && plan.monthlyFee>0) return 'Hat eine fixe Monatsgebühr.'; if(feePreference.value==='okay' && plan.monthlyFee>0) return 'Fixe Gebühr, dafür niedrigere Kartenrate möglich.'; return ''; }
function render(recordCompletion=false){
  const monthlyTurnover=Math.max(1,Number(turnover.value)||0), eligibleCardShare=Number(eligible.value)/100;
  const ranked=rankPlans({monthlyTurnover,eligibleCardShare});
  results.innerHTML=ranked.map((r,i)=>`<article class="result-card ${i===0?'best-cost':''}"><div class="result-top"><div><span class="rank">${i+1}</span><h3>${r.plan.provider} · ${r.plan.name}</h3></div><div class="cost"><strong>${formatEuro(r.monthlyCost)}</strong><span>/ Monat</span></div></div><div class="result-meta"><span>effektiv ${formatPercent(r.effectiveRate)}</span><span>${formatEuro(r.monthlyFee)} Grundgebühr</span></div>${i===0?'<p class="cost-badge">Niedrigster modellierter Kostenwert für deine Eingaben</p>':''}<p>${r.plan.note}</p>${r.turnoverDependent?'<p class="warning">Hoher Umsatz: Flatpay bezeichnet die Konditionen zugleich als umsatzabhängig/individuell. Vor Abschluss Angebot prüfen.</p>':''}${preferenceNote(r.plan)?`<p class="preference-note">${preferenceNote(r.plan)}</p>`:''}<a class="text-link provider-link" data-provider="${r.plan.provider.toLowerCase()}" href="${providerUrls[r.plan.provider]}" target="_blank" rel="nofollow noopener">Tarif beim Anbieter prüfen →</a></article>`).join('');
  results.querySelectorAll('.provider-link').forEach(a=>a.addEventListener('click',()=>recordEvent('provider_cta_clicked',{provider:a.dataset.provider,businessType:business.value || 'allgemein',page:'calculator'})));
  if(recordCompletion) recordEvent('calculator_completed',{businessType:business.value || 'allgemein',page:'calculator'});
}
form.addEventListener('submit',e=>{e.preventDefault();markStarted();render(true);results.scrollIntoView({behavior:'smooth',block:'start'});});
document.querySelectorAll('[data-provider]').forEach(a=>a.addEventListener('click',()=>recordEvent('provider_cta_clicked',{provider:a.dataset.provider,businessType:business.value || 'allgemein',page:'provider-summary'})));
eligibleLabel.textContent=`${eligible.value} %`; render(false);
