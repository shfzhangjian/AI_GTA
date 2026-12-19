const paths={
phone:'<rect x="5" y="1" width="14" height="22" rx="3"/><path d="M10 4H14M10 20H14"/>',
chat:'<path d="M2 4H22V18H12L6 22V18H2Z"/><path d="M6 9H18M6 13H14"/>',
wallet:'<path d="M3 6L17 2V6M2 6H22V21H2Z"/><path d="M22 11H15V16H22"/>',
house:'<path d="M2 11L12 2L22 11M5 9V22H19V9M10 22V15H14V22"/>',
play:'<path d="M6 4Q6 1 9 3L22 11Q24 12 22 14L9 22Q6 24 6 20Z" fill="#fff366" stroke="#8b2714"/>',
coin:'<circle cx="12" cy="12" r="10.5" fill="#ffae0a"/><circle cx="12" cy="11" r="8.7" fill="#ffdc21" stroke="#fff193"/><path d="M12 5L14 9L19 10L15.5 13L16 18L12 15.5L8 18L8.5 13L5 10L10 9Z" fill="#fffc90" stroke="#ea8600" stroke-width="1.25"/>',
audio:'<path d="M2 9H6L12 4V20L6 15H2Z" fill="#192641"/><path d="M16 8Q20 12 16 16M19 5Q26 12 19 19" stroke-width="2.4"/>',
mute:'<path d="M2 9H6L12 4V20L6 15H2Z" fill="#192641"/><path d="M16 9L22 15M22 9L16 15"/>',
full:'<path stroke-width="3" d="M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15"/>',
pause:'<path stroke-width="5" d="M7 5V19M17 5V19"/>',
close:'<path stroke-width="3.2" d="M5 5L19 19M19 5L5 19"/>',
book:'<path d="M2 4Q8 2 12 6Q16 2 22 4V20Q17 18 12 21Q7 18 2 20Z" fill="#61d6fc"/><path d="M12 6V21M5 9L9 10M5 13L9 14M15 10L19 9M15 14L19 13"/>',
tools:'<path d="M3 2L7 3L8 6L21 18Q23 21 19 22L6 9L3 8Z" fill="#ff7628"/><path d="M22 6L18 9L15 6L18 2Q10 1 11 10L2 18Q1 23 6 22L14 13Q22 14 22 6Z" fill="#ffc322"/>',
cup:'<path d="M6 5H1Q1 12 8 12M18 5H23Q23 12 16 12" stroke="#ffcb20" stroke-width="2.8"/><path d="M5 2H19Q19 13 14 15V18L19 20V22H5V20L10 18V15Q5 13 5 2Z" fill="#ffca0c" stroke="#a5581b" stroke-width="1.1"/><path d="M8 5L9 10" stroke="#ffffab"/>',
bag:'<path d="M3 7H21L22 22H2Z" fill="#ffaf15"/><path d="M8 9V6A4 4 0 0 1 16 6V9M9 14Q12 18 15 14"/>',
time:'<circle cx="12" cy="13" r="9" fill="#ffc923"/><path d="M10 1H14M12 8V13L16 15M19 5L21 3"/>',
cat:'<path d="M2 15L3 3L9 7Q12 6 15 7L21 3L22 15Q22 22 12 22Q2 22 2 15Z" fill="#ffad32"/><path d="M7 12V13M17 12V13M10 16L12 17L14 16"/>',
bolt:'<path fill="#ffcc18" d="M10 2H19L14 10H21L6 23L10 14H3Z"/>',
arrow:'<path stroke-width="3.8" d="M11 4L3 12L11 20M3 12H21"/>'
}
export const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="#131e38" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+paths[k]+'</svg>'
