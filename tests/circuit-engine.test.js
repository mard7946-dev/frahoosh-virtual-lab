const test=require('node:test');
const assert=require('node:assert/strict');
const {solve}=require('../assets/circuit-engine.js');

const near=(actual,expected,tol=1e-6)=>assert.ok(Math.abs(actual-expected)<=tol,actual+' is not within '+tol+' of '+expected);
const item=(uid,id,value=0,closed=true)=>({uid,id,value,closed});
const wire=(a,b)=>({a,b});
function build(loads,extra=[]){
 const battery=item('B','battery',6),parts=[battery,...loads,...extra],wires=[];
 const first=loads[0];if(!first)return {items:parts,wires};
 wires.push(wire('B:L',first.uid+':L'));
 for(let i=0;i<loads.length-1;i++)wires.push(wire(loads[i].uid+':R',loads[i+1].uid+':L'));
 wires.push(wire(loads[loads.length-1].uid+':R','B:R'));
 return {items:parts,wires};
}
test('series circuit: 6 V across two 10 ohm loads',()=>{
 const a=item('R1','resistor',10),b=item('R2','lamp',10),c=build([a,b]),r=solve(c.items,c.wires);
 assert.equal(r.solved,true);near(r.current??Math.abs(r.sourceCurrent),.3);near(r.equivalent,20);
 near(a.readingVoltage,3);near(b.readingVoltage,3);near(a.readingCurrent,.3);near(b.readingCurrent,.3);
});
test('parallel circuit: two 10 ohm branches',()=>{
 const battery=item('B','battery',6),a=item('R1','resistor',10),b=item('R2','lamp',10);
 const items=[battery,a,b],wires=[wire('B:L','R1:L'),wire('B:L','R2:L'),wire('R1:R','B:R'),wire('R2:R','B:R')],r=solve(items,wires);
 assert.equal(r.solved,true);near(Math.abs(r.sourceCurrent),1.2);near(r.equivalent,5);
 near(a.readingVoltage,6);near(b.readingVoltage,6);near(a.readingCurrent,.6);near(b.readingCurrent,.6);
});
test('mixed series-parallel network obeys Kirchhoff current and voltage rules',()=>{
 const battery=item('B','battery',6),series=item('S','resistor',10),a=item('A','lamp',10),b=item('C','resistor',10);
 const items=[battery,series,a,b],wires=[wire('B:L','S:L'),wire('S:R','A:L'),wire('S:R','C:L'),wire('A:R','B:R'),wire('C:R','B:R')],r=solve(items,wires);
 assert.equal(r.solved,true);near(r.equivalent,15);near(Math.abs(r.sourceCurrent),.4);
 near(series.readingVoltage,4);near(a.readingVoltage,2);near(b.readingVoltage,2);
 near(a.readingCurrent,.2);near(b.readingCurrent,.2);
});
test('open switch interrupts the circuit and produces no load current',()=>{
 const battery=item('B','battery',6),sw=item('SW','switch',0,false),load=item('L','lamp',10);
 const items=[battery,sw,load],wires=[wire('B:L','SW:L'),wire('SW:R','L:L'),wire('L:R','B:R')],r=solve(items,wires);
 assert.equal(r.solved,false);near(load.readingCurrent||0,0);
});
test('direct source-terminal connection is reported as a short circuit',()=>{
 const battery=item('B','battery',6),r=solve([battery],[wire('B:L','B:R')]);
 assert.equal(r.shorted,true);assert.equal(r.solved,false);
});
test('ammeter in series reports the circuit current',()=>{
 const battery=item('B','battery',6),meter=item('M','ammeter'),load=item('L','resistor',10);
 const items=[battery,meter,load],wires=[wire('B:L','M:L'),wire('M:R','L:L'),wire('L:R','B:R')],r=solve(items,wires);
 assert.equal(r.solved,true);near(meter.reading,6/10.001,1e-6);near(load.readingCurrent,meter.reading,1e-6);
});
test('voltmeter probes measure the potential difference between selected nodes',()=>{
 const battery=item('B','battery',6),load=item('L','resistor',10),meter=item('V','voltmeter');
 meter.probeA='L:L';meter.probeB='L:R';
 const items=[battery,load,meter],wires=[wire('B:L','L:L'),wire('L:R','B:R')],r=solve(items,wires);
 assert.equal(r.solved,true);near(meter.reading,6,1e-4);
});
test('unconnected source and load are not falsely treated as a solved circuit',()=>{
 const battery=item('B','battery',6),load=item('L','lamp',10),r=solve([battery,load],[]);
 assert.equal(r.solved,false);near(load.readingCurrent||0,0);
});

test('ammeter refuses a parallel placement that is not in series',()=>{
 const battery=item('B','battery',6),load=item('L','resistor',10),meter=item('M','ammeter');
 const items=[battery,load,meter],wires=[wire('B:L','L:L'),wire('B:L','M:L'),wire('L:R','B:R'),wire('M:R','B:R')],r=solve(items,wires);
 assert.equal(r.solved,true);assert.equal(meter.reading,null);
});
test('changing rheostat resistance changes current on the next solve',()=>{
 const battery=item('B','battery',6),rheostat=item('RH','rheostat',20);
 const items=[battery,rheostat],wires=[wire('B:L','RH:L'),wire('RH:R','B:R')];
 let result=solve(items,wires);near(Math.abs(result.sourceCurrent),.3);
 rheostat.value=30;result=solve(items,wires);near(Math.abs(result.sourceCurrent),.2);
});
