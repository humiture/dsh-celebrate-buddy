/*!
 * dsh-celebrate-buddy — browser half
 * 庆庆：跟着 Agent 状态变表情的桌宠，一轮任务跑完满屏撒彩带和 emoji。
 * MIT License © 2026 Humiture
 *
 * 手写的 closure-factory 产物（与 DeepSeek Harness client 打包格式一致）：
 * 由宿主 ModuleLoader 加载，外部依赖只用平台基线里的 react。
 */
window.__ModuleLoader__.load({
  id: 'dsh-celebrate-buddy',
  factory: (require) => {
    'use strict'
    const module = { exports: {} }
    const React = require('react')
    const { useEffect, useRef } = React
    const h = React.createElement

    const PLUGIN_ID = 'dsh-celebrate-buddy'
    const SIGNAL = 'dsh-celebrate-buddy:signal'
    const PREFS_KEY = 'dsh-celebrate-buddy:prefs'
    const SLEEP_AFTER_MS = 120000
    const DONE_SETTLE_MS = 400

    // ------------------------------------------------------------------ 文案
    const ZH = (navigator.language || '').toLowerCase().startsWith('zh')
    const TEXT = ZH
      ? {
          done: ['搞定！🎉', '完成啦，辛苦了～', '又搞定一个！✨', '漂亮，收工！', '这一轮跑完了 👍'],
          start: ['开工！', '我在盯着呢…', '冲呀～'],
          waiting: '等你确认一下 👀',
          error: ['出错了，去看看？', '哎呀，好像卡住了…'],
          click: ['你好呀～', '我叫庆庆！', '任务跑完我会撒彩带', '双击我，提前预演一下庆祝', '拖动我可以换个位置', 'Ctrl+Shift+B 可以把我藏起来'],
          hidden: '我先躲起来了，按 Ctrl+Shift+B 叫我回来',
          back: '我回来啦～',
          hide: '隐藏',
          sleep: '有点困了…',
        }
      : {
          done: ['Done! 🎉', 'All finished, nice work!', 'Another one done! ✨', 'Beautiful. Wrapped up!', 'That turn is complete 👍'],
          start: ['On it!', 'Watching closely…', "Let's go!"],
          waiting: 'Waiting for your OK 👀',
          error: ['Something went wrong, take a look?', 'Oops, looks like it got stuck…'],
          click: ['Hi there!', "I'm Qingqing!", 'I throw confetti when a task finishes', 'Double-click me for a preview', 'Drag me anywhere', 'Ctrl+Shift+B hides me'],
          hidden: "I'm hiding. Press Ctrl+Shift+B to bring me back",
          back: "I'm back!",
          hide: 'Hide',
          sleep: 'Getting sleepy…',
        }
    const pick = (list) => list[Math.floor(Math.random() * list.length)]

    // ------------------------------------------------------------------ 偏好
    function loadPrefs () {
      const base = { left: null, top: null, hidden: false }
      try {
        return Object.assign(base, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'))
      } catch (_) {
        return base
      }
    }
    function savePrefs (prefs) {
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)) } catch (_) { /* 隐私模式等 */ }
    }

    const emit = (detail) => window.dispatchEvent(new CustomEvent(SIGNAL, { detail }))
    const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ------------------------------------------------------------------ 样式
    const CSS = `
.cb-root{position:fixed;z-index:2147483000;width:96px;height:112px;user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}
.cb-root[data-dragging]{cursor:grabbing}
.cb-root[hidden]{display:none}
.cb-svg{width:96px;height:96px;display:block;overflow:visible;filter:drop-shadow(0 4px 6px rgba(0,0,0,.18))}
.cb-body{transform-origin:60px 108px;animation:cb-breathe 3.2s ease-in-out infinite}
@keyframes cb-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,.97)}}
.cb-eye{transform-box:fill-box;transform-origin:center;animation:cb-blink 4.6s infinite}
@keyframes cb-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.cb-eyes-open,.cb-eyes-happy,.cb-eyes-closed,.cb-eyes-x{transition:opacity .15s}
.cb-eyes-happy,.cb-eyes-closed,.cb-eyes-x{opacity:0}
.cb-mouth{opacity:0;transition:opacity .15s}
.cb-mouth-smile{opacity:1}
.cb-bulb{fill:#FFF6D6;transition:fill .2s}
.cb-bulb-glow{fill:#FFF6D6;opacity:0}
.cb-arm-l,.cb-arm-r{transform-box:fill-box;transform-origin:center}
.cb-sweat,.cb-bang,.cb-zzz{opacity:0}
.cb-hide{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font:12px/20px system-ui;cursor:pointer;opacity:0;transition:opacity .15s;padding:0}
.cb-root:hover .cb-hide{opacity:1}
.cb-bubble{position:absolute;bottom:116px;right:0;max-width:220px;width:max-content;padding:7px 11px;border-radius:12px;background:#fff;color:#222;font:13px/1.4 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.18);opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:none;white-space:normal}
.cb-bubble::after{content:"";position:absolute;bottom:-6px;right:34px;border:6px solid transparent;border-top-color:#fff;border-bottom:0}
.cb-bubble[data-show]{opacity:1;transform:none}
@media (prefers-color-scheme:dark){.cb-bubble{background:#2b2b30;color:#f2f2f2}.cb-bubble::after{border-top-color:#2b2b30}}

/* 运行中：灯泡青色呼吸，眼睛左右看，身体轻快起伏 */
.cb-root[data-mood="running"] .cb-bulb{fill:#22D3EE}
.cb-root[data-mood="running"] .cb-bulb-glow{fill:#22D3EE;animation:cb-pulse 1s ease-in-out infinite}
.cb-root[data-mood="running"] .cb-pupils{animation:cb-look 2.4s ease-in-out infinite}
.cb-root[data-mood="running"] .cb-body{animation:cb-bob .9s ease-in-out infinite}
.cb-root[data-mood="running"] .cb-mouth-smile{opacity:0}
.cb-root[data-mood="running"] .cb-mouth-line{opacity:1}
@keyframes cb-pulse{0%,100%{opacity:.15;transform:scale(1)}50%{opacity:.6;transform:scale(1.6)}}
@keyframes cb-look{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}
@keyframes cb-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.cb-bulb-glow{transform-box:fill-box;transform-origin:center}

/* 等你确认：灯泡琥珀闪烁，举手，头顶感叹号 */
.cb-root[data-mood="waiting"] .cb-bulb{fill:#F59E0B;animation:cb-flash .8s steps(2) infinite}
.cb-root[data-mood="waiting"] .cb-bang{opacity:1;animation:cb-hop .8s ease-in-out infinite}
.cb-root[data-mood="waiting"] .cb-arm-r{transform:translate(2px,-30px) rotate(-35deg)}
.cb-root[data-mood="waiting"] .cb-mouth-smile{opacity:0}
.cb-root[data-mood="waiting"] .cb-mouth-o{opacity:1}
@keyframes cb-flash{50%{fill:#FFE3A3}}
@keyframes cb-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}

/* 出错：灯泡红色，流汗，眼睛打叉，抖一下 */
.cb-root[data-mood="error"] .cb-bulb{fill:#EF4444}
.cb-root[data-mood="error"] .cb-sweat{opacity:1;animation:cb-drip 1.6s ease-in infinite}
.cb-root[data-mood="error"] .cb-eyes-open{opacity:0}
.cb-root[data-mood="error"] .cb-eyes-x{opacity:1}
.cb-root[data-mood="error"] .cb-mouth-smile{opacity:0}
.cb-root[data-mood="error"] .cb-mouth-worry{opacity:1}
.cb-root[data-mood="error"] .cb-svg{animation:cb-shake .5s ease-in-out 2}
@keyframes cb-drip{0%{transform:translateY(0);opacity:1}100%{transform:translateY(10px);opacity:0}}
@keyframes cb-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}

/* 庆祝：跳两下，双手举高，眯眼大笑，灯泡变彩虹 */
.cb-root[data-mood="celebrate"] .cb-svg{animation:cb-jump .55s cubic-bezier(.3,.7,.4,1) 3}
.cb-root[data-mood="celebrate"] .cb-arm-l{transform:translate(-2px,-34px) rotate(35deg)}
.cb-root[data-mood="celebrate"] .cb-arm-r{transform:translate(2px,-34px) rotate(-35deg)}
.cb-root[data-mood="celebrate"] .cb-eyes-open{opacity:0}
.cb-root[data-mood="celebrate"] .cb-eyes-happy{opacity:1}
.cb-root[data-mood="celebrate"] .cb-mouth-smile{opacity:0}
.cb-root[data-mood="celebrate"] .cb-mouth-open{opacity:1}
.cb-root[data-mood="celebrate"] .cb-bulb{animation:cb-rainbow .6s linear infinite}
@keyframes cb-jump{0%,100%{transform:translateY(0) scale(1,1)}15%{transform:translateY(0) scale(1.08,.9)}50%{transform:translateY(-26px) scale(.95,1.06)}85%{transform:translateY(0) scale(1.06,.94)}}
@keyframes cb-rainbow{0%{fill:#FF5E5B}20%{fill:#FFB400}40%{fill:#36D399}60%{fill:#2D9CDB}80%{fill:#9B51E0}100%{fill:#FF5E5B}}

/* 打招呼：右手挥一挥 */
.cb-root[data-mood="wave"] .cb-arm-r{animation:cb-wave .4s ease-in-out 3}
.cb-root[data-mood="wave"] .cb-mouth-smile{opacity:0}
.cb-root[data-mood="wave"] .cb-mouth-open{opacity:1}
@keyframes cb-wave{0%,100%{transform:translate(2px,-28px) rotate(-15deg)}50%{transform:translate(8px,-31px) rotate(-55deg)}}

/* 打瞌睡：闭眼，冒 z，灯泡变暗 */
.cb-root[data-mood="sleep"] .cb-eyes-open{opacity:0}
.cb-root[data-mood="sleep"] .cb-eyes-closed{opacity:1}
.cb-root[data-mood="sleep"] .cb-zzz{opacity:1;animation:cb-float 2.4s ease-in-out infinite}
.cb-root[data-mood="sleep"] .cb-bulb{fill:#9CA3AF}
.cb-root[data-mood="sleep"] .cb-body{animation-duration:5s}
@keyframes cb-float{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(8px,-14px);opacity:0}}
.cb-zzz,.cb-sweat,.cb-bang{transform-box:fill-box}

.cb-arm-l,.cb-arm-r{transition:transform .25s ease}
.cb-confetti{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483001}

@media (prefers-reduced-motion:reduce){
  .cb-root *,.cb-root{animation:none!important;transition:none!important}
}
`

    // ------------------------------------------------------------------ 角色（原创）
    const SVG = `
<svg class="cb-svg" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <linearGradient id="cb-skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFD27A"/>
      <stop offset="1" stop-color="#FF8A3D"/>
    </linearGradient>
  </defs>
  <ellipse cx="60" cy="112" rx="30" ry="5" fill="rgba(0,0,0,.15)"/>
  <g class="cb-body">
    <line x1="60" y1="24" x2="60" y2="10" stroke="#C2622A" stroke-width="3" stroke-linecap="round"/>
    <circle class="cb-bulb-glow" cx="60" cy="8" r="7"/>
    <circle class="cb-bulb" cx="60" cy="8" r="6" stroke="#C2622A" stroke-width="1.5"/>
    <g class="cb-arm-l"><ellipse cx="18" cy="76" rx="8" ry="6" fill="#FF9A4D" stroke="#C2622A" stroke-width="1.5"/></g>
    <g class="cb-arm-r"><ellipse cx="102" cy="76" rx="8" ry="6" fill="#FF9A4D" stroke="#C2622A" stroke-width="1.5"/></g>
    <path d="M60 22 C93 22 106 46 106 73 C106 99 86 108 60 108 C34 108 14 99 14 73 C14 46 27 22 60 22 Z" fill="url(#cb-skin)" stroke="#C2622A" stroke-width="2"/>
    <ellipse cx="46" cy="44" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-20 46 44)"/>
    <ellipse cx="36" cy="80" rx="7" ry="4.5" fill="#FF6B8B" opacity=".45"/>
    <ellipse cx="84" cy="80" rx="7" ry="4.5" fill="#FF6B8B" opacity=".45"/>
    <g class="cb-eyes-open">
      <g class="cb-pupils">
        <ellipse class="cb-eye" cx="46" cy="64" rx="5.5" ry="7.5" fill="#2A1A10"/>
        <ellipse class="cb-eye" cx="74" cy="64" rx="5.5" ry="7.5" fill="#2A1A10"/>
        <circle cx="48" cy="61" r="2" fill="#fff"/>
        <circle cx="76" cy="61" r="2" fill="#fff"/>
      </g>
    </g>
    <g class="cb-eyes-happy" fill="none" stroke="#2A1A10" stroke-width="3" stroke-linecap="round">
      <path d="M40 66 Q46 58 52 66"/><path d="M68 66 Q74 58 80 66"/>
    </g>
    <g class="cb-eyes-closed" fill="none" stroke="#2A1A10" stroke-width="3" stroke-linecap="round">
      <path d="M40 64 Q46 69 52 64"/><path d="M68 64 Q74 69 80 64"/>
    </g>
    <g class="cb-eyes-x" stroke="#2A1A10" stroke-width="3" stroke-linecap="round">
      <path d="M42 60 L50 68 M50 60 L42 68"/><path d="M70 60 L78 68 M78 60 L70 68"/>
    </g>
    <path class="cb-mouth cb-mouth-smile" d="M52 80 Q60 88 68 80" fill="none" stroke="#2A1A10" stroke-width="3" stroke-linecap="round"/>
    <path class="cb-mouth cb-mouth-line" d="M54 83 L66 83" fill="none" stroke="#2A1A10" stroke-width="3" stroke-linecap="round"/>
    <path class="cb-mouth cb-mouth-open" d="M50 78 Q60 96 70 78 Z" fill="#7A2E1A" stroke="#2A1A10" stroke-width="2" stroke-linejoin="round"/>
    <ellipse class="cb-mouth cb-mouth-o" cx="60" cy="83" rx="4" ry="5" fill="#7A2E1A" stroke="#2A1A10" stroke-width="2"/>
    <path class="cb-mouth cb-mouth-worry" d="M52 86 Q60 79 68 86" fill="none" stroke="#2A1A10" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path class="cb-sweat" d="M92 40 Q98 50 92 54 Q86 50 92 40 Z" fill="#7DD3FC"/>
  <g class="cb-bang"><rect x="96" y="6" width="6" height="16" rx="3" fill="#F59E0B"/><circle cx="99" cy="28" r="3.2" fill="#F59E0B"/></g>
  <text class="cb-zzz" x="88" y="24" font-size="16" font-weight="700" fill="#6B7280" font-family="system-ui">z</text>
</svg>`

    // ------------------------------------------------------------------ 彩带
    function confetti (originX, originY) {
      if (reducedMotion()) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = window.innerWidth
      const H = window.innerHeight
      const canvas = document.createElement('canvas')
      canvas.className = 'cb-confetti'
      canvas.dataset.plugin = PLUGIN_ID
      canvas.width = W * dpr
      canvas.height = H * dpr
      document.body.appendChild(canvas)
      const g = canvas.getContext('2d')
      g.scale(dpr, dpr)
      const colors = ['#FF5E5B', '#FFB400', '#36D399', '#2D9CDB', '#9B51E0', '#FF8A3D', '#F472B6']
      const emojis = ['🎉', '✨', '🎊', '👍', '🥳', '⭐', '💯', '🌟']
      const parts = []
      const rnd = (a, b) => a + Math.random() * (b - a)
      for (let i = 0; i < 90; i++) {
        parts.push({ x: originX, y: originY, vx: rnd(-7, 7), vy: rnd(-17, -8), g: 0.38, w: rnd(6, 11), h: rnd(8, 15), r: rnd(0, 6.28), vr: rnd(-0.3, 0.3), c: colors[i % colors.length], e: null })
      }
      for (let i = 0; i < 18; i++) {
        parts.push({ x: originX, y: originY, vx: rnd(-6, 6), vy: rnd(-16, -9), g: 0.34, s: rnd(22, 36), r: rnd(-0.4, 0.4), vr: rnd(-0.05, 0.05), e: pick(emojis) })
      }
      for (let i = 0; i < 70; i++) {
        parts.push({ x: rnd(0, W), y: rnd(-H * 0.4, -10), vx: rnd(-1.2, 1.2), vy: rnd(2, 4.5), g: 0.04, w: rnd(6, 10), h: rnd(8, 14), r: rnd(0, 6.28), vr: rnd(-0.2, 0.2), c: colors[i % colors.length], e: null })
      }
      const DURATION = 2600
      const t0 = performance.now()
      let last = t0
      let raf = 0
      const frame = (now) => {
        const t = now - t0
        // 按真实时间推进（以 60 帧为基准），高刷屏和后台降频时速度都一致
        const dt = Math.min(4, (now - last) / 16.67)
        last = now
        g.clearRect(0, 0, W, H)
        const fade = t > DURATION - 600 ? Math.max(0, (DURATION - t) / 600) : 1
        g.globalAlpha = fade
        for (const p of parts) {
          p.vy += p.g * dt
          p.vx *= Math.pow(0.99, dt)
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.r += p.vr * dt
          g.save()
          g.translate(p.x, p.y)
          g.rotate(p.r)
          if (p.e) {
            g.font = `${p.s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`
            g.textAlign = 'center'
            g.textBaseline = 'middle'
            g.fillText(p.e, 0, 0)
          } else {
            g.fillStyle = p.c
            g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2)
          }
          g.restore()
        }
        if (t < DURATION) raf = requestAnimationFrame(frame)
        else canvas.remove()
      }
      raf = requestAnimationFrame(frame)
      return () => { cancelAnimationFrame(raf); canvas.remove() }
    }

    // ------------------------------------------------------------------ 桌宠本体
    function createPet () {
      const prefs = loadPrefs()
      const root = document.createElement('div')
      root.className = 'cb-root'
      root.dataset.plugin = PLUGIN_ID
      root.dataset.mood = 'idle'
      root.setAttribute('role', 'img')
      root.setAttribute('aria-label', ZH ? '桌宠庆庆' : 'Qingqing, the celebrate buddy')
      // 渐变 id 每个实例唯一，避免和页面上其他 SVG 撞 id
      const gid = 'cb-skin-' + Math.random().toString(36).slice(2, 8)
      root.innerHTML = SVG.replace(/cb-skin/g, gid)
      const bubble = document.createElement('div')
      bubble.className = 'cb-bubble'
      root.appendChild(bubble)
      const hideBtn = document.createElement('button')
      hideBtn.className = 'cb-hide'
      hideBtn.type = 'button'
      hideBtn.title = TEXT.hide
      hideBtn.textContent = '×'
      root.appendChild(hideBtn)
      document.body.appendChild(root)

      let base = 'idle'           // 来自会话：idle / running / waiting / error
      let transient = null        // 临时表情：celebrate / wave
      let transientTimer = 0
      let bubbleTimer = 0
      let sleepTimer = 0
      let doneTimer = 0
      let stopConfetti = null

      const render = () => {
        let mood = transient || base
        if (!transient && base === 'idle' && root.dataset.sleepy) mood = 'sleep'
        root.dataset.mood = mood
      }
      const say = (text, ms = 2600) => {
        bubble.textContent = text
        bubble.dataset.show = ''
        clearTimeout(bubbleTimer)
        bubbleTimer = setTimeout(() => { delete bubble.dataset.show }, ms)
      }
      const flash = (mood, ms) => {
        transient = mood
        clearTimeout(transientTimer)
        transientTimer = setTimeout(() => { transient = null; render() }, ms)
        render()
      }
      const armSleep = () => {
        clearTimeout(sleepTimer)
        delete root.dataset.sleepy
        if (base !== 'idle') return
        sleepTimer = setTimeout(() => { root.dataset.sleepy = '1'; render() }, SLEEP_AFTER_MS)
      }

      // 位置：默认右下角（避开输入框），拖动后记住
      const place = () => {
        const w = root.offsetWidth || 96
        const hgt = root.offsetHeight || 112
        let left = prefs.left
        let top = prefs.top
        if (left == null || top == null) {
          left = window.innerWidth - w - 28
          top = window.innerHeight - hgt - 140
        }
        left = Math.min(Math.max(4, left), window.innerWidth - w - 4)
        top = Math.min(Math.max(4, top), window.innerHeight - hgt - 4)
        root.style.left = left + 'px'
        root.style.top = top + 'px'
      }
      const applyHidden = () => { root.hidden = !!prefs.hidden }
      place()
      applyHidden()

      const celebrate = (line) => {
        flash('celebrate', 1900)
        say(line || pick(TEXT.done), 3200)
        const rect = root.getBoundingClientRect()
        if (stopConfetti) stopConfetti()
        stopConfetti = confetti(rect.left + rect.width / 2, rect.top + 30)
        armSleep()
      }

      // 会话信号
      const onSignal = (ev) => {
        const d = ev.detail || {}
        if (d.type === 'state') {
          const prev = base
          base = d.state
          if (base === 'error') clearTimeout(doneTimer)
          if (base === 'running' && prev !== 'running' && Math.random() < 0.35) say(pick(TEXT.start), 1600)
          if (base === 'waiting' && prev !== 'waiting') say(TEXT.waiting, 4000)
          if (base === 'error' && prev !== 'error') say(pick(TEXT.error), 4000)
          armSleep()
          render()
        } else if (d.type === 'done') {
          // 等一小会儿：出错状态有时晚一拍才到，避免"先报喜再报错"
          clearTimeout(doneTimer)
          doneTimer = setTimeout(() => { if (base !== 'error') celebrate() }, DONE_SETTLE_MS)
        } else if (d.type === 'demo') {
          celebrate()
        }
      }
      window.addEventListener(SIGNAL, onSignal)

      // 拖动 / 单击 / 双击
      let drag = null
      let clickTimer = 0
      const onDown = (e) => {
        if (e.button !== 0 || e.target === hideBtn) return
        const rect = root.getBoundingClientRect()
        drag = { id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top, x0: e.clientX, y0: e.clientY, moved: false }
        root.setPointerCapture(e.pointerId)
      }
      const onMove = (e) => {
        if (!drag || e.pointerId !== drag.id) return
        if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return
        drag.moved = true
        root.dataset.dragging = ''
        prefs.left = e.clientX - drag.dx
        prefs.top = e.clientY - drag.dy
        place()
      }
      const onUp = (e) => {
        if (!drag || e.pointerId !== drag.id) return
        const wasDrag = drag.moved
        drag = null
        delete root.dataset.dragging
        if (wasDrag) {
          savePrefs(prefs)
          return
        }
        // 单击：等双击窗口过去再打招呼
        clearTimeout(clickTimer)
        clickTimer = setTimeout(() => {
          flash('wave', 1300)
          say(pick(TEXT.click))
          armSleep()
        }, 260)
      }
      const onDbl = (e) => {
        e.preventDefault()
        clearTimeout(clickTimer)
        celebrate()
      }
      root.addEventListener('pointerdown', onDown)
      root.addEventListener('pointermove', onMove)
      root.addEventListener('pointerup', onUp)
      root.addEventListener('pointercancel', onUp)
      root.addEventListener('dblclick', onDbl)

      const toggle = (hidden) => {
        prefs.hidden = hidden
        savePrefs(prefs)
        applyHidden()
        if (!hidden) { place(); flash('wave', 1300); say(TEXT.back) }
      }
      hideBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        say(TEXT.hidden, 2200)
        setTimeout(() => toggle(true), 1800)
      })
      const onKey = (e) => {
        if (e.ctrlKey && e.shiftKey && !e.altKey && (e.key === 'B' || e.key === 'b')) {
          e.preventDefault()
          toggle(!prefs.hidden)
        }
      }
      window.addEventListener('keydown', onKey)
      const onResize = () => place()
      window.addEventListener('resize', onResize)

      armSleep()
      render()

      return () => {
        window.removeEventListener(SIGNAL, onSignal)
        window.removeEventListener('keydown', onKey)
        window.removeEventListener('resize', onResize)
        clearTimeout(transientTimer); clearTimeout(bubbleTimer); clearTimeout(sleepTimer)
        clearTimeout(doneTimer); clearTimeout(clickTimer)
        if (stopConfetti) stopConfetti()
        root.remove()
      }
    }

    // ------------------------------------------------------------------ React 组件
    // 会话状态桥：挂在会话作用域（输入框底栏槽位），自身不渲染任何东西
    function stateOf (snapshot) {
      if (snapshot.promptError || snapshot.lastAgentError) return 'error'
      if (snapshot.running) return 'running'
      return 'idle'
    }
    function SessionBridge (props) {
      const state = props.useSession(stateOf)
      const waiting = props.useSessionStatus((map) => {
        const entry = map.get(props.sessionId)
        return !!(entry && entry.pendingInteraction !== undefined)
      })
      const prev = useRef(null)
      useEffect(() => { prev.current = null }, [props.sessionId])
      useEffect(() => {
        const effective = state === 'error' ? 'error' : (waiting ? 'waiting' : state)
        emit({ type: 'state', state: effective })
        const was = prev.current
        prev.current = state
        if (was === 'running' && state === 'idle') emit({ type: 'done' })
      }, [state, waiting])
      useEffect(() => () => emit({ type: 'state', state: 'idle' }), [])
      return null
    }

    // 桌宠落座：挂在窗口浮动层槽位，真正的 DOM 直接放在 body 上（不受布局容器影响）
    function PetAnchor () {
      useEffect(() => createPet(), [])
      return null
    }

    // ------------------------------------------------------------------ Cordis 入口
    module.exports.inject = ['slots']
    module.exports.apply = function apply (ctx) {
      ctx.effect(() => {
        const tag = document.createElement('style')
        tag.dataset.plugin = PLUGIN_ID
        tag.textContent = CSS
        document.head.appendChild(tag)
        return () => tag.remove()
      }, 'celebrate-buddy: stylesheet')
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'celebrate-buddy-pet',
        order: 95,
      }, PetAnchor))
      ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'celebrate-buddy-state',
        order: 95,
      }, SessionBridge))
    }
    return module.exports
  },
})
