function generate(){
 let seed=30469;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 return ['红富士','蜜梨','脐橙'].map((name,j)=>{
 let prev=[640,510,730][j];
 let rows=Array.from({length:90},(_,i)=>{
 let date=new Date(Date.UTC(2026,8,i+1)).toISOString().slice(0,10);
 let o=prev+Math.round(12*rnd()-6),c=Math.max(150,o+Math.round(50*rnd()-25+6*Math.cos(i/6+j)));
 prev=c;
 return {date,o,h:Math.max(o,c)+1+Math.floor(18*rnd()),l:Math.min(o,c)-1-Math.floor(18*rnd()),c,v:Math.round(1800+3000*rnd()+950*Math.sin(i/6+j))};
 });return {name,rows}
 })
}
const markets=generate();
function summary(rows){
 const weight=rows.reduce((s,r)=>s+r.v,0);
 return [rows.at(-1).c/100,(rows.at(-1).c/rows[0].o-1)*100,rows.reduce((s,r)=>s+r.c*r.v,0)/(100*weight),weight]
}
// Prices are integer cents. Round the ratio once, with exact ties away from zero.
function percentText(open,close){
 const delta=close-open,scaled=Math.abs(delta)*10000;
 const units=Math.floor((2*scaled+open)/(2*open));
 return (delta<0&&units?'-':'')+Math.floor(units/100)+'.'+String(units%100).padStart(2,'0')
}
function ma(r,i){return i<4?null:r.slice(i-4,i+1).reduce((s,d)=>s+d.c,0)/500}
function csv(rows){return ['日期,开盘(元/kg),最高,最低,收盘,成交量(kg)',...rows.map(r=>[r.date,...[r.o,r.h,r.l,r.c].map(p=>(p/100).toFixed(2)),r.v].join(','))].join('\r\n')}
if(typeof module!=='undefined')module.exports={markets,summary,ma,csv,percentText}
