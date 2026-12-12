import assert from 'node:assert/strict'
import {catalog,policies,create,check,build,price,stats,goals,choose,tick} from '../src/sim.js'
import {plan,size} from '../src/map.js'

const idx=(x,z)=>x+z*size
const copy=s=>JSON.parse(JSON.stringify(s))
const start=(mode='normal')=>create(plan(mode),size,mode)
const firstChoice=s=>s.event.options.findIndex(o=>!o.disabled)

function validate(s){
  const a=stats(s)
  for(const k of ['income','expense','net','homes','jobs','power','water','waste','powerUse','waterUse','wasteUse','offline']){
    assert.ok(Number.isInteger(a[k]),k)
  }
  for(const k of ['happy','traffic','pollution','education','safety','health','employment']){
    assert.ok(a[k]>=0&&a[k]<=100,k)
  }
  assert.equal(a.net,a.income-a.expense)
  assert.equal(a.expense,a.policyCost+a.upkeep+a.debtCost)
  assert.equal(a.income,a.taxIncome+a.grant)
  assert.equal(a.connected.length,size**2)
  assert.equal(a.local.length,size**2)
  assert.ok(s.pop>=0&&s.pop<=a.homes)
  assert.ok(goals(s,a).every(g=>g.progress>=0&&g.progress<=1))
  assert.ok(s.history.length<=48)
  assert.ok(s.log.length<=36)
  if(s.event)assert.ok(firstChoice(s)>=0,'An event must have a usable option')
  return a
}

{
  const s=start(),a=validate(s)
  assert.equal(a.offline,0)
  assert.ok(a.net>0&&a.homes>s.pop&&a.jobs>0)
  const hall=s.tiles.findIndex(t=>t?.id==='hall')
  assert.ok(check(s,hall,'remove'))
  assert.ok(check(s,hall,'upgrade'))
  assert.ok(check(s,-1,'road'))
  assert.ok(check(s,size**2,'flat'))
  assert.ok(check(s,idx(0,0),'bridge'))
  assert.ok(check(s,idx(0,18),'road'))
  assert.ok(check(s,idx(0,18),'villa'))
  assert.ok(check(s,idx(0,0),'invalid'))
  const before=s.money
  assert.equal(build(s,idx(0,0),'villa',2),'')
  assert.equal(stats(s).offline,1)
  assert.equal(stats(s).homes,a.homes)
  assert.equal(s.tiles[0].rot,2)
  assert.equal(s.money,before-catalog.villa.cost)
  assert.ok(build(s,0,'high'))
  assert.equal(build(s,0,'remove'),'')
  assert.equal(s.tiles[0],null)
  s.money=0
  assert.ok(build(s,0,'high'))
  assert.equal(s.tiles[0],null)
}

{
  const tiles=Array(size**2).fill(null)
  const place=(x,z,id)=>tiles[idx(x,z)]={id,level:1,rot:0}
  place(10,16,'hall')
  place(10,17,'road')
  place(10,21,'road')
  place(11,21,'flat')
  const s=create(tiles,size)
  assert.equal(stats(s).offline,1)
  for(let z=18;z<=20;z++)assert.equal(build(s,idx(10,z),'bridge'),'')
  const i=idx(11,21)
  const linked=stats(s)
  assert.equal(linked.offline,0)
  assert.equal(linked.homes,catalog.flat.homes)
  for(let level=2;level<=3;level++){
    const cost=price(s,i,'upgrade'),before=s.money
    assert.equal(build(s,i,'upgrade'),'')
    assert.equal(s.money,before-cost)
    assert.equal(s.tiles[i].level,level)
  }
  assert.equal(stats(s).homes,2*catalog.flat.homes)
  assert.ok(build(s,i,'upgrade'))
  assert.equal(build(s,idx(10,19),'remove'),'')
  assert.equal(stats(s).homes,0)
}

{
  const s=start(),a=stats(s)
  for(const id in policies)s.policies[id]=true
  const b=validate(s)
  assert.ok(b.policyCost>0&&b.net<a.net)
  assert.ok(b.powerUse<a.powerUse&&b.waterUse<a.waterUse&&b.wasteUse<a.wasteUse)
  assert.ok(b.pollution<a.pollution&&b.traffic<a.traffic)
  assert.ok(b.health>=a.health&&b.education>=a.education)
  s.tax=20
  const c=stats(s)
  assert.ok(c.happy<b.happy&&c.income>b.income)
  const old=s.pop
  s.tax=10
  tick(s)
  assert.ok(s.pop>old)
  tick(s)
  assert.ok(s.event)
  const still=copy(s)
  tick(s)
  assert.deepEqual(s,still,'A pending decision must stop the calendar')
  assert.ok(choose(s,-1))
  assert.equal(choose(s,firstChoice(s)),'')
  assert.equal(choose(still,firstChoice(still)),'')
  tick(s)
  tick(still)
  assert.deepEqual(s,still,'Save/load must preserve event effects and RNG state')
  assert.equal(s.resolved,1)
}

{
  const s=start('empty')
  assert.equal(s.pop,0)
  assert.ok(s.money>start().money)
  const i=stats(s).connected.findIndex((ok,i)=>ok&&!s.tiles[i]&&i<18*size)
  assert.equal(build(s,i,'flat'),'')
  tick(s)
  assert.ok(s.pop>0)
  assert.ok(s.awarded.includes('settle'))
  assert.equal(s.awarded.filter(k=>k==='settle').length,1)
  const sandbox=start('sandbox')
  const before=sandbox.money
  for(const id of ['high','upgrade','upgrade','remove']){
    assert.equal(build(sandbox,0,id),'')
  }
  assert.equal(sandbox.money,before)
  sandbox.money=-50000
  tick(sandbox)
  tick(sandbox)
  validate(sandbox)
  assert.equal(choose(sandbox,firstChoice(sandbox)),'')
}

{
  const s=start()
  s.money=-3000
  tick(s)
  assert.equal(s.event.key,'debt')
  for(const o of [0,1]){
    const branch=copy(s)
    assert.equal(choose(branch,o),'')
    assert.ok(branch.money>0)
    const a=validate(branch)
    if(o===1)assert.ok(a.debtCost>0)
    const effect=branch.effects[0],duration=effect.months
    for(let i=0;i<duration;i++){
      tick(branch)
      if(branch.event)choose(branch,firstChoice(branch))
    }
    assert.ok(!branch.effects.includes(effect))
  }
}

{
  const s=start(),seen=new Set()
  let branches=0
  for(let month=0;month<1000;month++){
    tick(s)
    if(month%12===0)validate(s)
    if(s.event){
      if(!seen.has(s.event.key)){
        seen.add(s.event.key)
        for(let i=0;i<s.event.options.length;i++){
          const branch=copy(s),o=branch.event.options[i]
          if(o.disabled){
            assert.ok(choose(branch,i))
            assert.ok(branch.event)
          }else{
            const before=branch.money
            assert.equal(choose(branch,i),'')
            assert.equal(branch.money,before+o.cash)
            assert.equal(branch.event,null)
            if(o.effect)assert.ok(branch.effects.some(e=>e.name===o.title))
            validate(branch)
            branches++
          }
        }
      }
      assert.equal(choose(s,firstChoice(s)),'')
    }
  }
  assert.ok(seen.size>=18)
  assert.ok(s.awarded.includes('books')&&s.awarded.includes('events'))
  assert.equal(s.awarded.length,new Set(s.awarded).size)
  console.log('Sim OK:',s.month,'months,',seen.size,'events,',branches,'event choices + 2 debt paths,',Object.keys(catalog).length,'assets.')
}

// Full campaign from the supplied map without external grants, sandbox or save edits.
{
  const s=start()
  function advance(){
    tick(s)
    if(s.event)assert.equal(choose(s,firstChoice(s)),'')
  }
  function buy(i,id){
    while(s.money<price(s,i,id)+1500&&s.month<260)advance()
    assert.equal(build(s,i,id),'')
  }
  s.tax=11
  const projects=[
    [9,21,'high'],[18,23,'bus'],[19,23,'park'],[20,23,'park'],[20,21,'police'],
    [14,6,'road'],[14,7,'road'],[15,6,'bus'],[21,8,'bus'],[21,11,'bus'],
    [21,17,'bus'],[7,15,'park']
  ]
  for(const [x,z,id] of projects)buy(idx(x,z),id)
  for(const id in policies)s.policies[id]=true
  for(let i=0;i<8;i++)advance()
  for(let level=1;level<3;level++){
    for(let i=0;i<s.tiles.length;i++){
      const t=s.tiles[i]
      if(t&&!['road','bridge','hall'].includes(t.id))buy(i,'upgrade')
    }
  }
  s.tax=8
  for(let i=0;i<60;i++)advance()
  const a=validate(s)
  assert.equal(a.offline,0)
  assert.ok(s.money>0&&s.pop>=15000)
  assert.ok(goals(s,a).every(g=>g.done))
  console.log('Campaign OK:',s.month,'months,',s.pop,'residents,',s.awarded.length,'milestones.')
}
