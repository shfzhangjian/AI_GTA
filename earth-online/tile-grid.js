export const sources={
  photo:(x,y)=>'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/9/'+y+'/'+x+'.jpg',
  relief:(x,y)=>'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/'+x+'/'+y+'.png'
};
export function grid(site){
  const lat=Math.max(-84.95,Math.min(84.95,site.lat));
  const x=(site.lon+180)/360*512,y=256*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI);
  const x0=Math.round(x)-1,y0=Math.max(0,Math.min(510,Math.round(y)-1));
  return {cx:(x-x0)*256,cy:(y-y0)*256,tiles:[0,1,2,3].map(i=>({
    x:(x0+i%2+512)%512,y:y0+(i>>1),dx:i%2*256,dy:(i>>1)*256
  }))};
}
