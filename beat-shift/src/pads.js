// Four original dance pictograms, with silhouettes matched to the action poses.
export const lanes = [
  {key:'D',name:'踢步',color:'#41deff', shape:`<circle cx="22" cy="10" r="5.6"/><path d="m22 18 8-3 9 4q3 2 1 4t-4 0l-6-2-3 3 6 9 11-6 11-3q5-1 4 3l-12 5-13 9-3 .2-9 5-8 14Q9 62 9 58l7-16 8-7-6-9-3 7-10 3q-3-1-1-4l7-4 4-10q3-2 7 0"/>`,
  },
  {key:'F',name:'挥臂',color:'#ae8bff', shape:`<circle cx="32" cy="9" r="5.5"/><path d="m27 16 10 1 9 1 13-2q4 0 2 4l-14 4-13 .3-2.7 11 12 5q2 1 2 3l1 15q-2 4-5 1l-3-13-14-5-5 6-14 11q-5 0-3-4l11-12 7-10 2-10-8 4q-3 1-3-2L8 15q0-4 4-2l4 7z"/>`},
  {key:'J',name:'跃起',color:'#ff669d', shape:`<circle cx="30.5" cy="13" r="5.5"/><path d="M24 20h12l8-7L50 3q4-3 4 2l-5 11-10 11-1 10 12 1q4 1 2 5l-9 10q-4 1-4-3l4-6-13 .5L20 60q-5 2-5-3l9-19-2-12-10-8-5-12q1-4 4-2l6 11z"/>`},
  {key:'K',name:'旋转',color:'#ffbc53', shape:`<circle cx="34" cy="9.6" r="5.4"/><path d="m28 16 11 2 9 7 10 2q4 3 0 4L46 30l-9-4-2 9 4 11-6 14q-5 3-5-2l4-12-4-6-5 8-14-3q-3-4 1-5l10 1 5-10 1-9-12-3-9-6q-1-4 3-3l10 5z"/><path d="M16 27C-5 30-3 39 36 37l3 4 5-6-7-3-.5 3C7 37 0 32 16 27M45 32c6-1 11-1.8 10-5 5 2 2 5-9 7z"/>`}
]
export function padMarkup({key,name,color,shape}){
  return `<button class="pad" style="--tone:${color}" aria-label="${key} ${name}"><kbd>${key}</kbd><span>${name}</span><svg viewBox="0 0 64 64" aria-hidden="true">${shape}</svg></button>`
}
