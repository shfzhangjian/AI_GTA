import countryRows from './assets/countries.json';
import cityRows from './assets/cities.json';
import roadLines from './assets/roads.json';
import aviation from './assets/aviation.json';
import marine from './assets/marine.json';
import elements from './assets/satellites.json';
import photo from './assets/shanghai.webp';

export const EARTH_RADIUS = 6371;
export const MOON_RADIUS = 1737.4;
export const MOON_DISTANCE = 384400;
export const HOME = { lat: 25, lon: 103, distance: 3.28 };
export const layers = [
  ['borders', '国家边界', 'globe', '#75dbcb', true],
  ['cities', '城市与地标', 'city', '#efb17f', true],
  ['roads', '主要道路', 'road', '#d7b48b', false],
  ['air', '民航网络', 'plane', '#ff9f60', true],
  ['marine', '海运航线', 'ship', '#57c9d1', true],
  ['orbit', '卫星轨道', 'orbit', '#b7a8f2', true],
  ['sunlight', '昼夜光照', 'moon', '#f1c28c', false],
  ['defense', '防务档案', 'shield', '#d6958c', false],
];
export const labels = {
  city: ['城市', 'city'], country: ['国家 / 地区', 'globe'], landmark: ['地标', 'landmark'],
  airport: ['民用机场', 'plane'], flight: ['模拟航班', 'plane'], port: ['港口', 'ship'],
  vessel: ['模拟船舶', 'ship'], satellite: ['民用卫星', 'orbit'], ocean: ['海洋', 'waves'],
  location: ['自选地点', 'pin'], moon: ['地月系统', 'moon'],
};
const regionNames = { Asia:'亚洲', Europe:'欧洲', Africa:'非洲', Oceania:'大洋洲', 'North America':'北美洲', 'South America':'南美洲', Antarctica:'南极洲', 'Seven seas (open ocean)':'大洋' };
export const countries = countryRows.map(([code, name, en, lat, lon, region, polygons]) => ({
  id:code, kind:'country', code, country:code, name, en, lat, lon, region:regionNames[region] || region, polygons
}));
export const countryIndex = new Map(countries.map(country => [country.id, country]));
export const cities = cityRows.map(([id, name, en, lat, lon, country, rank]) => ({id:String(id), kind:'city', name, en, lat, lon, country, rank}));
export const shanghai = cities.find(city => city.en === 'Shanghai');
Object.assign(shanghai, { name:'上海', photo, caption:'浦东 · 陆家嘴', code:'CN · SHA',
  description:'位于长江入海口。沿黄浦江查看陆家嘴地标，或跟随航班和货轮探索跨洋交通。', region:'中国 · 东亚' });
const landmarksRows = [
  ['oriental','东方明珠塔','Oriental Pearl Tower',31.2397,121.4998,'CHN'],
  ['shanghai-tower','上海中心大厦','Shanghai Tower',31.2355,121.5056,'CHN'],
  ['forbidden','故宫','Forbidden City',39.9163,116.3972,'CHN'],
  ['tokyo-tower','东京塔','Tokyo Tower',35.6586,139.7454,'JPN'],
  ['marina','滨海湾金沙','Marina Bay Sands',1.2834,103.8607,'SGP'],
  ['taj','泰姬陵','Taj Mahal',27.1751,78.0421,'IND'],
  ['burj','哈利法塔','Burj Khalifa',25.1972,55.2744,'ARE'],
  ['giza','吉萨金字塔','Giza Pyramids',29.9792,31.1342,'EGY'],
  ['eiffel','埃菲尔铁塔','Eiffel Tower',48.8584,2.2945,'FRA'],
  ['colosseum','罗马斗兽场','Colosseum',41.8902,12.4922,'ITA'],
  ['big-ben','大本钟','Big Ben',51.5007,-.1246,'GBR'],
  ['liberty','自由女神像','Statue of Liberty',40.6892,-74.0445,'USA'],
  ['golden-gate','金门大桥','Golden Gate Bridge',37.8199,-122.4783,'USA'],
  ['sydney-opera','悉尼歌剧院','Sydney Opera House',-33.8568,151.2153,'AUS'],
  ['christ','里约热内卢基督像','Christ the Redeemer',-22.9519,-43.2105,'BRA'],
  ['machu','马丘比丘','Machu Picchu',-13.1631,-72.5450,'PER'],
  ['table','桌山','Table Mountain',-33.9628,18.4098,'ZAF'],
  ['moai','摩艾石像','Moai',-27.1259,-109.2771,'CHL'],
];
export const landmarks = landmarksRows.map(([id,name,en,lat,lon,country]) => ({id,name,en,lat,lon,country,kind:'landmark'}));

const airportNames = { PVG:'上海浦东国际机场', SHA:'上海虹桥国际机场', HND:'东京羽田机场', NRT:'东京成田机场',
  SIN:'新加坡樟宜机场', PEK:'北京首都国际机场', PKX:'北京大兴国际机场', ICN:'首尔仁川国际机场',
  HKG:'香港国际机场', SYD:'悉尼机场', JFK:'纽约肯尼迪国际机场', LHR:'伦敦希思罗机场',
  CDG:'巴黎戴高乐机场', DXB:'迪拜国际机场', LAX:'洛杉矶国际机场', SFO:'旧金山国际机场',
  DEL:'德里英迪拉·甘地国际机场', BKK:'曼谷素万那普机场', CAN:'广州白云国际机场' };
const code3 = new Map(countryRows.map(row => [row[0], row[0]]));
const regionDisplay = new Intl.DisplayNames(['en'], {type:'region',fallback:'none'});
const regionByName = new Map(countries.map(country => [country.en,country.id]));
export const airports = aviation.airports.map(([code,icao,en,city,iso,lat,lon,heading]) => ({
  id:code, kind:'airport', code, icao, name:airportNames[code] || en, en, city, iso, lat, lon, heading,
  country:code3.get(iso) || regionByName.get(regionDisplay.of(iso)),
}));
export const airportIndex = new Map(airports.map(airport => [airport.id, airport]));
export const airLinks = aviation.links.map(([a,b,count]) => ({a:airports[a],b:airports[b],count}));
const primaryCodes = 'PVG SHA PEK CAN HKG SIN BKK NRT HND ICN TPE MNL KUL CGK SYD MEL PER AKL DEL BOM DXB DOH IST CAI NBO JNB LHR CDG AMS FRA MAD FCO HEL ARN SVO JFK LAX SFO SEA YVR YYZ ORD ATL DFW MEX GRU EZE LIM SCL HNL'.split(' ');
export const hubs = primaryCodes.map(code => airportIndex.get(code)).filter(Boolean);
const showcase = new Set('PVG-NRT PVG-SIN PVG-SYD PVG-SFO PVG-PEK PVG-BKK PVG-ICN PVG-HKG SHA-CAN PEK-HND HND-SIN NRT-LAX ICN-SIN HKG-SYD SIN-LHR SIN-DEL SIN-PER SIN-SYD BKK-ICN KUL-ICN CGK-HKG MNL-NRT SYD-AKL DXB-DEL DXB-SIN DXB-FRA DXB-SYD DOH-SIN IST-DXB LHR-JFK LHR-DXB LHR-CDG CDG-CAI CDG-JNB AMS-JFK FRA-ICN FRA-YYZ MAD-GRU JFK-LAX JFK-MEX JFK-ATL SFO-HNL LAX-YVR SEA-HND SFO-NRT MEL-AKL SYD-HNL JNB-CPT NBO-DXB EZE-SCL GRU-LIM'.split(' '));
export const featuredFlights = airLinks.filter(({a,b}) => showcase.has(a.code+'-'+b.code));
export const ports = marine.ports.map(([id,name,en,lon,lat]) => ({id,name,en,lat,lon,kind:'port'}));
const portIndex = new Map(ports.map(port => [port.id,port]));
const shipTypes = ['集装箱船','滚装船','散货船','集装箱船','液化气运输船','集装箱船','客货渡轮','油轮'];
export const seaLinks = marine.routes.map(([a,b,distance,points],i) => ({
  id:'sea-'+i,kind:'vessel',name:shipTypes[i%shipTypes.length],code:'ML-'+(121+i),a:portIndex.get(a),b:portIndex.get(b),distance,points
}));
export const oceans = [
  ['pacific','太平洋','PACIFIC OCEAN',13,164], ['indian','印度洋','INDIAN OCEAN',-20,86],
  ['atlantic','大西洋','ATLANTIC OCEAN',10,-37], ['arctic','北冰洋','ARCTIC OCEAN',82,-11],
  ['southern','南冰洋','SOUTHERN OCEAN',-62,94],
].map(([id,name,en,lat,lon])=>({id,name,en,lat,lon,kind:'ocean'}));
export const satellites = elements.map(element => ({
  id:element.NORAD_CAT_ID, code:'NORAD '+element.NORAD_CAT_ID, kind:'satellite', name:element.OBJECT_NAME,
  en:element.OBJECT_ID, element, epoch:new Date(element.EPOCH+'Z'), period:1440/+element.MEAN_MOTION,
}));
export const moon = {id:'moon',kind:'moon',name:'地球与月球',en:'Earth–Moon System',code:'EM · 01'};
export const catalog = [shanghai, ...landmarks, ...hubs, ...ports, ...oceans, ...satellites,
  ...countries, ...cities.filter(city=>city!==shanghai), ...airports.filter(airport=>!hubs.includes(airport))];
export const roads = roadLines;

export function angles(lat,lon,precision=2) {
  return [`${Math.abs(lat).toFixed(precision)}°${lat>=0?'N':'S'}`,`${Math.abs(lon).toFixed(precision)}°${lon>=0?'E':'W'}`];
}
export const wrap = lon => ((lon+180)%360+360)%360-180;
export function countryAt(lat,lon) {
  function inside(ring) {
    let hit=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [x,y]=ring[i], [p,q]=ring[j];
      if((y>lat)!==(q>lat) && lon<(p-x)*(lat-y)/(q-y)+x) hit=!hit;
    }
    return hit;
  }
  return countries.find(country => country.polygons.some(([outer,...holes])=>inside(outer)&&!holes.some(inside)));
}
export function makeLocation(lat,lon) {
  const country=countryAt(lat,lon);
  return {id:`${lat.toFixed(3)},${lon.toFixed(3)}`, lat,lon,kind:'location',
    name:country ? country.name+' · 自选区域' : '开阔水域 · 自选区域', en:angles(lat,lon,3).join(' / '),country:country?.id, code:country?.id || 'OCEAN'};
}
