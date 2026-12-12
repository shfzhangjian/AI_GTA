// A single wide lens, formed nose bridge and layered silicone seal.
// The SVG scales to the viewport while UI and controls stay at their native size.
const rim =
  'M500 49 C365 38 261 22 139 60 C40 91 23 174 24 290 L27 606 Q32 799 138 879 C194 924 307 936 367 893 C412 861 423 805 455 773 Q500 726 545 773 C577 805 588 861 633 893 C693 936 806 924 862 879 Q968 799 973 606 L976 290 C977 174 960 91 861 60 C739 22 635 38 500 49Z'
export const goggles = `<div id="goggles" aria-hidden="true">
<svg preserveAspectRatio="none" viewBox="0 0 1000 1000">
<defs>
 <linearGradient id="seal" x2="0" y2="1">
   <stop stop-color="#112933"/><stop offset=".19" stop-color="#06141f"/><stop offset=".76" stop-color="#030d14"/><stop offset="1" stop-color="#0c222e"/>
 </linearGradient>
 <linearGradient id="lensBevel" x2="0" y2="1">
   <stop stop-color="#88d3d9"/><stop offset=".14" stop-color="#32758b"/><stop offset=".49" stop-color="#11344a"/>
   <stop offset=".84" stop-color="#1f576b"/><stop offset="1" stop-color="#58bac7"/>
 </linearGradient>
 <radialGradient id="coating"><stop offset=".6" stop-color="#26e0fa" stop-opacity="0"/><stop offset=".87" stop-color="#034965" stop-opacity=".07"/><stop offset="1" stop-color="#033242" stop-opacity=".4"/></radialGradient>
 <clipPath id="lensWindow"><path d="${rim}"/></clipPath>
</defs>
<g clip-path="url(#lensWindow)">
 <rect width="1000" height="1000" fill="url(#coating)"/>
 <path fill="#ddffff" fill-opacity=".05" d="M0 0H200L0 420ZM235 0H280L0 597V524ZM1000 428V562L742 1000H686Z"/>
 <path d="${rim}" stroke="#002633" stroke-width="26" fill="none" opacity=".25"/>
 <path d="${rim}" stroke="#bfffff" stroke-width="4" fill="none" opacity=".57"/>
</g>
<path fill="url(#seal)" fill-rule="evenodd" d="M0 0H1000V1000H0Z ${rim}"/>
<g fill="none" stroke-linejoin="round">
 <path d="${rim}" stroke="#02090d" stroke-width="27"/>
 <path d="${rim}" stroke="url(#lensBevel)" stroke-width="16"/>
 <path d="${rim}" stroke="#081c26" stroke-width="12"/>
 <path d="${rim}" stroke="#4db5c8" opacity=".5" stroke-width="3"/>
 <path stroke="#3d7180" stroke-width="3" d="M401 946C452 882 454 806 500 806S548 882 599 946" opacity=".48"/>
 <path stroke="#102e3d" stroke-width="10" d="M405 966C458 896 468 831 500 831S542 896 595 966"/>
 <path d="M78 122Q114 63 236 64M762 64Q888 62 922 122" stroke="#affaff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
</g></svg></div>`
