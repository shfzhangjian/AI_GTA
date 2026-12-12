import {clamp,mix} from './tracks.js'

export const weatherChoices=[
 ['track','赛道默认'],
 ['clear','晴天'],
 ['rain','雨天'],
 ['fog','浓雾'],
 ['dynamic','动态天气']
]
const modes=new Map(weatherChoices)
export const weatherMode=value=>modes.has(value)?value:'track'
export const weatherLabel=value=>modes.get(weatherMode(value))

const dry=Object.freeze({id:'clear',rain:0,wet:0,fog:0})
const defaultWeather=Object.freeze({...dry,id:'track'})
const rainstorm=Object.freeze({id:'rain',rain:.90,wet:.96,fog:.27})
const denseFog=Object.freeze({id:'fog',rain:0,wet:.12,fog:.91})

function easing(start,end,time){
 const progress=clamp((time-start)/(end-start),0,1)
 return progress*progress*(3-2*progress)
}

export function weatherAt(mode,seconds){
 if(mode==='clear')return dry
 if(mode==='rain')return rainstorm
 if(mode==='fog')return denseFog
 if(mode!=='dynamic')return defaultWeather
 const t=Math.max(0,seconds)%178
 const rain=.90*easing(12,32,t)*(1-easing(64,87,t))
 const wet=.96*easing(14,44,t)*(1-easing(78,150,t))
 const fog=.27*rain+.78*easing(116,137,t)*(1-easing(151,178,t))
 const id=rain>.10?'rain':fog>.29?'fog':wet>.25?'wet':'clear'
 return {id,rain,wet,fog}
}

export function weatherDescription(state,track){
 if(state.id==='wet')return '雨后湿地'
 if(state.id==='track')return track.weather
 return weatherLabel(state.id)
}

export function localWeather(weather,shelter){
 if(!shelter)return weather
 return {
  id:weather.id,
  rain:weather.rain*(1-shelter),
  wet:weather.wet*(1-.86*shelter),
  fog:weather.fog*(1-.94*shelter)
 }
}

export const wetGrip=(spec,weather)=>mix(1,spec.wetGrip,weather.wet)
export const visibilityPace=weather=>mix(1,.76,weather.fog)
