(function(root){
function solve(items,wires){
const source=items.find(i=>i.id==="battery"||i.id==="cell"),voltage=Math.max(0,Number(source&&source.value)||0),parent=new Map();
const find=x=>{if(!parent.has(x))parent.set(x,x);let p=parent.get(x);if(p!==x){p=find(p);parent.set(x,p)}return p},unite=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent.set(a,b)};
const terminals=["battery","cell","lamp","resistor","rheostat","switch","ammeter","voltmeter","multimeter"];
items.forEach(i=>{if(terminals.includes(i.id)){find(i.uid+":L");find(i.uid+":R")}});
wires.forEach(w=>unite(w.a,w.b));items.filter(i=>i.id==="switch"&&i.closed).forEach(i=>unite(i.uid+":L",i.uid+":R"));
const edges=[];items.forEach(i=>{
if(["lamp","resistor","rheostat"].includes(i.id))edges.push({it:i,a:find(i.uid+":L"),b:find(i.uid+":R"),r:Math.max(.1,Number(i.value)||1),kind:"load"});
if(i.id==="ammeter"||i.id==="multimeter")edges.push({it:i,a:find(i.uid+":L"),b:find(i.uid+":R"),r:.001,kind:"ammeter"});

});
const pPlus=source?find(source.uid+":L"):null,pMinus=source?find(source.uid+":R"):null,reachable=new Set(pPlus===null?[]:[pPlus]);let walk=true;
while(walk){walk=false;edges.forEach(e=>{if(reachable.has(e.a)&&!reachable.has(e.b)){reachable.add(e.b);walk=true}if(reachable.has(e.b)&&!reachable.has(e.a)){reachable.add(e.a);walk=true}})}
const probeNodes=items.filter(i=>i.id==="voltmeter").flatMap(i=>[i.probeA,i.probeB].filter(Boolean).map(p=>find(p)));
let nodes=edges.filter(e=>reachable.has(e.a)||reachable.has(e.b)).flatMap(e=>[e.a,e.b]).filter(n=>reachable.has(n));nodes.push(...probeNodes.filter(n=>reachable.has(n)));
if(pPlus!==null){nodes.push(pPlus);if(reachable.has(pMinus))nodes.push(pMinus);nodes=[...new Set(nodes)]}
const potentials=new Map();let solved=false;const shorted=!!source&&pPlus===pMinus;
if(source&&!shorted&&reachable.has(pMinus)&&nodes.length){
const unknown=nodes.filter(n=>n!==pPlus&&n!==pMinus),idx=new Map(unknown.map((n,i)=>[n,i])),A=unknown.map(()=>unknown.map(()=>0)),B=unknown.map(()=>0);
edges.forEach(e=>{if(e.a===e.b)return;const g=1/e.r,ia=idx.get(e.a),ib=idx.get(e.b);
if(ia!==undefined){A[ia][ia]+=g;if(ib!==undefined)A[ia][ib]-=g;else B[ia]+=g*(e.b===pPlus?voltage:0)}
if(ib!==undefined){A[ib][ib]+=g;if(ia!==undefined)A[ib][ia]-=g;else B[ib]+=g*(e.a===pPlus?voltage:0)}});
let valid=true;for(let c=0;c<unknown.length;c++){let pivot=c;for(let r=c+1;r<unknown.length;r++)if(Math.abs(A[r][c])>Math.abs(A[pivot][c]))pivot=r;
if(Math.abs(A[pivot]&&A[pivot][c]||0)<1e-12){valid=false;break}
[A[c],A[pivot]]=[A[pivot],A[c]];[B[c],B[pivot]]=[B[pivot],B[c]];const d=A[c][c];for(let j=c;j<unknown.length;j++)A[c][j]/=d;B[c]/=d;
for(let r=0;r<unknown.length;r++){if(r===c)continue;const k=A[r][c];if(!k)continue;for(let j=c;j<unknown.length;j++)A[r][j]-=k*A[c][j];B[r]-=k*B[c]}}
if(valid){potentials.set(pPlus,voltage);potentials.set(pMinus,0);unknown.forEach((n,i)=>potentials.set(n,B[i]));solved=true}}
let sourceCurrent=0;edges.forEach(e=>{const va=potentials.get(e.a),vb=potentials.get(e.b);e.current=solved&&va!==undefined&&vb!==undefined?(va-vb)/e.r:0;e.drop=solved&&va!==undefined&&vb!==undefined?va-vb:0;
if(e.a===pPlus)sourceCurrent+=e.current;else if(e.b===pPlus)sourceCurrent-=e.current;
if(e.kind==="load"){e.it.readingCurrent=Math.abs(e.current);e.it.readingVoltage=Math.abs(e.drop)}
if(e.kind==="ammeter"){const seen=new Set([e.a]);let changed=true;while(changed){changed=false;edges.forEach(other=>{if(other===e)return;if(seen.has(other.a)&&!seen.has(other.b)){seen.add(other.b);changed=true}if(seen.has(other.b)&&!seen.has(other.a)){seen.add(other.a);changed=true}})}e.it.reading=solved&&!seen.has(e.b)?Math.abs(e.current):null}});
items.filter(i=>i.id==="voltmeter").forEach(m=>{const a=m.probeA?find(m.probeA):null,b=m.probeB?find(m.probeB):null,va=a!==null?potentials.get(a):undefined,vb=b!==null?potentials.get(b):undefined;m.reading=solved&&va!==undefined&&vb!==undefined?Math.abs(va-vb):null});
const loadEdges=edges.filter(e=>e.kind==="load"),validLoads=loadEdges.filter(e=>Math.abs(e.current)>1e-9),equivalent=solved&&Math.abs(sourceCurrent)>1e-9?voltage/Math.abs(sourceCurrent):null;
return {source,voltage,edges,solved,shorted,sourceCurrent,loadEdges,validLoads,equivalent};
}
const api={solve};if(typeof module!=="undefined"&&module.exports)module.exports=api;root.FrahooshCircuitEngine=api;
})(typeof globalThis!=="undefined"?globalThis:this);
