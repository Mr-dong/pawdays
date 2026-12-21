/* Original, self-contained vector postcards. The same artwork is used on screen and on keepsakes. */
window.portrait=function portrait(id,kind,standalone=false){
const cat=kind===2;
const palettes=[
 ['#ffda87','#ffc477','#f6a141','#b76628','#fff2d5','#f2482d','#83aaa0','#426e61'],
 ['#aadae0','#dff0dc','#e99045','#b95027','#fff3dc','#2e776c','#88b5ac','#358181'],
 ['#efb5ab','#ffd4b8','#41404b','#24262d','#cc8549','#f2b442','#9aabb1','#456577'],
 ['#c8c2ed','#f3dbd7','#fff4e7','#8591a3','#fffdf8','#ec7852','#909db5','#536383'],
 ['#8ccbc5','#d3e7c2','#373a47','#222736','#fcf4db','#ed6951','#68a99d','#205e55'],
 ['#ecb8cc','#ffe7c5','#fdf1d4','#c69b6d','#fffdf6','#257a76','#bc9690','#77596a'],
 ['#ffc99b','#ffdd93','#f5eddd','#ae5332','#fff9db','#497ca1','#91aa85','#456552'],
 ['#92c3de','#d6e6e5','#43434c','#2d2e36','#fff9e5','#e48832','#8394ab','#41576a']];
const [sky,haze,fur,shade,milk,scarf,back,grass]=palettes[id%8];
const ink='#282229',gold='#ffcf50',tag='v'+id+(standalone?'p':'a');
const cloud=(x,y,s)=>`<path fill="#fff9dc" opacity=".87" transform="translate(${x} ${y}) scale(${s})" d="M0 0 Q-9 -20 25 -23 Q34 -65 71 -41 Q113 -94 144 -34 Q182 -41 182 -17 Q212 -17 215 0Z"/>`;
const plant=(x,y,s,rot,c)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="${c}"><path d="M-3 0Q-5 -90 -48 -152Q-10 -131 -2 -83Q-2 -120 30 -166Q44 -122 9 -67Q30 -101 72 -111Q59 -72 10 -51L5 0Z"/><path d="M-2 -48Q-38 -102 -70 -88Q-60 -53 -2 -39Z"/></g>`;
const bloom=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">${[0,60,120,180,240,300].map(a=>`<ellipse cy="-14" rx="8" ry="13" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="#ee9c26"/></g>`;
const star=(x,y,s)=>`<path fill="#fffdeb" transform="translate(${x} ${y}) scale(${s})" d="M0 -21Q3 -2 16 0Q3 1 0 21Q-3 1 -16 0Q-3 -2 0 -21Z"/>`;
const eye=(x,y,r)=>`<g transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${r*1.21}" fill="${ink}"/><ellipse cy="8" rx="${r*.75}" ry="${r*.6}" fill="#5e3829"/><circle cy="-3" r="${r*.78}" fill="#211f22"/><circle cx="-6" cy="-8" r="${r*.32}" fill="white"/><circle cx="6" cy="5" r="2.4" fill="#fff7e4"/></g>`;
const ears=cat?`
<path fill="${fur}" d="M145 223Q123 114 141 89Q160 67 255 151L344 151Q428 66 453 86Q475 108 450 232Z"/>
<path fill="#e89483" d="M161 191Q143 116 158 110Q168 106 219 161ZM383 158Q433 100 441 109Q449 128 433 201Z"/>`:id===0?`
<path fill="${shade}" d="M153 230C104 151 100 64 135 62Q188 59 243 162ZM359 136Q434 39 459 66Q482 109 444 240Z"/>
<path fill="#803e27" d="M168 204Q115 100 136 92Q170 83 209 175ZM384 152Q447 65 451 94Q461 142 431 205Z"/>
<path fill="${fur}" d="M119 121Q109 46 146 51Q194 52 241 134L213 175Q195 107 164 91Q140 113 119 121ZM351 147Q388 68 452 56Q468 56 468 92Q448 76 429 96Q401 124 401 171Z"/>`:`
<path fill="${shade}" d="M190 140Q100 127 69 253Q58 300 104 316Q147 332 179 250L218 176ZM410 140Q515 133 539 258Q548 307 502 317Q448 337 424 239L382 171Z"/>`;
const face=cat?`
<path d="M128 285C128 199 180 134 297 132C409 128 465 188 472 275L490 303L472 302L484 331L455 327C420 440 172 439 142 332L113 336L132 306L110 310Z" fill="${fur}"/>
${id===6?'<path fill="#3e3735" d="M141 231Q172 133 292 132Q276 228 221 244Z"/><path fill="#c66a33" d="M341 134Q444 143 466 248Q390 299 342 248Q311 211 341 134Z"/>':id===3?'<path d="M145 209Q183 120 321 133Q279 162 244 225Q213 244 145 209ZM340 136Q426 143 464 230Q407 256 369 205Z" fill="#9195a1"/>':`<path d="M226 143Q241 217 264 215L259 137Q290 230 304 230Q315 226 329 135L337 213Q358 214 376 144Q295 120 226 143ZM130 258L197 270Q168 290 132 281ZM467 254L410 267Q425 288 471 281Z" fill="${shade}" opacity=".74"/>`}
<path d="M191 339Q252 342 287 239Q299 195 315 241Q348 334 420 338Q371 421 298 415Q223 412 191 339Z" fill="${milk}"/>
<ellipse cx="300" cy="330" rx="85" ry="53" fill="${milk}"/>
${eye(214,268,22)}${eye(386,268,22)}
<path d="M282 301Q300 292 318 301Q319 312 300 321Q283 312 282 301Z" fill="#9c4b42"/>
<path d="M300 321C299 339 276 345 263 330M300 321C301 338 323 347 337 330" stroke="${ink}" fill="none" stroke-width="5" stroke-linecap="round"/>
<g stroke="#403331" opacity=".8" stroke-width="3.3" fill="none" stroke-linecap="round"><path d="M215 311L98 290M210 325L81 331M218 340L105 374M389 311L504 286M392 326L520 332M383 340L492 372"/></g>`:`
<path fill="${fur}" d="M149 226C150 143 225 110 301 113C402 111 451 175 451 243L472 291L460 288L470 318L455 314C452 382 377 411 301 412C201 410 138 371 143 318L125 325L139 291L124 299Z"/>
<path fill="${fur}" d="M231 121Q249 96 283 99L270 109Q291 92 307 99L298 111L330 107L318 140Z"/>
<path fill="${milk}" d="M298 129C316 153 306 184 324 229C338 272 421 263 419 324Q415 411 300 415Q179 406 182 322C186 271 260 274 272 232Q295 188 298 129Z"/>
<path d="M180 216Q203 182 233 200Q205 200 180 216ZM360 196Q395 175 417 214Q390 194 360 196Z" fill="${id===2||id===7?milk:shade}"/>
${eye(214,247,20)}${eye(385,245,20)}
<path fill="${ink}" d="M230 324Q299 301 375 326Q366 390 300 386Q249 387 230 324Z"/>
<path fill="#f07b77" d="M260 370Q300 351 342 368L338 396C330 447 268 441 263 396Z"/>
<path d="M300 373L299 402" stroke="#cb554f" fill="none" stroke-linecap="round" stroke-width="4"/>
<path fill="${milk}" d="M220 321Q222 257 301 254Q373 253 383 325Q354 368 301 324Q260 367 220 321Z"/>
<g stroke="${ink}" stroke-width="5.5" fill="none" stroke-linecap="round"><path d="M301 301L301 324Q251 367 219 320M301 324Q350 369 382 320"/></g>
<path fill="${ink}" d="M256 277C256 253 340 251 344 275C348 294 320 315 301 315C282 315 254 293 256 277Z"/>
<path d="M270 275Q276 267 293 268" stroke="#706259" fill="none" stroke-linecap="round" stroke-width="6"/>
<g fill="${shade}" opacity=".68">${[[221,302],[237,290],[247,310],[358,298],[374,311],[355,316]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.3"/>`).join('')}</g>`;
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="${tag}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${haze}"/></linearGradient>
<pattern id="dust${tag}" width="33" height="29" patternUnits="userSpaceOnUse"><path d="M6 5l1 1m12 18l1.5 -1m-3 -11l1 .5m10 7l1 1M2 23h1" stroke="#713311" stroke-width="1.5" opacity=".12"/></pattern></defs>
<path fill="url(#${tag})" d="M0 0H600V560H0Z"/><circle fill="#fff6ce" opacity=".86" cx="490" cy="122" r="61"/>
${cloud(-55,190,1)}${cloud(407,201,1.15)}${cloud(245,93,.48)}
<path fill="${back}" d="M0 312Q91 260 198 341T425 330Q559 257 600 277V560H0Z"/>
<path fill="${grass}" d="M0 323Q159 322 253 405Q429 306 600 343V560H0Z"/>
${plant(63,481,1.12,-11,back)}${plant(565,461,1,14,back)}${plant(98,516,.93,18,'#255147')}${plant(524,509,.88,-20,'#255147')}
${star(72,240,.86)}${star(100,211,.49)}${star(510,255,.9)}${star(540,226,.5)}
<path fill="${fur}" d="M127 580Q130 421 222 358L381 357Q477 417 477 580Z"/>
<path fill="${milk}" d="M210 570Q221 491 301 435Q377 496 392 570Z"/>
<g transform="rotate(${[-7,6,4,-6,-5,8,-8,5][id]} 300 283)">
<path d="M413 403Q495 379 495 440L445 442L481 495Q420 483 390 429Z" fill="${scarf}"/>
<path d="M177 362Q294 391 425 351L433 415Q394 463 302 514Q227 470 174 414Z" fill="${scarf}"/>
<path d="M186 410Q263 463 304 488Q375 449 420 406" stroke="#fff1d0" fill="none" stroke-dasharray="10 8" stroke-width="3"/>
<path d="M291 449C268 422 310 420 309 441C319 417 353 438 327 456L306 469Z" fill="#fff6df"/>
${ears}${face}</g>
<path d="M0 424Q98 441 173 562H0ZM600 398Q496 428 424 560H600Z" fill="#244d44"/>
${plant(62,580,.83,18,'#6a9a69')}${plant(532,576,1,22,'#78aa78')}${plant(429,633,1.1,10,'#406e58')}${plant(140,611,.84,-23,'#477e60')}
${bloom(50,414,.88,'#ffebae')}${bloom(122,495,.65,'#fff8df')}${bloom(524,471,1,'#fff4c4')}${bloom(560,406,.52,'#fff5c4')}${bloom(465,526,.6,'#fff9cf')}
<path fill="url(#dust${tag})" d="M0 0H600V560H0Z"/></svg>`;
};
