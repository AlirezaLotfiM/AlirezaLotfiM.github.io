import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { flagshipProjects } from '../src/data/portfolioData.js'

// Render project artwork into JPEGs for clients that do not execute JavaScript.
const font = (await readFile('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).toString('base64')
const cards = [
  ['Branch queue','management','Kiosk · Counter · Display','#102e2a','#93f0c1',
    '<rect x="36" y="65" width="300" height="240" rx="18" fill="white"/><text x="65" y="115" font-size="18">NOW SERVING</text><text x="58" y="226" font-size="116" font-weight="800">104</text><path d="M37 249H336" stroke="#142b24" stroke-dasharray="6 7"/><text x="66" y="286" font-size="18">COUNTER  02</text>'],
  ['Biometric','verification','Donor identity · Plasma centers','#362432','#ffbdc8',
    '<g fill="none" stroke="#362432" stroke-width="9" stroke-linecap="round">'+Array.from({length:6},(_,i)=>'<path d="M'+(58+i*21)+' 205 a'+(132-i*21)+' '+(132-i*21)+' 0 1 1 '+(264-i*42)+' 0 q0 53 -'+(19+i*7)+' '+(47+i*12)+'"/>').join('')+'<path d="M190 194 Q190 255 122 292"/></g>'],
  null,
  ['NeuroFlow','message queue','RabbitMQ · Redis · .NET Workers','#21264a','#c1ccff',
    '<g stroke="#21264a" fill="none" stroke-width="9"><path d="M80 190H290M190 190V90H275M190 190V290H275"/><g fill="#21264a"><circle cx="80" cy="190" r="36"/><rect x="263" y="60" width="60" height="60" rx="12"/><rect x="263" y="160" width="60" height="60" rx="12"/><rect x="263" y="260" width="60" height="60" rx="12"/></g></g>'],
  ['Staff training','& assessment','Courses · Exams · Results','#372718','#ffdb95',
    '<rect x="65" y="45" width="250" height="290" rx="20" fill="#fffdf6"/><path d="M98 96H233M98 126H280M98 155H240" stroke="#372718" stroke-width="13"/><circle cx="238" cy="247" r="62" fill="#372718"/><path d="M207 248l22 21 41-48" stroke="#ffdb95" stroke-width="12" fill="none"/>']
]
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [i, card] of cards.entries()) {
    if (!card) continue
    const [a,b,stack,bg,ink,art] = card
    const {slug} = flagshipProjects[i]
    const folder = 'public/projects/' + slug
    await mkdir(folder, {recursive:true})
    await page.setContent(`<style>@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font})}body{margin:0;padding:64px;background:${bg};color:white;font:500 24px Inter}header,footer{display:flex;justify-content:space-between}header{color:${ink}}h1{font-size:76px;letter-spacing:-4px;line-height:1.04;margin:100px 0 26px}footer{position:absolute;bottom:60px;width:1072px;font-size:21px;border-top:1px solid #ffffff44;padding-top:24px}svg{position:absolute;right:60px;top:104px;background:${ink};border-radius:50%;transform:rotate(-7deg)}</style>
    <header>AL &nbsp; / &nbsp; SELECTED WORK &nbsp; 0${i+1}</header>
    <h1>${a}<br>${b}</h1>${stack}
    <svg width="380" height="380" viewBox="0 0 380 380" fill="${bg}">${art}</svg>
    <footer><span>Alireza Lotfi Moghaddam</span><span>alirz.ir</span></footer>`)
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:folder+'/share.jpg',quality:92})
  }
} finally { await browser.close() }
