// City pickups. No fonts, image files or fragment IDs, so multiple copies
// of a pickup can appear together on the HUD and in the catalogue.
const ink='#102544', cream='#fff4cf', white='#fff', gold='#ffca21', orange='#ff841e'
const red='#ff4134', ruby='#c9203d', sky='#28aaf7', ice='#64edff', green='#46cf65'
const path=(d,c,w=3.4)=>`<path d="${d}" fill="${c}" stroke-width="${w}"/>`
const line=(d,c=ink,w=3.4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`
const oval=(x,y,rx,ry,c,w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="${w}"/>`
const dot=(x,y,r,c,w=0)=>oval(x,y,r,r,c,w)
const shine=(d,w=3.2)=>line(d,white,w)
const turn=(angle,body)=>`<g transform="rotate(${angle} 48 48)">${body}</g>`
const flip=body=>body+'<g transform="translate(96 0) scale(-1 1)">'+body+'</g>'
const star=(x,y,s=1,c=gold)=>`<g transform="translate(${x} ${y}) scale(${s})">`+
  path('M0-9 2-3 9 0 3 2 0 9-2 3-9 0-3-2Z',c,2.4)+'</g>'
const outlined=(d,c=white,w=3,halo=2)=>line(d,ink,w+2*halo)+line(d,c,w)
const steam=(x,y)=>outlined(`M${x} ${y}c-6-7 7-8 0-16`,white,3.2,1.7)
const bun=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">`+
  path('M-19 2Q-19-6-10-12L-4-17 0-14 4-17 8-13Q19-8 19 3Q18 14 0 14Q-19 14-19 2Z',cream,2.8)+
  path('M-15 8Q9 15 15-5Q23 12 0 12Q-10 12-15 8','#ffcb75',0)+
  line('M-2-11-8-5M3-10 6-6M0-8V-3','#c07944',2.4)+
  shine('M-13 0Q-13-3-10-5',3)+'</g>'

const art={
  wh:turn(-6,
    oval(46,81,19,6,sky,3.1)+
    oval(46,48,39,13,cream,3.3)+
    oval(46,49,34,8,'#bd5322')+
    outlined('M24 51C12 35 33 29 40 42C42 50 35 51 33 44Q31 30 48 32',gold,6,2.3)+
    outlined('M46 53C64 46 34 28 51 18M56 52C75 42 47 27 58 17',gold,5.8,2.1)+
    outlined('M40 19 84 11M40 23 85 22',red,3.2,1.5)+
    line('M47 18Q50 10 54 19M57 18Q60 10 64 18',gold,5)+
    path('M7 48Q41 67 85 48Q79 80 47 82Q15 81 7 48Z',white)+
    path('M36 79Q65 72 72 55L82 51Q74 80 36 79','#9de5fe',0)+
    line('M12 58Q47 74 80 58',sky,4)+
    path('M30 48 24 43 30 38 36 43Z',green,2.1)+
    path('M66 49 62 42 69 38 74 44Z',green,2.1)+
    line('M38 69Q46 75 54 69',sky,3))+
    steam(19,31)+star(75,78,.85),

  bj:turn(-9,
    line('M46 54Q58 65 45 76Q37 86 50 91',ink,2.8)+
    flip(
      path('M48 28Q22 29 4 10Q2 31 13 46L29 42Q24 58 8 64L22 68 19 80Q39 74 48 53Z',red)+
      path('M44 35Q24 34 9 23L18 40 35 36Q36 52 20 62Q37 60 44 46Z',ice,2.6)+
      path('M30 46Q19 31 9 37L15 49 22 48Z',gold,2.5)+
      dot(25,36,6,cream,2.6)+dot(25,36,3,ruby)+
      line('M30 62 24 68',gold,3.8)+shine('M14 24 23 28',2.4))+
    path('M35 29Q36 14 48 13Q60 14 61 29L56 46 48 65 39 46Z',gold)+
    path('M37 29 48 35 59 29 56 42 48 51 40 42Z',sky,2.7)+
    oval(48,24,9,8,red,2.6)+
    dot(44,24,2,white)+dot(52,24,2,white)+
    line('M40 38 48 42 56 38',cream,2.6))+
    star(80,79,.87),

  sh:turn(-9,
    path('M13 38V29Q13 24 18 24H29Q33 24 33 29V38',red)+
    path('M8 37Q8 31 15 31H30L37 21H58L65 30H81Q88 30 88 37V74Q88 81 81 81H15Q8 81 8 74Z','#bed9ed')+
    path('M8 44H88V70Q88 80 80 80H15Q8 80 8 73Z','#354e7b')+
    path('M11 67Q39 76 85 59V73Q85 78 79 78H16Q11 78 11 73Z','#203358',0)+
    path('M39 26H57V34H39Z',ice,2.5)+
    dot(19,38,3.5,orange,1.7)+
    dot(46,56,24,white,3.5)+dot(46,56,19,'#6181ad',2.6)+
    dot(46,56,14,'#183453',2.6)+dot(46,56,10,sky)+
    dot(42,52,6,white)+dot(51,60,2.5,ice)+
    shine('M14 53V63M69 36H79'))+
    path('M69 20 66 8 76 14 85 5 84 18 93 22 84 27 86 41 75 32 63 39 66 28 55 23Z',gold,2.8)+
    star(76,23,.78,white)+star(14,18,.78),

  cq:flip(path('M20 48Q1 40 4 57Q6 70 24 70L22 62Q12 63 12 54L20 57Z',gold,2.9))+
    path('M23 49Q12 31 29 18L32 28Q49 17 47 4Q65 12 63 31L73 20Q82 39 69 51Z',red)+
    path('M32 47Q28 39 42 28L41 36Q53 27 54 20Q66 37 57 46Z',gold,0)+
    oval(48,82,24,7,ruby,3.1)+
    path('M11 48Q11 81 46 82Q81 82 85 48Z',red)+
    path('M26 74Q67 74 71 50H83Q76 89 26 74',ruby,0)+
    oval(48,48,37,14,gold,3.2)+oval(48,48,31,10,'#cf2e1b',2.2)+
    line('M21 45Q52 57 75 44M38 39 33 56M56 39 61 56',orange,2.7)+
    path('M23 43Q32 46 36 37Q40 29 46 33Q54 40 41 46Q31 51 23 43Z',red,2.4)+
    line('M46 35Q53 28 57 32',green,4)+
    path('M62 41 69 37 75 43 68 48Z',cream,2.2)+
    dot(48,70,5.7,gold,2.4)+shine('M21 64 26 69M29 42 33 41')+
    star(12,24,.73),

  cd:turn(6,
    flip(dot(23,25,16,ink,3.4)+dot(23,25,8,'#4a5475'))+
    path('M11 55Q11 22 48 20Q85 22 85 55Q88 80 48 83Q8 80 11 55Z',white,3.8)+
    path('M18 69Q55 87 81 55Q84 78 48 81Q25 80 18 69','#acd9f2',0)+
    flip('<g transform="rotate(34 30 50)">'+oval(30,50,11.7,14.9,ink)+'</g>'+
      line('M24 51Q30 55 35 49',white,3)+
      oval(23,62,5,3,'#ff9699'))+
    oval(48,57,6.3,4.2,ink)+
    line('M48 59V64M40 64Q44 68 48 64Q52 68 56 64',ink,2.8))+
    path('M11 85Q32 81 42 65L47 71Q35 86 15 91Z',green,2.5)+
    path('M25 84Q16 84 6 67Q26 69 25 84M27 85Q38 75 53 84Q39 94 27 85Z','#aee840',2.4)+
    outlined('M71 8H85L72 19H86',white,3,1.6)+star(82,73,.71),

  gz:steam(33,25)+steam(60,22)+
    path('M10 49V72Q9 86 48 88Q87 85 86 72V49Z',orange)+
    path('M12 57Q43 73 84 58V70Q54 87 12 73Z',gold,0)+
    oval(48,49,38,15,'#ffbf37',3.4)+oval(48,50,33,10,'#92472a',2.5)+
    bun(48,37,1.05)+bun(28,49,.96)+bun(65,50,1.02)+
    path('M10 49Q15 60 48 61Q81 60 86 49V60Q79 71 48 72Q17 70 10 60Z',gold,3.2)+
    line('M12 73Q48 89 84 73M28 69V78M62 71V80','#983d20',2.4)+
    shine('M17 58Q24 62 34 63M69 63 76 61',2.8)+
    star(13,26,.69)+star(79,22,.8),

  hrb:turn(21,
    path('M42 60H55V85Q49 94 42 85Z','#f9b75e')+
    path('M21 29Q21 8 46 6Q72 7 72 28V63Q71 70 63 70H30Q22 70 21 63Z',ice)+
    path('M24 47H70V62Q70 69 64 68H29Q24 68 24 62Z',sky,0)+
    path('M21 28Q21 8 46 6Q72 7 72 28V40Q63 49 58 40V49Q54 56 47 49V39Q39 48 33 40V45Q28 51 21 45Z',gold,3.2)+
    path('M23 29Q22 13 43 9Q34 23 53 26Q67 29 70 18Q76 36 62 34Q49 32 43 33Q31 36 23 29',orange,0)+
    line('M33 55V60M45 56V60M57 57V60','#2274b2',3)+
    shine('M30 25Q30 17 41 14M28 51V59M48 78V84'))+
    star(15,29,1,white)+star(80,56,1.06,ice)+
    dot(68,79,5,ice,2.4)+dot(16,45,3,sky,2.2),

  xa:turn(-11,
    path('M14 40Q7 57 18 77Q47 92 79 76Q88 57 82 40Z',red)+
    path('M19 72Q64 82 77 47L81 46Q85 62 77 75Q50 87 19 76Z',ruby,0)+
    path('M15 69Q46 84 81 68L78 78Q53 92 18 79Z',gold,2.8)+
    oval(48,42,35,15,gold,3.2)+oval(48,40,30,11,cream,2.5)+
    [21,34,48,62,75].map((x,i)=>dot(x,[56,61,63,61,56][i],3.1,gold,1.7)).join('')+
    shine('M18 61 20 67M24 39 34 36'))+
    outlined('M18 9 58 37M78 8 36 38',gold,6,1.65)+
    dot(57,36,7,red,2.7)+dot(36,38,7,red,2.7)+
    shine('M54 34 56 33M33 36 35 35',2.4)+star(84,29,.73),

  hz:turn(6,
    oval(48,77,39,9,'#67d5bc',3.2)+oval(48,75,32,5,cream,2.1)+
    path('M14 38Q19 69 37 74V78H58V74Q78 65 81 38Z',white)+
    path('M32 68Q61 76 66 45L79 39Q75 66 56 73V76H39V72Z','#83e6cd',0)+
    oval(47,38,34,12,cream,3.2)+oval(47,40,28,8,'#9bd94c',2.4)+
    line('M30 39Q37 35 49 37M19 76 26 77',white,2.8)+
    path('M45 61Q33 61 31 52Q45 52 45 61M46 63Q53 53 61 54Q55 67 46 63Z','#009b85',1.7))+
    path('M49 35Q46 13 71 5Q74 25 49 35M49 33Q26 34 23 13Q40 13 49 33Z',green,3)+
    line('M47 39 62 18M48 33 34 22','#137157',2.7)+star(80,19,.82),

  sy:turn(12,
    path('M57 68Q53 55 63 42Q67 34 62 21Q57 5 71 5Q84 7 79 21Q74 33 81 43Q92 55 85 69Z',white)+
    line('M67 24H76M68 31H75',red,4))+
    dot(40,54,34,'#9c4b23',3.7)+
    dot(36,48,28,'#cf7637')+
    path('M16 70Q56 84 67 40Q78 59 59 77Q32 96 16 70','#713617',0)+
    line('M13 54Q11 66 26 75M30 81 37 82M57 67 63 58','#ffb548',3.4)+
    dot(43,38,5.7,ink)+dot(56,50,5.4,ink)+dot(39,54,6.3,ink)+
    path('M30 29Q10 30 5 14Q25 11 30 29M31 28Q26 12 42 6Q46 21 31 28Z',green,3)+
    shine('M18 45Q19 38 27 35M48 72 53 69')+
    star(79,79,.94)
}

export function localIcon(id){
  const body=Object.hasOwn(art,id)?art[id]:art.wh
  return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 96 96" width="100%" height="100%" fill="none" stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'
}
