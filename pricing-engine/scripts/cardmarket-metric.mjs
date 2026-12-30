// Valuations are sales measures, never asking prices. Prefer the longer
// rolling window, except when multiple current signals corroborate an extreme.
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const near=(a,b)=>Math.max(a,b)<=3*Math.min(a,b);
function extreme(value,references,low){
 if(!positive(value))return true;
 const refs=references.filter(positive);
 if(positive(low)&&low>10*value&&refs.some(v=>v>10*value))return true;
 return refs.some((a,i)=>refs.slice(i+1).some(b=>near(a,b)&&
   (value>10*Math.max(a,b)||10*value<Math.min(a,b))));
}
export function preferredCardmarketMetric(guide,suffix=''){
 const get=k=>guide?.[k+suffix];
 const m=get('avg30'),w=get('avg7'),t=get('trend'),d=get('avg1'),a=get('avg'),l=get('low');
 if(positive(m)&&!extreme(m,[w,d,a],l))return {field:'avg30',amount:m,source:'Cardmarket 30-day avg'};
 if(positive(w)&&!extreme(w,[m,d,a],l))return {field:'avg7',amount:w,source:'Cardmarket 7-day avg'};
 if(positive(t)&&!extreme(t,[w,m,d,a],l))return {field:'trend',amount:t,source:'Cardmarket trend'};
 return null;
}
