// Original illustrations for the farm HUD. Every SVG carries only the paint it
// needs, with its own paint server IDs so duplicate badges can coexist.
const palette = {
  cream: ['#ffffff','#fff9ea','#ffdda8'],
  snow: ['#ffffff','#fffdfa','#ffdcca'],
  blush: ['#ffe2db','#ffabc2','#fa7597'],
  rose: ['#ffb4c9','#ff7195','#e44372'],
  fruit: ['#ff9d99','#ff526d','#ee2554'],
  leaf: ['#effc78','#9bdf45','#44ad4a'],
  mint: ['#bdffd1','#76e4b6','#30bf98'],
  lemon: ['#fff9aa','#ffdf4f','#ffa11c'],
  gold: ['#ffed92','#ffbd42','#ff8c2a'],
  honey: ['#ffefaa','#ffd477','#efa044'],
  wood: ['#ffc36f','#ee9650','#c16631'],
  sky: ['#bdfaff','#66d9fa','#3ca9ed'],
  sea: ['#79daff','#47aff2','#5576dc'],
  violet: ['#d3bcff','#b595ff','#8361d8'],
  paper: ['#ffffff','#fff8e6','#ffedc7'],
};
const cocoa='#88472f', berry='#af3658', moss='#467f43', blue='#33648f', plum='#655098';
const paint = c => palette[c] ? 'url(#'+c+')' : c;
const outline = (fill, stroke, w) =>
  ' fill="'+paint(fill)+'"'+(stroke ? ' stroke="'+paint(stroke)+'" stroke-width="'+(w ?? 3.5)+'"' : ' stroke="none"');
const path = (d,fill,stroke,w) => '<path d="'+d+'"'+outline(fill,stroke,w)+'/>';
const line = (d,color,w) => path(d,'none',color,w);
const oval = (x,y,rx,ry,fill,stroke,w) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+outline(fill,stroke,w)+'/>';
const dot = (x,y,r,...colors) => oval(x,y,r,r,...colors);
const rect = (x,y,width,height,r,fill,stroke,w) =>
  '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+r+'"'+outline(fill,stroke,w)+'/>';
const group = (transform,art) => '<g transform="'+transform+'">'+art+'</g>';
const turn = (angle,x,y,art) => group('rotate('+angle+' '+x+' '+y+')',art);
const place = (x,y,s,angle,art) => group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')',art);

const glint = (x,y,size,color='#fff') => place(x,y,size/10,0,
  path('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',color));
const petal = (x,y,size,angle=0) => place(x,y,size/15,angle,
  path('M-6 -7C-6 -17 7 -17 6 -7C16 -10 19 2 10 4C17 12 5 19 0 10C-5 19 -17 12 -10 4C-19 2 -16 -10 -6 -7Z','cream',cocoa,2.6)
  +dot(0,0,5.5,'lemon','#d67c1e',1.8)+dot(-1.8,-1.8,1.6,'#fff'));
const leaf = (x,y,s,angle) => place(x,y,s,angle,
  path('M0 0C-11 -4 -13 -13 -7 -23C6 -21 13 -10 0 0Z','leaf',moss,2.8)
  +line('M0 -2Q-1 -8 -5 -14','#5ca446',2.3));
const heartShape='M0 14C-5 10 -16 4 -16 -5C-16 -15 -5 -17 0 -9C5 -17 16 -15 16 -5C16 4 5 10 0 14Z';
const strawberry = (x,y,s,angle) => place(x,y,s,angle,
  path('M-18 -3Q-21 -19 0 -16Q21 -19 18 -3C16 8 6 19 0 19C-6 19 -16 8 -18 -3Z','fruit',berry,3.1)
  +path('M-14 -10Q-14 -20 -5 -19Q0 -30 5 -19Q15 -19 15 -10Q8 -10 5 -13Q6 -9 0 -6Q-5 -8 -5 -13Q-8 -10 -14 -10Z','leaf',moss,2.7)
  +oval(-10,-4,2.4,3.3,'#ffedef')
  +line('M-5 4v1M4 3v1M10 -4v1M0 11v.7','#ffed97',2.5));
const starShape='M44 9Q50 -2 56 9L66.5 29L89 33Q101 35 92 45L76.5 61L80 84Q81 95 70 90L50 79.5L30 90Q19 95 20 84L23.5 61L8 45Q-1 35 11 33L33.5 29Z';
const star = () =>
  group('translate(0 3)',path(starShape,'#eb8925','#bd6319',4))
  +path(starShape,'lemon','#cc701b',3.4)
  +line('M14 39L33 36Q37 36 39 31L48 14','#fffed4',5)
  +line('M30 81L48 72Q50 71 54 73L69 81','#ffb633',5)
  +dot(55,21,2,'#fffee1');

const art = {
  avatar() {
    const eye = x => oval(x,62,5.6,7.3,'#5d332d')
      +oval(x,65.4,3.4,2.1,'#965c42')+dot(x-1.5,59.1,2.1,'white')+dot(x+2,62,1,'white');
    return turn(-4,50,56,
      path('M25 42C8 18 19 0 30 6C39 10 41 24 42 34M56 35C59 19 68 -2 80 7C89 14 81 33 74 41','snow',cocoa,4)
      +path('M30 36C23 27 21 13 26 13C31 12 35 24 36 34M62 34C66 22 73 10 76 14C80 18 75 29 69 37','blush')
      +path('M50 30C77 30 90 42 94 62C99 85 77 95 50 95C19 95 3 83 6 64C8 44 24 30 50 30Z','snow',cocoa,4)
      +path('M10 72Q19 87 50 87Q81 86 91 71Q88 92 50 92Q17 92 10 72','#ffe2d7')
      +oval(21,71,9.8,6,'#ffacb2')+oval(79,71,9.8,6,'#ffacb2')
      +line('M18 69l-1 3M23 69l-1 3M77 69l-1 3M82 69l-1 3','#ffe8de',2)
      +eye(31)+eye(69)
      +path('M44 70Q50 68 56 70Q55 81 50 81Q44 80 44 70Z','blush','#783f31',2.7)
      +path('M41 67Q45 72 50 67Q55 72 59 67','#fffaf5','#783f31',2.9)
      +path('M48 62Q51 61 53 63Q53 65 50 66Q47 65 48 62','#aa5c50')
      +strawberry(77,34,.95,23));
  },
  task() {
    return turn(-8,47,50,
      rect(13,13,70,80,10,'wood',cocoa,4)
      +rect(19,20,58,67,6,'paper',cocoa,2.6)
      +path('M32 25V17Q32 12 40 12Q41 4 48 4Q56 4 57 12Q65 12 65 17V25Q65 29 61 29H36Q32 29 32 25Z','gold',cocoa,3.2)
      +dot(48.5,12,3,'#fff7d5','#bd691d',2)
      +line('M38 20H59','#fff4b3',3.8)
      +[41,56,71].map(y=>line('M28 '+y+'l4 4 8 -9','#4db89a',4.8)+line('M48 '+y+'h18','#dca37d',4)).join(''))
      +leaf(72,77,.96,-44)+leaf(77,80,.92,71)
      +petal(76,78,18.4,12);
  },
  bag() {
    return turn(3,50,50,
      rect(35,5,30,21,10,'rose',cocoa)
      +rect(42,11,16,9,4,'#ffeeb4',cocoa,2.5)
      +rect(4,52,92,34,10,'gold',cocoa)
      +line('M6 63H94','#da771f',3.7)
      +path('M15 72Q12 47 17 33Q22 15 50 15Q79 15 84 35Q87 47 85 72L84 84Q83 93 71 93H29Q17 93 16 83Z','gold',cocoa,4)
      +path('M20 43Q50 64 80 43L81 50Q53 72 19 51Z','#e98929')
      +path('M15 41Q14 14 50 14Q86 14 85 41Q84 47 75 49Q49 60 25 49Q16 47 15 41Z','lemon',cocoa,3.4)
      +line('M23 35Q26 24 41 22','#ffffc9',4.6)
      +dot(49,21,2.5,'#fffee4')
      +rect(26,58,48,31,8,'rose',cocoa,3.3)
      +rect(26,58,48,11,5,'blush',cocoa,2.5)
      +line('M62 67v6','#fff4a0',4.3)
      +place(50,49,.7,0,path(heartShape,'rose',cocoa,4)+oval(-7,-7,4,2.8,'#ffe7db'))
      +line('M33 81h10','#ffb3c3',3));
  },
  arcade() {
    return turn(-6,50,54,
      rect(18,20,62,19,8,'violet','#864768',3.7)
      +path('M33 27Q50 29 67 27Q83 23 90 43Q99 74 91 83Q83 93 73 83L61 70H39L27 83Q16 94 8 82Q2 73 10 43Q17 23 33 27Z','rose','#933653',4)
      +path('M9 70Q9 30 28 29Q49 32 72 29Q90 28 92 69Q90 87 78 77L64 63H36L22 77Q12 86 9 70','blush')
      +line('M16 46Q19 34 29 35L40 36','#fff2ef',4)
      +path('M25 47V41Q25 39 28 39H33Q35 39 35 41V47H41Q43 47 43 49V55Q43 57 41 57H35V63Q35 65 33 65H27Q25 65 25 63V57H19Q17 57 17 55V49Q17 47 19 47Z','cream','#954467',3.2)
      +dot(64,57,6.4,'sky',plum,2.7)+dot(77,46,6.4,'lemon',cocoa,2.7)
      +dot(63,55,2.4,'white')+dot(76,44,2.4,'white')
      +line('M47 56q3.5 4 7 0','#93405c',2.6)
      +dot(46,49,2,'#74384a')+dot(55,49,2,'#74384a'))
      +place(74,20,.36,12,group('translate(-50 -50)',star()))
      +glint(49,16,8,'#fff199');
  },
  study() {
    return turn(-1,50,56,
      path('M4 31Q4 23 12 24L49 32L88 24Q96 23 96 31V81Q96 86 89 85Q64 83 54 91Q50 95 45 91Q35 83 11 85Q4 86 4 79Z','violet',plum,4)
      +path('M10 22Q29 14 50 26Q69 14 90 22V76Q67 72 50 84Q33 72 10 76Z','paper',plum,3.4)
      +path('M45 26Q50 30 55 26V77L50 81L45 77Z','#ffdfaf')
      +line('M50 27V82','#ad76a2',2.5)
      +line('M18 34q11 -2 21 3M18 44q8 -1 14 1M18 57q11 -2 21 3M18 66q8 -2 16 1M59 63q13 -5 21 -4M59 72q8 -4 15 -4','#8ccde7',3.8)
      +path('M25 65L35 66V91L30 87L25 91Z','rose',berry,2.5))
      +turn(34,74,33,
        rect(65,3,18,53,5,'lemon',cocoa,3.4)
        +rect(65,3,18,13,4,'blush',cocoa,2.5)
        +rect(65,14,18,7,2,'sky',cocoa,2)
        +line('M70 25v19','#fffee4',3.7)
        +path('M65 50H83L76 64Q74 68 72 64Z','cream',cocoa,2.7)
        +path('M70 59H78L74 66Z',cocoa))
      +place(16,20,.32,-12,group('translate(-50 -50)',star()));
  },
  hand() {
    return line('M15 13L10 8M12 26L4 26M16 38L10 43M34 10L35 4','#f0921b',4.5)
      +turn(-23,50,52,
      path('M35 80C29 75 23 61 16 52C10 43 18 35 26 40L33 48V19C33 8 47 8 48 18V38C50 28 61 29 63 38C67 31 76 34 76 42C79 37 90 39 89 48L88 59Q87 68 79 80Z','snow',cocoa,4)
      +path('M37 78L29 65Q45 76 73 66Q82 62 86 53Q86 68 77 78Z','#ffdcc5')
      +line('M48 37V48M63 37V48M76 41V51','#b06948',3)
      +line('M33 48Q42 51 42 60','#ce8261',3.2)
      +rect(29,75,55,16,6,'blush',cocoa,4)
      +line('M36 81H55','#fff6df',3.8)
      +place(69,82,.39,-5,path(heartShape,'#fff6d4','#bf4150',5)))
      +place(72,16,.30,10,group('translate(-50 -50)',star()))
      +glint(89,36,8,'#ffb118');
  },
  seed() {
    return turn(5,50,55,
      path('M16 32Q46 17 82 32V65H16Z','wood',cocoa,3.1)
      +line('M50 45Q51 24 61 18',moss,6)
      +leaf(50,37,1.44,-36)+leaf(54,29,1.64,66)
      +path('M16 29Q47 36 82 29L79 41Q89 60 81 78L84 91Q84 95 79 94Q48 91 19 94Q13 95 13 91L17 78Q10 59 19 41Z','honey',cocoa,4)
      +path('M18 31Q50 37 80 31L78 40Q56 44 20 40Z','#ffefa4')
      +line('M20 41Q50 45 78 41M18 81Q50 77 80 81','#c78240',2.6)
      +line('M27 35v5m10 -4v5m11 -4v5m11 -5v5m11 -7v5m-44 44v4m11 -5v4m11 -5v4m11 -4v4m11 -3v4','#dc9844',2.6)
      +oval(49,61,24,21,'cream','#c27738',2.6)
      +line('M49 73Q48 63 55 57',moss,4)
      +leaf(48,66,.79,-41)+leaf(51,62,.85,66)
      +path('M38 73Q48 67 59 73Q49 79 38 73Z','wood',cocoa,1.7))
      +petal(77,75,12,13);
  },
  water() {
    return turn(-7,53,53,
      rect(56,32,39,45,19,'sea',blue,3.4)
      +rect(65,41,21,27,10,'#effff8',blue,2.9)
      +path('M35 60L15 37L6 43L31 75Z','sky',blue,3.6)
      +rect(36,12,36,50,18,'sky',blue,3.3)
      +rect(44,20,20,35,10,'#effff8',blue,2.3)
      +path('M33 40Q55 34 75 40L81 78Q82 87 54 87Q27 87 28 78Z','sky',blue,3.8)
      +path('M30 73Q54 83 78 73L79 78Q75 85 54 85Q31 85 30 78Z','sea')
      +oval(54,39,22,6,'#a9f7ff',blue,3.3)
      +oval(54,39,15,3,'#3889c0')
      +line('M38 48L36 63','#dbffff',4)
      +turn(-36,14,40,rect(4,33,20,11,4,'lemon','#9b642c',3))
      +petal(56,63,14,3))
      +path('M10 65Q0 77 6 82Q12 87 16 81Q19 76 10 65Z','sky',blue,2.9)
      +oval(9,76,1.6,2.3,'white')
      +glint(80,22,10,'#fff8a8');
  },
  basket() {
    return turn(-5,50,53,
      path('M8 55Q9 34 48 39Q90 34 93 55Z','wood',cocoa,2.6)
      +line('M18 55C18 -4 81 -4 81 54',cocoa,13)
      +line('M18 55C18 -4 81 -4 81 54','#f6aa4e',7.2)
      +line('M22 35Q29 15 48 14','#ffe586',3.5)
      +leaf(82,47,.93,51)
      +strawberry(24,43,.92,-28)+strawberry(73,42,.98,25)
      +strawberry(49,45,1.16,5)
      +path('M11 57L18 82Q20 91 48 92Q79 92 82 82L90 57Z','honey',cocoa,4)
      +line('M16 71Q45 78 85 71M20 81Q50 87 80 81','#c97532',3.2)
      +line('M26 72l3 10m11 -19v11m10 0v10m12 -20l-1 10m11 -2l-2 11','#cb7834',3.5)
      +path('M11 50Q49 56 89 50Q98 50 95 61Q94 65 88 65Q50 70 12 65Q5 65 5 58Q5 50 11 50Z','gold',cocoa,3.6)
      +line('M13 55Q31 58 50 57','#ffed98',3.7)
      +line('M19 53l-3 10m16 -8l-3 10m16 -9l-3 9m17 -9l-3 9m17 -10l-3 9','#c57928',2.9)
      +petal(80,59,14,16));
  },
  build() {
    return turn(-4,46,56,
      rect(14,16,18,34,3,'wood',cocoa,3.2)
      +rect(11,13,24,10,3,'honey',cocoa,3)
      +path('M13 45L43 17L76 45V84Q76 89 70 89H17Q13 89 13 84Z','cream',cocoa,3.9)
      +path('M15 56L44 30L73 57V63L44 40L15 64Z','#ffd69c')
      +rect(19,61,22,28,9,'wood',cocoa,3.1)
      +dot(34,76,2.9,'lemon',cocoa,1.8)
      +rect(47,60,19,18,4,'sky',cocoa,3)
      +line('M57 62v14M49 69h15','#fffadb',2.6)
      +path('M6 44L37 14Q43 8 50 14L82 44C89 53 79 61 72 55L44 30L15 56C6 60 0 51 6 44Z','rose',cocoa,4)
      +line('M10 48L42 18Q44 17 47 20L75 46','#ffbec8',4)
      +place(44,47,.54,0,path(heartShape,'blush',berry,4)))
      +group('translate(-3 2) scale(.95)',turn(28,77,66,
        rect(68,55,14,43,5,'gold',cocoa,3.5)
        +line('M73 71v17','#ffefa8',2.7)
        +path('M57 39H80L86 43V38H94V61H86V56L80 59H69V53L54 59Q48 48 57 39Z','sea',blue,3.7)
        +line('M57 46L60 44H77M90 44v8','#b1f5ff',3)));
  },
  coin() {
    return turn(10,50,50,
      dot(50,53,43,'gold','#bc661a',4)
      +line('M20 80l1 5M32 86v5M47 89v5M62 88v5M76 81v5','#ce7921',3)
      +dot(50,47,43,'lemon','#d17a1a',4)
      +dot(50,47,33.5,'gold','#e89315',3)
      +line('M16 33Q26 12 46 10','#fffcdc',5)
      +line('M55 84Q78 80 84 59','#fff295',4)
      +place(50,50,.65,-10,group('translate(-50 -50)',path(starShape,'#df7710','#d5771a',4)))
      +place(50,46,.65,-10,group('translate(-50 -50)',path(starShape,'#fff59c','#d5771a',4)))
      +glint(79,20,13));
  },
  gem() {
    return turn(4,50,49,
      path('M5 39L24 14H76L95 39L55 89Q50 95 45 89Z','rose',berry,5)
      +path('M7 39L25 16H42L28 39Z','#ffafdd')
      +path('M28 39L42 16H59L72 39Z','#ffe1ec')
      +path('M72 39L59 16H75L92 39Z','#ff8dbd')
      +path('M8 39H28L50 90Z','#ff597d')
      +path('M92 39H72L50 90Z','#dc246e')
      +path('M28 39H72L50 90Z','blush')
      +line('M7 39H93M41 16L28 39L50 89L72 39L59 16','#d7457d',2.6)
      +line('M16 33L27 19H37','#ffeffe',5)
      +glint(74,31,18));
  },
  star,
  heart() {
    return place(50,51,2.8,-4,
      path(heartShape,'rose',berry,1.5)
      +path('M-15 -4Q-10 4 0 10Q12 4 15 -4C15 1 10 6 0 13Q-14 4 -15 -4','#e53864')
      +line('M-12 -5Q-12 -10 -7 -10','#fff0ee',2.3)
      +dot(-4,-9,.9,'#fff7ec'));
  }
};

let instance = 0;
export function icon(id) {
  if (!Object.hasOwn(art,id)) return '';
  const key = 'bm-art-' + (++instance) + '-';
  const colors = new Set();
  const body = art[id]().replace(/url\(#(\w+)\)/g, (_,name) => {
    colors.add(name);
    return 'url(#'+key+name+')';
  });
  const defs = [...colors].map(name => {
    const stops = palette[name].map((c,i) => '<stop offset="'+i*.5+'" stop-color="'+c+'"/>').join('');
    return '<linearGradient id="'+key+name+'" x1="34%" y1="0%" x2="59%" y2="100%">'+stops+'</linearGradient>';
  }).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" class="art-icon" width="100%" height="100%" viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+body+'</svg>';
}
