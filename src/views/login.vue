<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserInfo } from '@/stores/userInfo'
import {  Local } from '@/utils/storage'

const router = useRouter()
const userInfoStore = useUserInfo()

/* ── Form ─────────────────────────────────────────────────── */

const isLoading = ref(false)
const isVisible = ref(false)
const formError = ref('')
const captchaToken = ref('')
const isCaptchaVerified = ref(false)
const pendingCaptchaAction = ref<'login' | 'sendSms' | null>(null)

// ── Login type tabs ────────────────────────────────────────────────────────────
const loginType = ref<'PASSWORD' | 'PHONE'>('PASSWORD')

const loginForm = reactive({
  principal: '',
  credential: '',
  remember: false,
})

// Phone login fields (independent of loginForm)
const phoneForm = reactive({
  principal: '',
  smsCode: '',
})
const smsCountdown = ref(0)
const smsCooldown = ref(60)
let smsTimer: ReturnType<typeof setInterval> | null = null

/* ── SMS cooldown config ───────────────────────────────────── */
const getCaptchaCooldown = async (): Promise<number> => {
  try {
    const res = await fetch('/yi/system/config/5')
    const json = await res.json()
    const val = json?.data?.configValue
    return val ? parseInt(String(val), 10) : 60
  } catch {
    return 60
  }
}

/* ── Validation ───────────────────────────────────────────── */
const validatePasswordMode = (): string => {
  if (!loginForm.principal.trim()) {
    return '请输入账户名称'
  }
  if (!loginForm.credential) {
    return '请输入登录密码'
  }
  if (loginForm.credential.length < 6) {
    return '密码长度不能少于 6 位'
  }
  return ''
}

const validatePhoneMode = (): string => {
  if (!phoneForm.principal.trim()) {
    return '请输入手机号'
  }
  if (!/^1[3-9]\d{9}$/.test(phoneForm.principal.trim())) {
    return '请输入正确的手机号'
  }
  if (!phoneForm.smsCode.trim()) {
    return '请输入短信验证码'
  }
  if (phoneForm.smsCode.length !== 6) {
    return '短信验证码为 6 位'
  }
  return ''
}

/* ── Send SMS code ─────────────────────────────────────────── */
const triggerSendSms = () => {
  if (!phoneForm.principal.trim()) {
    formError.value = '请先输入手机号'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(phoneForm.principal.trim())) {
    formError.value = '请输入正确的手机号'
    return
  }
  formError.value = ''
  doSendSms()
}

const doSendSms = async () => {
  try {
    const cooldown = await getCaptchaCooldown()
    smsCooldown.value = cooldown
    await fetch('/yi/system/auth/captcha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ captchaType: 'PHONE', target: phoneForm.principal.trim() }),
    })
    ElMessage.success('验证码已发送')
    smsCountdown.value = cooldown
    smsTimer = setInterval(() => {
      smsCountdown.value--
      if (smsCountdown.value <= 0) {
        smsCountdown.value = 0
        if (smsTimer) clearInterval(smsTimer)
      }
    }, 1000)
  } catch {
    ElMessage.error('发送失败，请稍后重试')
  }
}

// ── Captcha ─────────────────────────────────────────────────────────────────────
const captchaTrigger = (action: 'login' | 'sendSms') => {
  pendingCaptchaAction.value = action
  nextTick(() => {
    initCaptcha()
  })
}

const initCaptcha = () => {
  const captchaConfig = {
    requestCaptchaDataUrl: '/yi/image-captch/genCaptcha',
    validCaptchaUrl: '/yi/image-captch/check',
    bindEl: '#captcha-div',
    validSuccess: (res: any, _c: any, t: any) => {
      t.destroyWindow()
      captchaToken.value = res.data.id
      isCaptchaVerified.value = true
      ElMessage.success('验证成功')
      const action = pendingCaptchaAction.value
      pendingCaptchaAction.value = null
      if (action === 'sendSms') {
        doSendSms()
      }
    },
  }
  ;(window as any).initTAC!('static/tac', captchaConfig).then((tac: any) => {
    tac.init()
  })
}

// ── Password toggle ────────────────────────────────────────────────────────────
const showPassword = ref(false)
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

// ── Login ─────────────────────────────────────────────────────────────────────
const performLogin = async () => {
  isLoading.value = true
  try {
    const isPassword = loginType.value === 'PASSWORD'
    const params: Record<string, string> = {
      principal: isPassword ? loginForm.principal.trim() : phoneForm.principal.trim(),
      credential: isPassword ? loginForm.credential : phoneForm.smsCode.trim(),
      loginType: loginType.value,
    }
    if (isPassword && captchaToken.value) {
      params.captchaToken = captchaToken.value
    }
    await userInfoStore.login(params as any)
    await userInfoStore.getUserInfo()
    if (userInfoStore.menus.length > 0) {
      const { registerDynamicRoutes } = await import('@/router')
      registerDynamicRoutes(userInfoStore.menus)
      const { useRoutes } = await import('@/stores/routes')
      const pinia = (await import('@/stores/index')).default
      const routesStore = useRoutes(pinia)

      // 递归查找第一个叶子路由（有 component 的实际页面路由）
      const findFirstLeaf = (routes: any[]): string | undefined => {
        for (const r of routes) {
          if (r.children?.length) {
            const leaf = findFirstLeaf(r.children)
            if (leaf) return leaf
          }
          if (r.component && r.path) return r.path
        }
      }

      const targetPath = findFirstLeaf(routesStore.menuRoutes) ?? '/home'
      router.replace(targetPath)
    } else {
      router.replace('/home')
    }
    ElMessage.success('登录成功，欢迎回来!')
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message
    if (msg && !msg.includes(' ')) {
      formError.value = msg
    }
  } finally {
    isLoading.value = false
  }
}

/* ── Login ─────────────────────────────────────────────────────────────────── */
const handleLogin = async () => {
  formError.value = ''
  if (loginType.value === 'PASSWORD') {
    const msg = validatePasswordMode()
    if (msg) { formError.value = msg; return }
    if (!isCaptchaVerified.value) {
      formError.value = '请先完成滑动验证'
      if(!pendingCaptchaAction.value) {
        captchaTrigger('login')
      }
      
      return
    }
    performLogin()
  } else {
    const msg = validatePhoneMode()
    if (msg) { formError.value = msg; return }
    performLogin()
  }
}

/* ── Password toggle ──────────────────────────────────────── */

// ── Rich Canvas Particle System ──────────────────────────────────────────────
const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let raf = 0
let tick = 0

interface Particle {
  x: number; y: number
  vx: number; vy: number
  r: number          // radius
  opacity: number
  opacitySpeed: number
  hue: number        // 180=cyan, 200=blue, 160=teal
  type: 'dot' | 'ring' | 'dash'
  ringPhase: number  // for ring type
  ringSpeed: number
  dashLen: number
}

let particles: Particle[] = []
let mouse = { x: -9999, y: -9999 }

// Particle palettes
const hues = [210, 215, 220, 205, 225]

const makeParticle = (): Particle => {
  const types: Particle['type'][] = ['dot', 'dot', 'dot', 'ring', 'dash']
  const type = types[Math.floor(Math.random() * types.length)]
  const hue = hues[Math.floor(Math.random() * hues.length)]
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    r: type === 'ring' ? Math.random() * 4 + 2 : Math.random() * 2.5 + 0.6,
    opacity: Math.random() * 0.5 + 0.1,
    opacitySpeed: (Math.random() * 0.006 + 0.001) * (Math.random() < 0.5 ? 1 : -1),
    hue,
    type,
    ringPhase: Math.random() * Math.PI * 2,
    ringSpeed: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
    dashLen: Math.random() * 24 + 8
  }
}

const initCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  ctx = canvas.getContext('2d')
  resizeCanvas()
  particles = Array.from({ length: 130 }, makeParticle)
  // Stagger initial positions so not all start at top-left
  particles.forEach(p => {
    p.x = Math.random() * canvas.width
    p.y = Math.random() * canvas.height
  })
}

const resizeCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

const drawDot = (p: Particle) => {
  if (!ctx) return
  ctx.save()
  ctx.globalAlpha = p.opacity
  ctx.shadowBlur = 12
  ctx.shadowColor = `hsl(${p.hue}, 90%, 68%)`
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
  ctx.fillStyle = `hsl(${p.hue}, 85%, 72%)`
  ctx.fill()

  // bright core
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2)
  ctx.fillStyle = `hsla(${p.hue}, 60%, 96%, ${p.opacity * 0.9})`
  ctx.fill()
  ctx.restore()
}

const drawRing = (p: Particle) => {
  if (!ctx) return
  ctx.save()
  ctx.globalAlpha = p.opacity * 0.7
  ctx.shadowBlur = 10
  ctx.shadowColor = `hsl(${p.hue}, 90%, 68%)`
  ctx.beginPath()
  ctx.arc(p.x, p.y, p.r + Math.sin(p.ringPhase) * 1.2, 0, Math.PI * 2)
  ctx.strokeStyle = `hsl(${p.hue}, 80%, 68%)`
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
}

const drawDash = (p: Particle) => {
  if (!ctx) return
  const angle = Math.atan2(p.vy, p.vx)
  const len = p.dashLen
  const alpha = p.opacity * 0.55
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.shadowBlur = 6
  ctx.shadowColor = `hsl(${p.hue}, 90%, 68%)`
  ctx.beginPath()
  ctx.moveTo(p.x, p.y)
  ctx.lineTo(p.x - Math.cos(angle) * len, p.y - Math.sin(angle) * len)
  ctx.strokeStyle = `hsl(${p.hue}, 80%, 70%)`
  ctx.lineWidth = p.r * 0.8
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.restore()
}

// Constellation: connect particles within threshold
const drawConstellation = () => {
  if (!ctx || !particles.length) return
  const threshold = 140
  ctx.save()
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x
      const dy = particles[i].y - particles[j].y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < threshold) {
        const alpha = (1 - dist / threshold) * 0.1
        ctx.globalAlpha = alpha
        ctx.beginPath()
        ctx.moveTo(particles[i].x, particles[i].y)
        ctx.lineTo(particles[j].x, particles[j].y)
        ctx.strokeStyle = `hsl(212, 80%, 72%)`
        ctx.lineWidth = 0.6
        ctx.stroke()
      }
    }
  }
  ctx.restore()
}

// Mouse aura — particles within 120px of cursor get a glow line
const drawMouseAura = () => {
  if (!ctx || mouse.x < 0) return
  const range = 120
  particles.forEach(p => {
    const dx = p.x - mouse.x
    const dy = p.y - mouse.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < range) {
      const alpha = (1 - dist / range) * 0.22
      ctx!.save()
      ctx!.globalAlpha = alpha
      ctx!.beginPath()
      ctx!.moveTo(mouse.x, mouse.y)
      ctx!.lineTo(p.x, p.y)
      ctx!.strokeStyle = `hsl(212, 100%, 75%)`
      ctx!.lineWidth = 0.8
      ctx!.stroke()
      ctx!.restore()
    }
  })
}

// Shooting stars (very occasional)
interface Shot {
  x: number; y: number
  vx: number; vy: number
  life: number; maxLife: number
  hue: number
}

let shots: Shot[] = []
const maybeShoot = () => {
  if (Math.random() < 0.008 && shots.length < 2) {
    const speed = Math.random() * 3 + 2
    const angle = Math.random() * Math.PI * 0.5 - Math.PI * 0.1
    shots.push({
      x: Math.random() * window.innerWidth,
      y: -10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      maxLife: 1,
      hue: 212 + Math.random() * 20 - 10
    })
  }
}

const updateShots = () => {
  shots = shots.filter(s => {
    s.x += s.vx
    s.y += s.vy
    s.life -= 0.018
    return s.life > 0
  })
}

const drawShots = () => {
  if (!ctx) return
  shots.forEach(s => {
    const alpha = s.life / s.maxLife
    ctx!.save()
    ctx!.globalAlpha = alpha * 0.85
    ctx!.shadowBlur = 14
    ctx!.shadowColor = `hsl(${s.hue}, 100%, 75%)`
    ctx!.beginPath()
    ctx!.arc(s.x, s.y, 1.5, 0, Math.PI * 2)
    ctx!.fillStyle = `hsl(${s.hue}, 100%, 90%)`
    ctx!.fill()
    // trail
    const trailLen = 40 * alpha
    ctx!.beginPath()
    ctx!.moveTo(s.x, s.y)
    ctx!.lineTo(s.x - s.vx * trailLen * 0.3, s.y - s.vy * trailLen * 0.3)
    ctx!.strokeStyle = `hsla(${s.hue}, 100%, 80%, ${alpha * 0.5})`
    ctx!.lineWidth = 1
    ctx!.stroke()
    ctx!.restore()
  })
}

const update = () => {
  const W = window.innerWidth
  const H = window.innerHeight
  tick++

  particles.forEach(p => {
    p.x += p.vx
    p.y += p.vy
    p.opacity += p.opacitySpeed
    if (p.opacity > 0.65) { p.opacity = 0.65; p.opacitySpeed *= -1 }
    if (p.opacity < 0.04) { p.opacity = 0.04; p.opacitySpeed *= -1 }
    if (p.type === 'ring') p.ringPhase += p.ringSpeed
    // wrap
    if (p.x < -20) p.x = W + 20
    if (p.x > W + 20) p.x = -20
    if (p.y < -20) p.y = H + 20
    if (p.y > H + 20) p.y = -20
  })

  maybeShoot()
  updateShots()
}

const draw = () => {
  if (!ctx) return
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

  // Fade trail effect (ghostly persistence)
  ctx.fillStyle = 'rgba(13, 27, 62, 0.18)'
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)

  drawConstellation()

  particles.forEach(p => {
    if (p.type === 'dot') drawDot(p)
    else if (p.type === 'ring') drawRing(p)
    else drawDash(p)
  })

  drawMouseAura()
  drawShots()
}

const loop = () => {
  update()
  draw()
  raf = requestAnimationFrame(loop)
}

onMounted(async () => {
  nextTick(async () => {
    // 恢复记住的账户名
    const remembered = Local.get('rememberedUsername')
    if (remembered) {
      loginForm.principal = remembered
      loginForm.remember = true
    }
    // 预获取验证码倒计时配置
    smsCooldown.value = await getCaptchaCooldown()
    initCanvas()
    loop()
    setTimeout(() => { isVisible.value = true }, 80)
  })
  window.addEventListener('resize', resizeCanvas)
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY })
  window.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999 })
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<template>
  <div class="login-page">
    <!-- Scene layers -->
    <div class="scene-bg" aria-hidden="true" />
    <canvas ref="canvasRef" class="scene-canvas" aria-hidden="true" />

    <!-- Glowing orbs -->
    <div class="orb orb-a" aria-hidden="true" />
    <div class="orb orb-b" aria-hidden="true" />
    <div class="orb orb-c" aria-hidden="true" />

    <!-- Hex grid overlay -->
    <div class="hex-layer" aria-hidden="true" />

    <!-- Scanning line -->
    <div class="scan-line" aria-hidden="true" />

    <!-- Main card -->
    <div class="login-card" :class="{ visible: isVisible }">
      <!-- Left brand panel -->
      <div class="panel-brand">
        <div class="brand-corner tl" aria-hidden="true" />
        <div class="brand-corner br" aria-hidden="true" />

        <div class="brand-inner">
          <!-- <i class="iconfont">&#xe606;</i> -->
          <img src="@/assets/logo.png" alt="logo" width="120">
          <div class="brand-divider" aria-hidden="true">
            <span class="divider-line" />
            <span class="divider-dot" />
            <span class="divider-line" />
          </div>

          <div class="brand-identity">
            <div class="brand-system-name">CTSS</div>
            <div class="brand-fullname">
              <span class="brand-fullname-cn">个性化诊疗辅助系统</span>
              <span class="brand-fullname-en">Customized Treatment Support System</span>
            </div>
            <div class="brand-tagline-cn">数据工程赋能临床诊疗 &middot; 医工交叉实现多维导引</div>
            <div class="brand-tagline-en">Data engineering empowers clinical diagnosis &amp; treatment<br>Medical-engineering fusion achieves multi-dimensional guidance</div>
          </div>

          <div class="brand-barcode" aria-hidden="true">
            <span v-for="i in 32" :key="i" class="bar-seg"
              :style="{ height: (i % 3 === 0 ? 22 : 14) + 'px', opacity: i % 4 === 0 ? 0.5 : 0.25 }" />
          </div>
        </div>
      </div>

      <!-- Right form panel -->
      <div class="panel-form">
        <div class="form-wrapper">
          <div class="form-head">
            <div class="form-head-tag">
              <span class="dot-live" />
              <span>SYSTEM ACCESS</span>
            </div>
            <h2 class="form-title">欢迎回来</h2>
            <p class="form-sub">请登录账户以继续使用系统</p>
          </div>

          <!-- Login type tabs -->
          <div class="login-tabs">
            <button type="button" class="login-tab" :class="{ active: loginType === 'PASSWORD' }"
              @click="loginType = 'PASSWORD'; formError = ''">
              密码登录
            </button>
            <button type="button" class="login-tab" :class="{ active: loginType === 'PHONE' }"
              @click="loginType = 'PHONE'; formError = ''">
              手机验证码登录
            </button>
          </div>

          <form class="login-form" @submit.prevent="handleLogin" novalidate>
            <!-- 表单错误提示 -->
            <transition name="err-fade">
              <div v-if="formError" class="form-error-msg">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {{ formError }}
              </div>
            </transition>

            <!-- Principal field — password mode (username/email) or phone mode -->
            <div class="field">
              <label class="field-lbl" for="login-user">
                {{ loginType === 'PASSWORD' ? '账户名称' : '手机号' }}
              </label>
              <div class="field-row">
                <span class="field-ico">
                  <svg v-if="loginType === 'PASSWORD'" width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.6">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.6">
                    <path
                      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.73a16 16 0 0 0 6.29 6.29l.73-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <input id="login-user" v-if="loginType === 'PASSWORD'" v-model="loginForm.principal" class="field-input"
                  type="text" placeholder="用户名 / 邮箱" autocomplete="username" @input="formError = ''" />
                <input id="login-phone" v-else v-model="phoneForm.principal" class="field-input" type="tel"
                  placeholder="请输入手机号" maxlength="11" @input="formError = ''" />
              </div>
            </div>

            <!-- Credential field — password or SMS code -->
            <div class="field">
              <label class="field-lbl" for="login-pass">
                {{ loginType === 'PASSWORD' ? '登录密码' : '短信验证码' }}
              </label>
              <div class="field-row">
                <span class="field-ico">
                  <svg v-if="loginType === 'PASSWORD'" width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="1.6">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.6">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.73a16 16 0 0 0 6.29 6.29l.73-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
                <input v-if="loginType === 'PASSWORD'" id="login-pass" v-model="loginForm.credential" class="field-input"
                  :type="showPassword ? 'text' : 'password'" placeholder="请输入登录密码"
                  autocomplete="current-password" @input="formError = ''" />
                <input v-else id="login-sms" v-model="phoneForm.smsCode" class="field-input" type="text"
                  placeholder="请输入短信验证码" maxlength="6" autocomplete="one-time-code" @input="formError = ''" />
                <!-- Password toggle (password mode only) -->
                <button v-if="loginType === 'PASSWORD'" type="button" class="pwd-toggle"
                  :title="showPassword ? '隐藏密码' : '显示密码'" @click="togglePassword">
                  <svg v-if="!showPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.6">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.6">
                    <path
                      d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                </button>
                <!-- Send SMS code button (phone mode only) -->
                <button v-else type="button" class="send-code-btn" :disabled="smsCountdown > 0" @click="triggerSendSms">
                  {{ smsCountdown > 0 ? `${smsCountdown}s` : '发送验证码' }}
                </button>
              </div>
            </div>

            <!-- <div v-if="loginType === 'PASSWORD'" class="form-ops">
              <label class="check-wrap">
                <input v-model="loginForm.remember" type="checkbox" class="check-input" />
                <span class="check-box">
                  <svg v-if="loginForm.remember" width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l3 3 5-6" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round"
                      stroke-linejoin="round" />
                  </svg>
                </span>
                <span class="check-label">记住账户</span>
              </label>
              <a href="#" class="link-forgot" @click.prevent>忘记密码？</a>
            </div> -->

            <div v-if="loginType === 'PASSWORD'" class="captcha-wrap">
              <button type="button" class="captcha-trigger" :class="{ verified: isCaptchaVerified }"
                @click="!isCaptchaVerified && captchaTrigger('login')">
                <!-- <span class="ct-icon">
                  <svg v-if="!isCaptchaVerified" width="15" height="15" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span> -->
                <span class="ct-text">{{ isCaptchaVerified ? '已通过安全验证' : '点击进行滑动验证' }}</span>
                <!-- <span v-if="!isCaptchaVerified" class="ct-badge">必填</span> -->
              </button>
              <div id="captcha-div" class="captcha-active" />
            </div>

            <button type="submit" class="btn-login" :class="{ loading: isLoading }" :disabled="isLoading">
              <span class="btn-text">登 录 系 统</span>
              <span class="btn-arrow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
              <span class="btn-glow" aria-hidden="true" />
              <span v-if="isLoading" class="btn-ring" aria-hidden="true" />
            </button>
          </form>

          <div class="form-footer">
            <span>还没有账户？</span>
            <a href="#" class="link-new" @click.prevent>联系管理员开通</a>
          </div>
        </div>

        <p class="ver-tag">MED-TECH v2.0 · BUILD-2026</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;600&display=swap');

.login-page {
  /* === Token — 蓝色色调（深蓝背景 + 蓝色双主色） === */
  --c-bg: #0d1b3e;
  --c-surface: #162348;
  --c-panel: rgba(20, 32, 70, 0.92);
  --c-form-bg: #122046;
  --c-blue: #60a5fa;
  --c-blue-dim: rgba(96, 165, 250, 0.6);
  --c-blue-glow: rgba(96, 165, 250, 0.2);
  --c-blue-dark: #2563eb;
  --c-text: #e8f0fa;
  --c-text-dim: #8aa8cc;
  --c-text-mute: #5a78a8;
  --c-border: rgba(96, 165, 250, 0.22);
  --c-border-hi: rgba(96, 165, 250, 0.5);
  --font-d: 'Rajdhani', 'Noto Sans SC', sans-serif;
  --font-b: 'Noto Sans SC', system-ui, sans-serif;

  min-height: 100vh;
  width: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  font-family: var(--font-b);
  background: var(--c-bg);
  color: var(--c-text);
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

/* === Scene background === */
.scene-bg {
  position: fixed;
  inset: 0;
  background-color: #0d1b3e;
  background-image: url('@/assets/image/login_bg.jpg');
  background-size: cover;
  background-position: center;
  pointer-events: none;
}

.scene-canvas {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

/* Orbs */
.orb {
  position: fixed;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
  animation: orbFloat 16s ease-in-out infinite;
}

.orb-a {
  width: 560px;
  height: 560px;
  top: -200px;
  right: -140px;
  background: radial-gradient(circle, rgba(96, 165, 250, 0.22) 0%, transparent 68%);
  animation-delay: 0s;
}

.orb-b {
  width: 440px;
  height: 440px;
  bottom: -140px;
  left: -100px;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.22) 0%, transparent 68%);
  animation-delay: -6s;
}

.orb-c {
  width: 320px;
  height: 320px;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 72%);
  animation-delay: -12s;
}

@keyframes orbFloat {

  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }

  33% {
    transform: translate(28px, -18px) scale(1.04);
  }

  66% {
    transform: translate(-22px, 24px) scale(0.96);
  }
}

.orb-c {
  animation: none;
}

/* Hex grid */
.hex-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  opacity: 0.065;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zm0-48L4 20v24l24 14 24-14V20L28 18z' fill='none' stroke='%2360a5fa' stroke-width='.6'/%3E%3C/svg%3E");
  background-size: 56px 60px;
  mask-image: radial-gradient(ellipse 90% 80% at 50% 50%, black 20%, transparent 80%);
}

/* Scanning line */
.scan-line {
  position: fixed;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--c-blue), transparent);
  opacity: 0.45;
  animation: scanDown 7s linear infinite;
  pointer-events: none;
  z-index: 5;
}

@keyframes scanDown {
  0% {
    top: -1px;
    opacity: 0.4;
  }

  8% {
    opacity: 0.12;
  }

  100% {
    top: 100vh;
    opacity: 0;
  }
}

/* === Card === */
.login-card {
  position: relative;
  z-index: 10;
  display: flex;
  width: min(1120px, calc(100vw - 48px));
  min-height: 640px;
  border-radius: 20px;
  overflow: hidden;
  background: var(--c-panel);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--c-border);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.06),
    0 0 60px rgba(96, 165, 250, 0.1),
    0 28px 56px rgba(10, 25, 45, 0.35);
  opacity: 0;
  transform: translateY(20px) scale(0.99);
  transition:
    opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.login-card.visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* === Brand panel === */
.panel-brand {
  position: relative;
  width: 36%;
  min-width: 300px;
  padding: 52px 40px;
  background: linear-gradient(165deg, rgba(48, 98, 148, 0.95) 0%, rgba(24, 52, 82, 0.98) 100%);
  border-right: 1px solid var(--c-border);
  overflow: hidden;
}

.brand-corner {
  position: absolute;
  width: 18px;
  height: 18px;
  pointer-events: none;
}

.brand-corner.tl {
  top: 14px;
  left: 14px;
  border-top: 1px solid var(--c-blue-dim);
  border-left: 1px solid var(--c-blue-dim);
}

.brand-corner.br {
  bottom: 14px;
  right: 14px;
  border-bottom: 1px solid var(--c-blue-dim);
  border-right: 1px solid var(--c-blue-dim);
}

.brand-inner {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.logo-icon {
  margin-bottom: 22px;
  filter: drop-shadow(0 0 18px rgba(96, 165, 250, 0.5));
  animation: logoPulse 3s ease-in-out infinite;
}

@keyframes logoPulse {

  0%,
  100% {
    filter: drop-shadow(0 0 14px rgba(96, 165, 250, 0.45));
  }

  50% {
    filter: drop-shadow(0 0 28px rgba(96, 165, 250, 0.7));
  }
}

.brand-title {
  font-family: var(--font-d);
  font-size: clamp(32px, 4.2vw, 42px);
  font-weight: 700;
  letter-spacing: 0.18em;
  margin: 0 0 6px;
  color: #e8f4f8;
  text-shadow: 0 0 24px rgba(96, 165, 250, 0.25);
}

.brand-sub {
  margin: 18px 0;
  font-family: var(--font-d);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.38em;
  color: var(--c-blue);
  opacity: 0.8;
}

.brand-desc {
  margin: 0 0 36px;
  font-size: 13px;
  line-height: 1.8;
  letter-spacing: 0.06em;
  color: rgba(220, 232, 244, 0.78);
}

.brand-stats {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 0 28px;
  border-top: 1px solid rgba(96, 165, 250, 0.08);
  border-bottom: 1px solid rgba(96, 165, 250, 0.08);
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-num {
  font-family: var(--font-d);
  font-size: 22px;
  font-weight: 700;
  color: var(--c-blue);
  letter-spacing: 0.06em;
  text-shadow: 0 0 16px rgba(96, 165, 250, 0.4);
}

.stat-lbl {
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--c-text-dim);
}

.stat-sep {
  width: 1px;
  height: 32px;
  background: linear-gradient(to bottom, transparent, var(--c-border), transparent);
}

/* Brand identity block */
.brand-identity {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
}

/* Logo ↔ identity divider */
.brand-divider {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 80%;
  margin-top: 16px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(to right, transparent, rgba(96, 165, 250, 0.3), transparent);
}

.divider-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(96, 165, 250, 0.45);
  box-shadow: 0 0 6px rgba(96, 165, 250, 0.4);
}

.brand-system-name {
  font-family: var(--font-d);
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0.3em;
  color: rgba(130, 175, 220, 0.65);
  text-shadow: 0 0 10px rgba(80, 140, 210, 0.2);
}

.brand-fullname {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.brand-fullname-cn {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: rgba(215, 232, 248, 0.9);
}

.brand-fullname-en {
  font-family: var(--font-d);
  font-size: 9px;
  letter-spacing: 0.16em;
  color: rgba(96, 165, 250, 0.55);
  text-transform: uppercase;
}

.brand-tagline-cn {
  font-size: 11px;
  letter-spacing: 0.06em;
  color: rgba(180, 210, 238, 0.6);
  text-align: center;
}

.brand-tagline-en {
  font-family: var(--font-d);
  font-size: 9px;
  letter-spacing: 0.06em;
  color: rgba(96, 165, 250, 0.45);
  text-align: center;
  line-height: 1.8;
}

/* Barcode decoration */
.brand-barcode {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  margin-top: 40px;
  opacity: 0.35;
}

.bar-seg {
  display: block;
  width: 3px;
  background: var(--c-blue);
  border-radius: 1px;
}

/* === Form panel === */
.panel-form {
  flex: 1;
  position: relative;
  padding: 56px 56px 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: linear-gradient(175deg, var(--c-form-bg) 0%, #1a2d5a 48%, #0d1b3e 100%);
}

.form-wrapper {
  max-width: 440px;
  width: 100%;
  margin: 0 auto;
}

.form-head-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-d);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.22em;
  color: var(--c-blue-dim);
  margin-bottom: 14px;
}

.dot-live {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--c-blue);
  box-shadow: 0 0 8px var(--c-blue);
  animation: dotBlink 1.8s ease-in-out infinite;
}

@keyframes dotBlink {

  0%,
  100% {
    opacity: 1;
    box-shadow: 0 0 8px var(--c-blue);
  }

  50% {
    opacity: 0.4;
    box-shadow: 0 0 3px var(--c-blue);
  }
}

.form-title {
  margin: 0 0 8px;
  font-family: var(--font-d);
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #f4f9fc;
}

.form-sub {
  margin: 0 0 20px;
  font-size: 14px;
  color: var(--c-text-dim);
  letter-spacing: 0.03em;
}

.login-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--c-border);
  border-radius: 10px;
  margin-bottom: 8px;
}

.login-tab {
  flex: 1;
  height: 36px;
  border: none;
  border-radius: 7px;
  background: transparent;
  font-family: var(--font-d);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--c-text-dim);
  cursor: pointer;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;
}

.login-tab.active {
  background: var(--c-blue);
  color: #fff;
  box-shadow: 0 0 12px rgba(96, 165, 250, 0.35);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field-lbl {
  font-family: var(--font-d);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--c-text-dim);
  text-transform: uppercase;
}

.field-row {
  display: flex;
  align-items: center;
  border-radius: 10px;
  border: 1px solid var(--c-border);
  background: rgba(255, 255, 255, 0.07);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
  overflow: hidden;
}

.field-row:focus-within {
  border-color: var(--c-border-hi);
  box-shadow: 0 0 0 2px var(--c-blue-glow), inset 0 0 14px rgba(96, 165, 250, 0.05);
}

.field-ico {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  color: var(--c-text-mute);
  flex-shrink: 0;
  transition: color 0.25s;
}

.field-row:focus-within .field-ico {
  color: var(--c-blue);
}

.field-input {
  flex: 1;
  height: 50px;
  padding: 0 12px 0 0;
  border: none;
  background: transparent;
  font-family: var(--font-b);
  font-size: 15px;
  font-weight: 500;
  color: #eef4f9;
  outline: none;
  caret-color: var(--c-blue);
}

.field-input::placeholder {
  color: var(--c-text-mute);
  font-weight: 400;
}

/* Chrome autofill white background override */
.field-input:-webkit-autofill,
.field-input:-webkit-autofill:hover,
.field-input:-webkit-autofill:focus,
.field-input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 1000px rgba(39, 56, 96, 1) inset !important;
  -webkit-text-fill-color: #eef4f9 !important;
  background-color: rgba(39, 56, 96, 1) !important;
  transition: background-color 5000s ease-in-out 0s;
}

/* Cursor blink */
.field-cursor {
  width: 1px;
  height: 18px;
  background: var(--c-blue);
  margin-right: 14px;
  opacity: 0;
  animation: none;
  flex-shrink: 0;
}

.field-row:focus-within .field-cursor {
  animation: cursorBlink 1.1s step-end infinite;
}

@keyframes cursorBlink {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0;
  }
}

/* Form ops row */
.form-ops {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.check-wrap {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  user-select: none;
}

.check-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.check-box {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1px solid var(--c-text-mute);
  background: rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
}

.check-input:checked+.check-box {
  border-color: var(--c-blue);
  background: rgba(96, 165, 250, 0.12);
  box-shadow: 0 0 10px rgba(96, 165, 250, 0.28);
}

.check-input:focus-visible+.check-box {
  outline: 2px solid var(--c-blue-glow);
  outline-offset: 2px;
}

.check-label {
  font-size: 12px;
  color: var(--c-text-dim);
}

.link-forgot {
  font-size: 12px;
  color: var(--c-text-mute);
  text-decoration: none;
  transition: color 0.2s;
}

.link-forgot:hover {
  color: var(--c-blue);
}

.captcha-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px dashed var(--c-border);
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
  font-family: var(--font-d);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--c-text-dim);
  transition: border-color 0.25s, background 0.25s, color 0.25s, box-shadow 0.25s;
  user-select: none;
}

.captcha-trigger:hover {
  border-color: rgba(96, 165, 250, 0.5);
  background: rgba(96, 165, 250, 0.06);
  color: var(--c-blue);
}

.captcha-trigger.verified {
  border-style: solid;
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.07);
  color: #4ade80;
  cursor: default;
}

.captcha-trigger.verified:hover {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.07);
  color: #4ade80;
}

.captcha-wrap {
  position: relative;
}

.ct-icon {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.ct-text {
  flex: 1;
}

.ct-badge {
  padding: 1px 7px;
  border-radius: 4px;
  border: 1px solid currentColor;
  font-size: 10px;
  letter-spacing: 0.08em;
  opacity: 0.7;
}

.captcha-active {
  position: absolute;
  top: -318px;
  left: 0;
  z-index: 100;
  min-height: 50px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

/* Form error */
.form-error-msg {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 14px;
  background: rgba(220, 38, 38, 0.1);
  border: 1px solid rgba(220, 38, 38, 0.25);
  border-radius: 8px;
  font-size: 13px;
  color: #fca5a5;
}

.err-fade-enter-active,
.err-fade-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.err-fade-enter-from,
.err-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Password toggle */
.pwd-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 8px;
  border: none;
  background: none;
  color: var(--c-text-mute);
  cursor: pointer;
  border-radius: 6px;
  transition: color 0.2s;
  flex-shrink: 0;
}

.pwd-toggle:hover {
  color: var(--c-text-dim);
}

.send-code-btn {
  height: 32px;
  padding: 0 12px;
  margin-right: 4px;
  border: 1px solid var(--c-blue);
  border-radius: 6px;
  background: rgba(96, 165, 250, 0.1);
  font-family: var(--font-d);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--c-blue);
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s, box-shadow 0.2s;
  white-space: nowrap;
}

.send-code-btn:hover:not(:disabled) {
  background: rgba(96, 165, 250, 0.2);
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.3);
}

.send-code-btn:disabled {
  border-color: var(--c-text-mute);
  color: var(--c-text-mute);
  background: rgba(255, 255, 255, 0.04);
  cursor: not-allowed;
}

/* === Primary button === */
.btn-login {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  overflow: hidden;
  margin-top: 6px;
  height: 52px;
  width: 100%;
  border: 1px solid rgba(96, 165, 250, 0.3) !important;
  border-radius: 8px;
  cursor: pointer;
  font-family: var(--font-d);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.28em;
  color: var(--c-blue) !important;
  background: rgba(96, 165, 250, 0.06) !important;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition:
    background 0.25s ease,
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.18s ease,
    color 0.25s ease;
}

.btn-login::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(96, 165, 250, 0.12) 0%, rgba(37, 99, 235, 0.08) 100%);
  opacity: 0;
  transition: opacity 0.25s;
}

.btn-login:hover:not(:disabled)::before {
  opacity: 1;
}

.btn-login:hover:not(:disabled) {
  border-color: rgba(96, 165, 250, 0.6) !important;
  box-shadow:
    0 0 20px rgba(96, 165, 250, 0.22),
    0 0 40px rgba(96, 165, 250, 0.1),
    inset 0 0 20px rgba(96, 165, 250, 0.06);
  transform: translateY(-1px);
}

.btn-login:active:not(:disabled) {
  transform: translateY(0);
}

.btn-login:disabled {
  cursor: not-allowed;
  opacity: 0.75;
}

.btn-text {
  position: relative;
  z-index: 1;
}

.btn-arrow {
  position: relative;
  z-index: 1;
  display: flex;
  transition: transform 0.25s;
}

.btn-login:hover .btn-arrow {
  transform: translateX(4px);
}

.btn-glow {
  position: absolute;
  top: 0;
  left: -100%;
  width: 60%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(96, 165, 250, 0.15), transparent);
  transform: skewX(-20deg);
  transition: none;
}

.btn-login:hover .btn-glow {
  animation: btnSweep 0.7s ease forwards;
}

@keyframes btnSweep {
  to {
    left: 150%;
  }
}

.btn-ring {
  position: absolute;
  inset: -1px;
  border-radius: 8px;
  border: 1px solid var(--c-blue);
  opacity: 0;
  animation: ringPulse 1s ease-out infinite;
}

@keyframes ringPulse {
  0% {
    opacity: 0.7;
    transform: scale(1);
  }

  100% {
    opacity: 0;
    transform: scale(1.08);
  }
}

/* Footer */
.form-footer {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(96, 165, 250, 0.06);
  text-align: center;
  font-size: 12px;
  color: var(--c-text-mute);
}

.link-new {
  margin-left: 5px;
  color: var(--c-blue);
  font-weight: 500;
  text-decoration: none;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.link-new:hover {
  opacity: 1;
}

.ver-tag {
  position: absolute;
  bottom: 16px;
  right: 22px;
  font-family: var(--font-d);
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--c-text-mute);
  opacity: 0.45;
}

/* === Responsive === */
@media (max-width: 900px) {
  .login-card {
    flex-direction: column;
    min-height: unset;
  }

  .panel-brand {
    width: 100%;
    min-width: unset;
    padding: 32px 28px 24px;
    border-right: none;
    border-bottom: 1px solid var(--c-border);
  }

  .brand-stats {
    display: none;
  }

  .brand-barcode {
    display: none;
  }

  .panel-form {
    padding: 32px 28px 44px;
  }

  .ver-tag {
    position: static;
    text-align: center;
    margin-top: 16px;
  }
}

@media (max-width: 520px) {
  .login-page {
    padding: 12px;
  }

  .login-card {
    border-radius: 12px;
  }

  .panel-brand {
    padding: 28px 24px 22px;
  }

  .panel-form {
    padding: 28px 20px 36px;
  }

  .form-title {
    font-size: 24px;
  }
}
</style>
