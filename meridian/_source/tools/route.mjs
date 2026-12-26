import path from 'node:path'
export async function route(p){
 await p.route('http://meridian.test/**',r=>{
  const u=new URL(r.request().url())
  const file=path.resolve('dist',u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1)))
  return r.fulfill({path:file})
 })
}
