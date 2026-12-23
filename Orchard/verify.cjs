const {markets,summary,ma,csv}=require('./data.js'),assert=require('node:assert/strict');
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
 assert.equal(total,z);assert.equal(last,rows[j].c/100);assert(Math.abs(avg-sum/z/100)<1e-9);assert(Math.abs(p-100*(rows[j].c-d.o)/d.o)<1e-9);n++
 }
 }
 assert.equal(csv(rows).split('\r\n').length,91)
}
console.log(n+' intervals passed')
