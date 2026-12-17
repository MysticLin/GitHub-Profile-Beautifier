// This renderer is also embedded in the offline editor. Keep it independent of Node APIs.
export function introCard(side, fields) {
  const left = side === 'left'
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const clean = key => {
    const s = fields?.[key]
    if (typeof s !== 'string') throw new TypeError('intro.json: '+side+'.'+key+' must be a string')
    return s.replace(/[\p{Cc}\p{Cs}\uFFFE\uFFFF]/gu,' ').trim()
  }
  const title = clean('title')
  const lines = [clean('line1'),clean('line2')].filter(Boolean)
  if (!title && !lines.length) return ''
  const text = (s,y,size,width,fill,attrs='') => {
    // Reserve one em for CJK, two-thirds for Latin. Shorten by grapheme, never by byte.
    let units=0, value=''
    for (const {segment} of new Intl.Segmenter().segment(s)) {
      const step = /^[\x20-\x7e]$/.test(segment) ? .64 : 1
      if ((units+step)*size > width-size) { value+='…'; break }
      units+=step
      value+=segment
    }
    return `<text x="98" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" ${attrs}>${escape(value)}</text>`
  }
  const edge=left?'#94cbd8':'#c4ade8'
  const paper=left?'#f1fcff':'#fbf7ff'
  const ink=left?'#146c82':'#7945ac'
  const icon = left
    ? '<path fill="#438da2" d="M3 2h12v2h2v3h1v6h-4v-2H4v2H0V7h1V4h2z"/><path fill="#ddffff" d="M4 5h2v2h2v1H6v2H4V8H2V7h2z"/><path fill="#ffcf66" d="M13 5h2v2h-2z"/><path fill="#ffb0bc" d="M10 8h2v2h-2z"/>'
    : '<path fill="#9161bc" d="M2 2h5v2h4V2h5v2h2v5h-2v2h-2v2h-3v2H7v-2H4v-2H2V9H0V4h2z"/><path fill="#ea84af" d="M2 4h5v2h4V4h5v5h-2v2h-3v2H7v-2H4V9H2z"/><path fill="#ffedf4" d="M3 5h3v2H3z"/>'
  const frame='M10 2H186V6H191V11H195V71H191V76H186V80H10V76H5V71H1V11H5V6H10Z'
  const start = (title ? 46 : 37) + (lines.length===1 ? 10 : 0)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 196 84" width="196" height="84" role="img" font-family="Segoe UI,Microsoft YaHei UI,sans-serif">
    <title>${escape([title,...lines].filter(Boolean).join(' · '))}</title>
    <path d="${frame}" fill="${edge}" opacity=".38" transform="translate(0 3)"/>
    <path d="${frame}" fill="${paper}" stroke="${edge}" stroke-width="1.5"/>
    ${title ? `<g transform="translate(16 ${lines.length?12:33})" shape-rendering="crispEdges">${icon}</g>
      ${text(title,lines.length?23:45,13,122,ink,'font-family="Consolas,monospace" font-weight="bold"')}
      <path fill="${edge}" d="M164 ${lines.length?17:38}h4v4h-4z m8 0h4v4h-4z"/>` : ''}
    ${lines.map((s,i)=>text(s,start+i*20,i?14:15,168,i?'#536779':'#223f5c',i?'':'font-weight="600"')).join('')}
  </svg>`
}
