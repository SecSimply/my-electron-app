window.electronAPI.getVersions().then(({ node, chrome, electron }) => {
  document.getElementById('versions').innerHTML =
    `<span>Electron <b>${electron}</b></span>` +
    `<span>Chrome <b>${chrome}</b></span>` +
    `<span>Node <b>${node}</b></span>`
})

document.getElementById('btn-network').addEventListener('click', async function () {
  this.disabled = true
  this.textContent = 'loading…'

  const panel = document.getElementById('network-panel')
  panel.style.display = 'flex'

  document.getElementById('proxy-value').textContent = '…'
  document.getElementById('ping-output').textContent = '…'

  const [proxy, ping] = await Promise.all([
    window.electronAPI.getProxy(),
    window.electronAPI.ping(),
  ])

  document.getElementById('proxy-value').textContent = proxy

  const pingEl = document.getElementById('ping-output')
  pingEl.textContent = ping.output
  pingEl.className = ping.ok ? 'ok' : 'fail'

  this.textContent = 'refresh'
  this.disabled = false
})
