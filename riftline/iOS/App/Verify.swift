#if DEBUG
import WebKit
extension GameController {
    func runVerificationIfRequested() {
        guard ProcessInfo.processInfo.arguments.contains("-verifyGame"),
              let page = view.subviews.compactMap({ $0 as? WKWebView }).first,
              page.url?.scheme == "riftline" else { return }
        page.callAsyncJavaScript(#"""
        const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
        const get=s=>document.querySelector(s)
        for(let i=0;i<140&&!get('#preview').naturalWidth;i++)await wait(100)
        if(!get('#preview').naturalWidth)throw Error('Loadout did not load')
        get('#loadout').click()
        const items=document.querySelectorAll('[data-gun]').length
        const slots=()=>[0,1,2].map(slot=>{
          get('[data-slot="'+slot+'"]').click()
          return Number(get('[data-mod][aria-pressed=true]')?.dataset.mod || 0)
        })
        const select=ids=>{
          const current=slots()
          for(const [slot,value] of ids.entries()){
            if(current[slot]===value)continue
            get('[data-slot="'+slot+'"]').click()
            get('[data-mod="'+(value||current[slot])+'"]').click()
          }
        }
        const initial=slots()
        const choose=id=>{
          get('#mapInfo').click()
          get('[data-map="'+id+'"]').click()
        }
        select([1,1,2])
        const installed=slots()
        const count=get('#modCount').textContent
        const fits=get('#dialog').scrollHeight<=get('#dialog').clientHeight+1
        const capacity=Number(get('#benchStats>div:nth-child(3) strong').textContent)
        get('[data-act="back"]').click()
        get('#mapInfo').click()
        const original=get('[data-map][aria-pressed=true]').dataset.map
        const cards=[...document.querySelectorAll('[data-map]')]
        for(let i=0;i<50&&!cards.every(b=>b.querySelector('img').naturalWidth);i++)await wait(100)
        const previews=cards.filter(b=>b.querySelector('img').naturalWidth>0).length
        get('[data-act="back"]').click()
        const selectRole=i=>{
          get('#operatorBtn').click()
          get('[data-role="'+i+'"]').click()
          get('[data-act=useRole]').click()
        }
        const names=['堡垒','闪狐','青禾','雷隼']
        const originalRole=names.indexOf(get('#roleName').textContent)
        const result={ok:items===7&&previews===6&&fits&&installed.join()==="1,1,2",installed,count,fits,capacity,items,previews,version:get('footer small').textContent,resolution:[innerWidth,innerHeight],maps:[]}
        try {
          for(const [role,id] of [3,4,5,0].entries()){
            selectRole(role)
            choose(id)
            const expected=get('#mapName').textContent
            get('#start').click()
            for(let i=0;i<120&&get('#hud').hidden;i++)await wait(100)
            if(get('#hud').hidden)throw Error('Cannot enter '+expected)
            await wait(650)
            const canvas=get('#viewport')
            const gl=canvas.getContext('webgl2')
            const name=get('#location').textContent
            const rendered=!!gl&&!gl.isContextLost()&&canvas.width>0&&Number(get('#rounds').textContent)>0
            result.controlWidth=get('[data-key=fire]').clientWidth
            const total=Number(get('#reserve').textContent.replace('/',''))
            const operator=get('.operatorMark b').textContent
            const armor=Number(get('.armorValue').textContent)
            const press=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}))
            press('KeyQ')
            await wait(320)
            const active=get('[data-key=skill]').dataset.phase
            press('KeyC')
            await wait(350)
            const slide=get('[data-key=slide]').dataset.phase
            result.maps.push({id,name,rendered,total,operator,armor,active,slide})
            result.ok &&= operator===names[role]&&armor===[60,30,40,35][role]&&
              ['cooling','active'].includes(active)&&['active','cooling'].includes(slide)
            result.ok &&= total===capacity && document.querySelectorAll('#activeMods i').length===3
            result.ok &&= rendered&&name===expected
            get('#pauseBtn').click()
            get('[data-act="exit"]').click()
            await wait(270)
            result.ok &&= !get('#lobby').hidden&&get('#hud').hidden
          }
        } finally {
          if(!get('#hud').hidden){
            if(!get('[data-act="exit"]'))get('#pauseBtn').click()
            get('[data-act="exit"]')?.click()
          }
          if(!get('#lobby').hidden){
            selectRole(originalRole)
            choose(original)
            get('#loadout').click()
            select(initial)
            result.restored=slots().join()===initial.join()
            result.ok &&= result.restored
            get('[data-act="back"]').click()
          }
        }
        return JSON.stringify(result)
        """#, arguments: [:], in: nil, in: .page) { result in
            let line: String
            switch result {
            case .success(let v): line = v as? String ?? "No result"
            case .failure(let e): line = String(describing:e)
            }
            print("Riftline verification",line)
            let path = URL.cachesDirectory.appendingPathComponent("RiftlineVerification.txt")
            try? line.write(to: path, atomically: true, encoding: .utf8)
        }
    }
}
#endif
