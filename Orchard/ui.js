const $=id=>document.getElementById(id),plot=$('plot'),ctx=plot.getContext('2d'),money=v=>(v/100).toFixed(2);
let rows,all,idx,step;
$('fruit').innerHTML=markets.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('');
for(let id of ['start','end']){
 let el=$(id);el.min=markets[0].rows[0].date;el.max=markets[0].rows.at(-1).date;
 el.onchange=()=>{
 if(!el.value||!el.validity.valid)el.value=id==='start'?el.min:el.max;
 if($('start').value>$('end').value)$(id==='start'?'end':'start').value=el.value;update()}
}
function range(i){$('start').value=markets[0].rows[i].date;$('end').value=$('end').max;update()}
$('full').onclick=()=>range(0);$('month').onclick=()=>range(60);$('fruit').onchange=update;
function update(){
 all=markets[+$('fruit').value].rows;rows=all.filter(d=>d.date>=$('start').value&&d.date<=$('end').value);idx=rows.length-1;
 let values=summary(rows);
 const display=[values[0].toFixed(2),percentText(rows[0].o,rows.at(-1).c),values[2].toFixed(2),values[3].toLocaleString('en-US')];
 $('metrics').innerHTML=['末日收盘 · 元/kg','区间涨跌 · %','加权均价 · 元/kg','累计成交 · kg'].map((title,i)=>'<article><small>'+title+'</small><b>'+display[i]+'</b></article>').join('');
 document.querySelector('aside').scrollTo(0,0);
 $('count').textContent='逐日行情　/　'+rows.length+' 天';
 $('details').innerHTML=rows.slice().reverse().map(d=>'<tr><td>'+[d.date,...[d.o,d.h,d.l,d.c].map(money),d.v].join('</td><td>')+'</td></tr>').join('');
 draw()
}
function draw(){
 let w=plot.clientWidth,h=plot.clientHeight,k=window.devicePixelRatio||1;
 plot.width=w*k;plot.height=h*k;ctx.scale(k,k);ctx.font='12px monospace';
 let m=rows.map(d=>ma(all,all.indexOf(d))),mn=Math.min(...rows.map(d=>d.l/100),...m.filter(v=>v!=null))-.03,mx=Math.max(...rows.map(d=>d.h/100),...m)+.03;
 let vol=Math.max(...rows.map(d=>d.v)),bottom=h-26,base=h-125;
 step=(w-56)/rows.length;
 const X=i=>50+(i+.5)*step,Y=p=>12+(mx-p)/(mx-mn)*(base-12);
 function line(x,y,a,b,color){ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
 ctx.fillStyle='#65756f';
 for(let i=0;i<=4;i++){let p=mn+i*(mx-mn)/4;line(48,Y(p),w,Y(p),'#e5eae6');ctx.fillText(p.toFixed(2),3,Y(p)+4)}
 ctx.fillText(vol,3,bottom-67);ctx.fillText('0',3,bottom);
 line(48,bottom-70,w,bottom-70,'#e5eae6');
 let stride=Math.max(1,Math.ceil(66/step));
 rows.forEach((d,i)=>{
 let x=X(i),b=Math.min(22,step*.68),color=d.c>=d.o?'#cf5e32':'#148579';
 ctx.fillStyle=color;line(x,Y(d.h/100),x,Y(d.l/100),color);
 ctx.fillRect(x-b/2,Y(Math.max(d.o,d.c)/100),b,Math.max(1,Math.abs(Y(d.o/100)-Y(d.c/100))));
 ctx.fillStyle=color+'99';ctx.fillRect(x-b/2,bottom,b,-70*d.v/vol);
 if(i%stride===0){ctx.fillStyle='#65756f';ctx.fillText(d.date.slice(5),Math.min(w-38,x-18),h-4)}
 if(i&&m[i-1]!=null){ctx.lineWidth=2;line(X(i-1),Y(m[i-1]),x,Y(m[i]),'#865ab0');ctx.lineWidth=1}
 else if(m[i]!=null&&i===rows.length-1){ctx.fillStyle='#865ab0';ctx.beginPath();ctx.arc(x,Y(m[i]),3,0,2*Math.PI);ctx.fill()}
 });
 let d=rows[idx];ctx.setLineDash([4,4]);line(X(idx),5,X(idx),bottom,'#364d43');
 $('probe').textContent=d.date+'　开 '+money(d.o)+'　高 '+money(d.h)+'　低 '+money(d.l)+'　收 '+money(d.c)+'　量 '+d.v+' kg　MA5 '+(m[idx]?.toFixed(3)??'—')
}
function select(i){idx=Math.max(0,Math.min(rows.length-1,i));draw()}
plot.onpointermove=plot.onpointerdown=e=>select(Math.floor((e.clientX-plot.getBoundingClientRect().left-50)/step));
plot.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(idx+(e.key==='ArrowRight'?1:-1))}};
$('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv(rows)],{type:'text/csv;charset=utf-8'}));a.download=markets[+$('fruit').value].name+'-'+rows[0].date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
window.onresize=draw;range(60)
