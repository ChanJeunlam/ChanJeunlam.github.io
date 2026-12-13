async function prepare() {
  const label = document.getElementById('status')
  const message = text => { if (label) label.textContent = text }
  if (!window.isSecureContext || !('serviceWorker' in navigator)) {
    message('当前环境无法保存离线版，请使用 HTTPS 和系统浏览器。')
    return
  }
  let timer
  try {
    const reg = await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
    if (reg.scope !== new URL('./',location.href).href) throw new Error('Scope mismatch')
    const worker = reg.installing || reg.waiting
    if (worker) await Promise.race([
      new Promise((resolve,reject) => {
        function check() {
          if (worker.state === 'redundant') reject(new Error('Installation failed'))
          if (['installed','activated'].includes(worker.state)) resolve()
        }
        worker.addEventListener('statechange',check)
        check()
      }),
      new Promise((_,reject) => {timer = setTimeout(reject,60000)})
    ])
    await navigator.serviceWorker.ready
    message(reg.waiting ? '更新已下载，关闭所有游戏窗口后重新打开即可使用。' : '离线资源已就绪，可在此浏览器断网练习。')
  } catch {
    message('离线资源未能保存，请检查连接与可用空间后刷新重试。')
  } finally {
    clearTimeout(timer)
  }
}
prepare()
