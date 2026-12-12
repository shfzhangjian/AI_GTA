// Standard Gamepad layout uses the same two sticks as the touch interface.
const axis=x=>Math.abs(x)>.13?(Math.abs(x)-.13)/.87*Math.sign(x):0
let previous=[],index=null
export function gamepad(onEdge){
  let devices
  try{devices=navigator.getGamepads?.()}catch{return null}
  const device=devices&&Array.from(devices).find(d=>d?.connected&&d.mapping==='standard')
  if(!device){index=null;previous=[];return null}
  const buttons=device.buttons.map(b=>b.pressed)
  if(index===device.index){
    const actions={0:'confirm',1:'back',2:'reset',3:'switch',9:'menu'}
    for(const key in actions)if(buttons[key]&&!previous[key])onEdge(actions[key])
  }
  previous=buttons;index=device.index
  const a=device.axes
  return {turn:axis(a[0]),lift:-axis(a[1]),strafe:axis(a[2]),forward:-axis(a[3]),boost:buttons[0]||buttons[7]}
}
