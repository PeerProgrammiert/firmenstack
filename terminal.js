const input = document.getElementById('turnover');
const range = document.getElementById('turnoverRange');
const results = document.getElementById('terminalResults');

const eur = new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:2});

function models(turnover){
  const annual=turnover*12;
  return [
    {provider:'myPOS',plan:'One',cost:turnover*0.0129,detail:'1,29 % · 0 €/Monat',url:'https://www.mypos.com/de-de/pricing-and-fees'},
    {provider:'SumUp',plan:'Standard',cost:turnover*0.0139,detail:'1,39 % · 0 €/Monat',url:'https://www.sumup.com/de-de/preise/'},
    {provider:'SumUp',plan:'Zahlungen Plus',cost:turnover*0.0079+19,detail:'0,79 % + 19 €/Monat*',url:'https://www.sumup.com/de-de/preise/'},
    {provider:'myPOS',plan:'Plus',cost:turnover*0.0089+19,detail:'0,89 % + 19 €/Monat',url:'https://www.mypos.com/de-de/pricing-and-fees'},
    {provider:'myPOS',plan:'Pro',cost:turnover*0.0079+39,detail:'0,79 % + 39 €/Monat',url:'https://www.mypos.com/de-de/pricing-and-fees'},
    {provider:'Flatpay',plan:annual>200000?'> 200k Jahresumsatz':'< 200k Jahresumsatz',cost:turnover*(annual>200000?0.0099:0.0139),detail:(annual>200000?'0,99 %':'1,39 %')+' · 0 € Terminal',url:'https://www.flatpay.com/de/preise'}
  ].sort((a,b)=>a.cost-b.cost);
}

function render(){
  let v=Math.max(500,Math.min(30000,Number(input.value)||500));
  input.value=v; range.value=v;
  const ms=models(v); const best=ms[0];
  results.innerHTML=`
    <div class="calc-summary"><div><span>Günstigste Rechenoption</span><strong>${best.provider} ${best.plan}</strong></div><div class="big-cost">${eur.format(best.cost)}<small>/Monat</small></div></div>
    <div class="calc-list">${ms.slice(0,5).map((m,i)=>`<a href="${m.url}" target="_blank" rel="nofollow sponsored" class="calc-row ${i===0?'winner':''}"><div><b>${i+1}. ${m.provider} ${m.plan}</b><span>${m.detail}</span></div><strong>${eur.format(m.cost)}</strong></a>`).join('')}</div>
    <p class="calc-note">* SumUp Zahlungen Plus: 0,79 % gilt laut Anbieter für inländische EC- und Kreditkarten. Premium-, internationale und bestimmte Firmenkarten können anders berechnet werden. Hardwarekosten sind nicht in den Monatswerten enthalten.</p>`;
}
input.addEventListener('input',()=>{range.value=input.value;render();});
range.addEventListener('input',()=>{input.value=range.value;render();});
render();
