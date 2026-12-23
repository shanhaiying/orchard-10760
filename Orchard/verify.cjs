const {markets,summary,ma,csv,percentText}=require('./data.js'),assert=require('node:assert/strict');
assert.equal(percentText(640,708),'10.63');
assert.equal(percentText(640,572),'-10.63');
assert.equal(percentText(640,640),'0.00');
let n=0;
for(let {rows} of markets){
 assert.equal(rows.length,90);
 for(let i=0;i<90;i++){
 let d=rows[i];assert.equal(d.date,new Date(Date.UTC(2026,8,i+1)).toISOString().slice(0,10));
 assert(d.h>=Math.max(d.c,d.o)&&d.l<=Math.min(d.c,d.o)&&d.v>0);
 assert.equal(ma(rows,i),i<4?null:(d.c+rows[i-1].c+rows[i-2].c+rows[i-3].c+rows[i-4].c)/500);
 let z=0,sum=0;
 for(let j=i;j<90;j++){
 z+=rows[j].v;sum+=rows[j].v*rows[j].c;
 const [last,p,avg,total]=summary(rows.slice(i,j+1));
   const num=BigInt(rows[j].c-d.o)*10000n,den=BigInt(d.o);
   const abs=num<0n?-num:num;
   const cents=abs/den+(2n*(abs%den)>=den?1n:0n);
   assert.equal(percentText(d.o,rows[j].c),((num<0n?-1:1)*Number(cents)/100).toFixed(2));
 assert.equal(total,z);assert.equal(last,rows[j].c/100);assert(Math.abs(avg-sum/z/100)<1e-9);assert(Math.abs(p-100*(rows[j].c-d.o)/d.o)<1e-9);n++
 }
 }
 assert.equal(csv(rows).split('\r\n').length,91)
}
console.log(n+' intervals passed')
