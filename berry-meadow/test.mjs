import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {makeQuiz} from './src/questions.js'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[]
page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,540))})
page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
page.setDefaultTimeout(4300)
const tap=async a=>{await page.locator('[data-a="'+a+'"]').last().click({timeout:4300})}
const wait=async (n=300)=>page.waitForTimeout(n)
const shot=async name=>{await wait(290);await page.screenshot({path:'/tmp/bt-'+name+'.png'})}
const S=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('strawberry.meadow.save.1')))
try{
 await page.goto(pathToFileURL('release/莓莓小农场.html').href)
 await wait(900)
 await page.mouse.click(637,518);await wait()
 console.log('farm',JSON.stringify((await S())?.bag))
 assert.equal((await S())?.bag?.strawberry,1)
 await page.mouse.click(725,579);await shot('seeds')
 await tap('choose:carrot');await wait(100)
 await page.mouse.click(725,579);await wait(100)
 assert.ok((await S()).fields[9].wet)
 await tap('tool:basket');await tap('all');await tap('bag');await shot('bag')
 await tap('order');await tap('close')
 const [x,y]=await page.locator('.mark.love').evaluate(e=>[parseFloat(e.style.left),parseFloat(e.style.top)])
 await page.mouse.click(x,y+66)
 for(let j=1;j<=3;j++){await tap('feed:0');assert.equal((await S()).fed[0],j)}
 await shot('pet');await tap('hidefeed')
 await tap('bag');await tap('sellall');await tap('close')
 await tap('tasks');await shot('tasks');await tap('claim:0');await tap('close')
 await tap('tool:build');await shot('build')
 await page.mouse.click(725,579);await wait(150)
 await tap('find');await wait(150);await shot('sites')
 console.log('moving tile',await page.locator('#hint').textContent())
 await tap('place');await wait(300)
 assert.notEqual((await S()).layout[9][0],.6419999999999999)
 assert.equal((await S()).fields[9].kind,'carrot')
 await tap('center');await tap('buy:pot');await tap('find');await shot('position');console.log('pos',await page.locator('#hint').textContent())
 await tap('rotate');await tap('place');await wait()
 if(await page.locator('[data-a="cancel"]').count()){await page.mouse.click(193,755);await tap('place');await wait()}
 assert.equal((await S()).furniture.length,10)
 await tap('finishbuild');await tap('center');await tap('study');await tap('grade:6');await shot('study')
 for(let s of ['math','english']){
  let all=makeQuiz(6,s,30)
  await tap('quiz:'+s)
  for(let i=0;i<5;i++){
   const question=await page.locator('.question').textContent()
   const q=all.find(t=>t.question===question)
   const j=(await page.locator('.option').allTextContents()).findIndex(txt=>txt.slice(1)===q.options[q.answer])
   await tap('answer:'+j)
   if(i===0)await shot('question-'+s)
   await tap('next')
  }
  await shot('score-'+s)
  assert.ok((await S()).unlocks[s]);await tap('study')
 }
 await tap('close')
 await tap('arcade');await shot('arcade');await tap('play:memory')
 await tap('flip:0');await tap('flip:1');await shot('pair')
 await wait(850)
 const cards=await page.locator('.card img').evaluateAll(nodes=>nodes.map(n=>n.src))
 for(let i=0;i<12;i++){
  const j=cards.lastIndexOf(cards[i])
  if(j!==i&&!await page.locator('.card').nth(i).evaluate(e=>e.classList.contains('found'))){await tap('flip:'+i);await tap('flip:'+j)}
 }
 await wait(690);await shot('prize')
 assert.ok((await S()).records.memory);await tap('close')
 await tap('profile');await tap('roof:3');await wait();await shot('roof');assert.equal((await S()).roof,'#7873e2')
 await tap('profile');await page.locator('input').fill('桃子布丁');await tap('rename');await tap('close')
 await page.reload();await wait(1300)
 assert.equal(await page.locator('#name').textContent(),'桃子布丁')
 await page.setViewportSize({width:390,height:844})
 await tap('tool:seed');await shot('mobile-seed')
 await tap('choose:blueberry');await tap('all');await tap('tool:water');await tap('all')
 await shot('mobile-field')
 await tap('tool:build');await shot('mobile-build')
 await tap('finishbuild');await tap('arcade');await shot('mobile-arcade')
 await tap('close')
 await page.setViewportSize({width:844,height:390});await shot('landscape')
 console.log('QA passed',(await S()).counts);assert.equal(errors.length,0)
} finally {await shot('end').catch(()=>{});await browser.close()}
process.exit(0)
