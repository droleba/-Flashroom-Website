/* Shared by the Pages build, catalog and tests. No client credentials. */
(function (root) {
  'use strict'
  const repository = 'droleba/-Flashroom-Website'
  const api = 'https://api.github.com/repos/' + repository
  const github = 'https://github.com/' + repository
  const tag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
  function stable(records) {
    const assets = new Map(), versions = new Map()
    if (!Array.isArray(records)) throw Error('Invalid GitHub response')
    for (const r of records) {
      if (!r || typeof r.draft !== 'boolean' || typeof r.prerelease !== 'boolean') throw Error('Invalid release')
      if (r.draft || r.prerelease || !tag.test(r.tag_name)) continue
      const version = r.tag_name.slice(1)
      const name = 'Flashroom-Booth-' + version + '-LAN-x64.exe'
      const url = github + '/releases/download/' + r.tag_name + '/' + name
      const notes = github + '/releases/tag/' + r.tag_name
      if (!Array.isArray(r.assets)) throw Error('Missing asset data')
      for (const a of r.assets) {
        if (a.name !== name || a.state !== 'uploaded') continue
        if (a.browser_download_url !== url || r.html_url !== notes ||
            !Number.isSafeInteger(a.id) || a.id <= 0 ||
            !Number.isSafeInteger(a.download_count) || a.download_count < 0 ||
            !Number.isSafeInteger(a.size) || a.size <= 0 ||
            !r.published_at || !Number.isFinite(Date.parse(r.published_at))) throw Error('Invalid installer metadata')
        if (assets.has(a.id) || versions.has(version)) continue
        assets.set(a.id, true)
        versions.set(version, {version, published:r.published_at, size:a.size, downloads:a.download_count, url, notes})
      }
    }
    return [...versions.values()].sort((a,b) => Date.parse(b.published) - Date.parse(a.published))
  }
  async function snapshot(request) {
    const meta = await request(api)
    if (meta.full_name !== repository || typeof meta.private !== 'boolean') throw Error('Unexpected repository')
    const records = []
    for (let page=1; ; page++) {
      if (page > 100) throw Error('Release list incomplete')
      const batch = await request(api + '/releases?per_page=100&page=' + page)
      if (!Array.isArray(batch)) throw Error('Release list unavailable')
      records.push(...batch)
      if (batch.length < 100) break
    }
    const eligible = stable(records)
    return {public:!meta.private, checked:new Date().toISOString(), releases:meta.private ? [] : eligible}
  }
  function validate(data) {
    if (!data || !Number.isFinite(Date.parse(data.checked)) || typeof data.public !== 'boolean' ||
        !Array.isArray(data.releases) || (!data.public && data.releases.length)) throw Error('Invalid snapshot')
    const records=data.releases.map((v,index)=>({
      tag_name:'v'+v.version, published_at:v.published, draft:false, prerelease:false, html_url:v.notes,
      assets:[{name:'Flashroom-Booth-'+v.version+'-LAN-x64.exe', id:index+1, size:v.size,
        download_count:v.downloads, state:'uploaded', browser_download_url:v.url}]
    }))
    const rows=stable(records)
    if(rows.length!==records.length)throw Error('Unexpected release')
    return {...data,releases:rows}
  }
  if (typeof module !== 'undefined') {
    module.exports = {stable,snapshot,validate,repository}
    return
  }
  const el = id => document.getElementById(id)
  const date = value => new Date(value).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
  async function read(url) {
    const res=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)})
    if (!res.ok) throw Error('Release data unavailable')
    return res.json()
  }
  function display(data, stale=false) {
    const rows=data.releases, latest=rows[0]
    el('checked').textContent=(stale?'GitHub unavailable. Last checked ':'Checked on GitHub · ')+date(data.checked)
    el('versions').replaceChildren()
    el('history').hidden=!latest
    el('downloadButton').hidden=!latest
    el('notes').hidden=!latest
    el('latestCount').textContent=latest?latest.downloads.toLocaleString():'—'
    el('allCount').textContent=rows.reduce((sum,x)=>sum+x.downloads,0).toLocaleString()
    if(!latest) {
      el('stableTitle').textContent='No public stable installer yet'
      el('stableInfo').textContent='This page lists published Windows installers only. Private tests and prereleases are excluded.'
      return
    }
    el('stableTitle').textContent='Flashroom Booth '+latest.version
    el('stableInfo').textContent=date(latest.published)+' · Windows x64 · '+(latest.size/1048576).toFixed(1)+' MiB'
    el('downloadButton').href=latest.url
    el('notes').href=latest.notes
    for(const item of rows) {
      const a=document.createElement('a')
      a.textContent='Version '+item.version+' · '+date(item.published)+' · Release notes'
      a.href=item.notes
      el('versions').append(a)
    }
  }
  async function update() {
    let saved
    try {
      const fallback=await read('releases.json')
      if (fallback.checked && fallback.public) saved=validate(fallback)
    } catch {}
    if (saved && !saved.public) saved=undefined
    try {display(await snapshot(read))}
    catch {
      if(saved)display(saved,true)
      else {
        el('stableTitle').textContent='Release information unavailable'
        el('stableInfo').textContent='Please try again later. Download totals could not be verified.'
      }
    }
  }
  update()
})(globalThis)
