import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  ChatCircleText,
  CheckCircle,
  Info,
  MagnifyingGlass,
  Minus,
  PaperPlaneTilt,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkle,
  Trash,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type CartItem = { key: string; product: number; flavor: string; nicotine: string; qty: number; price: number }
type ChatMsg = { from: 'user' | 'bot'; text: string }

const META = [
  { price: 29, c1: '#f87171', c2: '#991b1b', led: '#fecaca' },
  { price: 49, c1: '#4b5563', c2: '#111827', led: '#67e8f9' },
  { price: 39, c1: '#a78bfa', c2: '#5b21b6', led: '#ddd6fe' },
  { price: 59, c1: '#7dd3fc', c2: '#0369a1', led: '#e0f2fe' },
  { price: 34, c1: '#6ee7b7', c2: '#065f46', led: '#d1fae5' },
  { price: 44, c1: '#f9a8d4', c2: '#9d174d', led: '#fce7f3' },
]
const FEATURED = [0, 1, 2]
const FLAVOR_COUNT = 6
const NIC_COUNT = 3
const CART_KEY = 'vapor-x-cart'

function DeviceArt({ idx, big }: { idx: number; big?: boolean }) {
  const m = META[idx]
  const gid = `vg-${idx}-${big ? 'big' : 'small'}`
  const h = big ? 300 : 210
  return (
    <svg viewBox="0 0 200 300" style={{ height: h }} className="w-auto drop-shadow-xl" role="img" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={m.c1} />
          <stop offset="100%" stopColor={m.c2} />
        </linearGradient>
      </defs>
      <circle cx="150" cy="70" r="26" fill="#ffffff" opacity="0.35" />
      <circle cx="168" cy="48" r="16" fill="#ffffff" opacity="0.25" />
      <circle cx="132" cy="38" r="10" fill="#ffffff" opacity="0.2" />
      <rect x="86" y="18" width="28" height="26" rx="9" fill={m.c2} />
      <rect x="70" y="42" width="60" height="238" rx="28" fill={`url(#${gid})`} />
      <rect x="70" y="42" width="60" height="238" rx="28" fill="#ffffff" opacity="0.08" />
      <rect x="80" y="58" width="10" height="206" rx="5" fill="#ffffff" opacity="0.25" />
      <rect x="78" y="118" width="44" height="4" rx="2" fill="#ffffff" opacity="0.5" />
      <circle cx="100" cy="150" r="12" fill="#ffffff" opacity="0.9" />
      <circle cx="100" cy="150" r="6" fill={m.led} />
      <rect x="78" y="196" width="44" height="30" rx="8" fill="#ffffff" opacity="0.22" />
      <rect x="86" y="206" width="28" height="4" rx="2" fill="#ffffff" opacity="0.8" />
      <rect x="86" y="214" width="20" height="4" rx="2" fill="#ffffff" opacity="0.6" />
    </svg>
  )
}

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => typeof i.product === 'number') : []
  } catch {
    return []
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [cartOpen, setCartOpen] = useState(false)
  const [featuredIdx, setFeaturedIdx] = useState(0)
  const [detail, setDetail] = useState<number | null>(null)
  const [detailFlavor, setDetailFlavor] = useState(0)
  const [detailNic, setDetailNic] = useState(1)
  const [detailQty, setDetailQty] = useState(1)
  const [sel, setSel] = useState<Record<number, { nic: number; qty: number }>>({})
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [orderNo, setOrderNo] = useState<string | null>(null)
  const [toast, setToast] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('vapor-x-vape-store-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // storage unavailable
    }
  }, [cart])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(false), 2200)
    return () => window.clearTimeout(id)
  }, [toast])

  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.qty, 0), [cart])
  const subtotal = useMemo(() => cart.reduce((n, i) => n + i.qty * i.price, 0), [cart])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const all = [0, 1, 2, 3, 4, 5]
    if (!q) return all
    return all.filter((i) => {
      const hay = `${t(`products.items.${i}.name`)} ${t(`products.items.${i}.flavor`)} ${t(`products.items.${i}.desc`)}`.toLowerCase()
      return hay.includes(q)
    })
  }, [query, t])

  function nicLabel(n: number) {
    return t(`options.nicotine.${n}`)
  }
  function flavorName(i: number) {
    return t(`flavorsSection.items.${i}.name`)
  }
  function getSel(i: number) {
    return sel[i] ?? { nic: 1, qty: 1 }
  }
  function setSelFor(i: number, patch: Partial<{ nic: number; qty: number }>) {
    setSel((prev) => ({ ...prev, [i]: { ...getSel(i), ...patch } }))
  }

  function addToCart(product: number, flavor: string, nic: number, qty: number) {
    const nicotine = nicLabel(nic)
    const key = `${product}|${flavor}|${nicotine}`
    setCart((prev) => {
      const found = prev.find((i) => i.key === key)
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
      return [...prev, { key, product, flavor, nicotine, qty, price: META[product].price }]
    })
    setToast(true)
  }

  function openDetail(i: number) {
    setDetail(i)
    setDetailFlavor(i)
    setDetailNic(1)
    setDetailQty(1)
  }

  function sendChat(text: string) {
    const clean = text.trim()
    if (!clean) return
    setMsgs((prev) => [...prev, { from: 'user', text: clean }])
    setChatInput('')
    setTyping(true)
    const low = clean.toLowerCase()
    const reply = low.includes('ship') || low.includes('شحن') || low.includes('توصيل')
      ? t('chat.replyShipping')
      : low.includes('flavor') || low.includes('نكه') || low.includes('طعم')
        ? t('chat.replyFlavors')
        : low.includes('return') || low.includes('إرجاع') || low.includes('ارجاع') || low.includes('استبدال')
          ? t('chat.replyReturns')
          : t('chat.replyDefault')
    window.setTimeout(() => {
      setMsgs((prev) => [...prev, { from: 'bot', text: reply }])
      setTyping(false)
    }, 900)
  }

  function checkout() {
    setOrderNo(`VX-DEMO-${Math.floor(1000 + Math.random() * 9000)}`)
    setCart([])
    setCartOpen(false)
  }

  const featured = FEATURED[featuredIdx]
  const fSel = getSel(featured)

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-100 via-sky-50 to-white text-slate-800">
      <header className="sticky top-0 z-40 border-b border-violet-200/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 text-white">
              <Sparkle size={20} weight="fill" />
            </span>
            <span className="font-display text-xl font-black tracking-wide text-violet-900">{t('header.brand')}</span>
          </a>
          <nav className="hidden items-center gap-5 text-sm font-semibold text-slate-600 md:flex">
            <a href="#shop" className="hover:text-violet-700">{t('header.navShop')}</a>
            <a href="#featured" className="hover:text-violet-700">{t('header.navDevices')}</a>
            <a href="#flavors" className="hover:text-violet-700">{t('header.navFlavors')}</a>
            <a href="#about" className="hover:text-violet-700">{t('header.navAbout')}</a>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <label className="hidden items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1.5 sm:flex">
              <MagnifyingGlass size={16} className="text-violet-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('header.searchPlaceholder')}
                className="w-36 bg-transparent text-sm outline-none lg:w-48"
              />
            </label>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-violet-300 px-3 py-1.5 text-sm font-bold text-violet-700 hover:bg-violet-50"
            >
              {t('header.langName')}
            </button>
            <button
              onClick={() => setCartOpen(true)}
              aria-label={t('header.cart')}
              className="relative rounded-full bg-violet-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-violet-700"
            >
              <span className="flex items-center gap-1.5">
                <ShoppingCart size={17} weight="fill" />
                <span className="hidden sm:inline">{t('header.cart')}</span>
              </span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 grid h-5 w-5 place-items-center rounded-full bg-rose-500 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="px-4 pb-2 sm:hidden">
          <label className="flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1.5">
            <MagnifyingGlass size={16} className="text-violet-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('header.searchPlaceholder')}
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1 text-xs font-bold text-white">
              <ShieldCheck size={14} weight="fill" />
              {t('hero.badge')}
            </span>
            <h1 className="mt-4 font-display text-6xl font-black leading-none tracking-tight text-violet-950 sm:text-7xl">
              {t('hero.wordmark')}
            </h1>
            <p className="mt-3 text-2xl font-bold text-sky-700">{t('hero.tagline')}</p>
            <p className="mt-3 max-w-lg leading-relaxed text-slate-600">{t('hero.sub')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#shop" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-sky-500 px-6 py-3 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-violet-300 hover:opacity-90">
                {t('hero.ctaExplore')}
                <ArrowRight size={16} weight="bold" />
              </a>
              <a href="#flavors" className="rounded-full border-2 border-violet-300 bg-white px-6 py-3 text-sm font-extrabold text-violet-700 hover:bg-violet-50">
                {t('hero.ctaFlavors')}
              </a>
            </div>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/70 p-3 text-center shadow-sm">
                <p className="text-xl font-black text-violet-800">{t('hero.statDevicesValue')}</p>
                <p className="text-xs font-semibold text-slate-500">{t('hero.statDevicesLabel')}</p>
              </div>
              <div className="rounded-2xl bg-white/70 p-3 text-center shadow-sm">
                <p className="text-xl font-black text-violet-800">{t('hero.statFlavorsValue')}</p>
                <p className="text-xs font-semibold text-slate-500">{t('hero.statFlavorsLabel')}</p>
              </div>
              <div className="rounded-2xl bg-white/70 p-3 text-center shadow-sm">
                <p className="text-xl font-black text-violet-800">{t('hero.statPuffsValue')}</p>
                <p className="text-xs font-semibold text-slate-500">{t('hero.statPuffsLabel')}</p>
              </div>
            </div>
            <p className="mt-5 flex items-start gap-1.5 text-xs font-semibold text-slate-500">
              <Info size={14} className="mt-0.5 shrink-0" />
              {t('hero.fictional')}
            </p>
          </div>
          <div className="flex items-end justify-center gap-2 rounded-[2rem] bg-gradient-to-br from-violet-500/20 via-sky-400/20 to-violet-300/30 p-6 sm:gap-4">
            <DeviceArt idx={0} />
            <DeviceArt idx={1} big />
            <DeviceArt idx={2} />
          </div>
        </section>

        <section id="featured" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12">
          <p className="text-xs font-extrabold uppercase tracking-widest text-sky-600">{t('featured.eyebrow')}</p>
          <h2 className="mt-1 font-display text-3xl font-bold text-violet-950">{t('featured.title')}</h2>
          <p className="mt-1 text-slate-600">{t('featured.subtitle')}</p>
          <div className="mt-6 flex flex-col items-center gap-6 rounded-[2rem] border border-violet-100 bg-white p-6 shadow-sm md:flex-row">
            <div className="flex items-center gap-2">
              <button onClick={() => setFeaturedIdx((featuredIdx + FEATURED.length - 1) % FEATURED.length)} aria-label={t('featured.prev')} className="grid h-11 w-11 place-items-center rounded-full border border-violet-200 text-violet-700 hover:bg-violet-50">
                <CaretLeft size={20} weight="bold" />
              </button>
              <div className="grid w-48 place-items-center rounded-3xl bg-gradient-to-b from-violet-100 to-sky-100 py-4">
                <DeviceArt idx={featured} big />
              </div>
              <button onClick={() => setFeaturedIdx((featuredIdx + 1) % FEATURED.length)} aria-label={t('featured.next')} className="grid h-11 w-11 place-items-center rounded-full border border-violet-200 text-violet-700 hover:bg-violet-50">
                <CaretRight size={20} weight="bold" />
              </button>
            </div>
            <div className="flex-1 text-center md:text-start">
              <p className="text-sm font-bold text-sky-600">{t(`products.items.${featured}.flavor`)}</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-violet-950">{t(`products.items.${featured}.name`)}</h3>
              <p className="mt-2 text-slate-600">{t(`products.items.${featured}.desc`)}</p>
              <p className="mt-3 flex flex-wrap justify-center gap-2 text-xs font-bold text-slate-600 md:justify-start">
                <span className="rounded-full bg-violet-100 px-3 py-1">{t('featured.puffsLabel')}: {t(`products.items.${featured}.puffs`)}</span>
                <span className="rounded-full bg-sky-100 px-3 py-1">{t('featured.batteryLabel')}: {t(`products.items.${featured}.battery`)}</span>
                <span className="rounded-full bg-rose-100 px-3 py-1">{t('products.demoPrice')}: {t(`products.items.${featured}.price`)}</span>
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <span className="text-sm font-semibold text-slate-500">{t('featured.nicotineLabel')}:</span>
                {[0, 1, 2].map((n) => (
                  <button key={n} onClick={() => setSelFor(featured, { nic: n })} className={`rounded-full px-3 py-1 text-sm font-bold ${fSel.nic === n ? 'bg-violet-600 text-white' : 'border border-violet-200 bg-white text-violet-700'}`}>
                    {nicLabel(n)}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <span className="text-sm font-semibold text-slate-500">{t('featured.qtyLabel')}:</span>
                <span className="flex items-center gap-3 rounded-full border border-violet-200 px-2 py-1">
                  <button onClick={() => setSelFor(featured, { qty: Math.max(1, fSel.qty - 1) })} aria-label={t('featured.qtyLabel')} className="text-violet-700"><Minus size={15} weight="bold" /></button>
                  <span className="w-5 text-center font-bold">{fSel.qty}</span>
                  <button onClick={() => setSelFor(featured, { qty: Math.min(9, fSel.qty + 1) })} aria-label={t('featured.qtyLabel')} className="text-violet-700"><Plus size={15} weight="bold" /></button>
                </span>
                <button onClick={() => addToCart(featured, t(`products.items.${featured}.flavor`), fSel.nic, fSel.qty)} className="rounded-full bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700">
                  {t('featured.addToCart')}
                </button>
              </div>
              <p className="mt-4 text-sm font-bold text-slate-500">
                {featuredIdx + 1} {t('featured.of')} {FEATURED.length}
              </p>
              <div className="mt-2 flex justify-center gap-2 md:justify-start">
                {FEATURED.map((f, i) => (
                  <button key={f} onClick={() => setFeaturedIdx(i)} aria-label={t(`products.items.${f}.name`)} className={`h-2.5 rounded-full ${i === featuredIdx ? 'w-8 bg-violet-600' : 'w-2.5 bg-violet-200'}`} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="shop" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12">
          <p className="text-xs font-extrabold uppercase tracking-widest text-sky-600">{t('products.eyebrow')}</p>
          <h2 className="mt-1 font-display text-3xl font-bold text-violet-950">{t('products.title')}</h2>
          <p className="mt-1 text-slate-600">{t('products.subtitle')}</p>
          {filtered.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-sm">
              <p className="font-display text-xl font-bold text-violet-950">{t('products.searchEmptyTitle')}</p>
              <p className="mt-1 text-slate-600">{t('products.searchEmptyText')}</p>
              <button onClick={() => setQuery('')} className="mt-4 rounded-full bg-violet-600 px-5 py-2 text-sm font-bold text-white">
                {t('products.clearSearch')}
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((i) => {
                const s = getSel(i)
                return (
                  <article key={i} className="flex flex-col rounded-3xl border border-violet-100 bg-white p-5 shadow-sm transition hover:shadow-lg">
                    <button onClick={() => openDetail(i)} className="grid place-items-center rounded-2xl bg-gradient-to-b from-violet-100 to-sky-100 py-4" aria-label={t('products.details')}>
                      <DeviceArt idx={i} />
                    </button>
                    <h3 className="mt-4 font-display text-lg font-bold text-violet-950">{t(`products.items.${i}.name`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(`products.items.${i}.desc`)}</p>
                    <p className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                      <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-800">{t('products.flavorLabel')}: {t(`products.items.${i}.flavor`)}</span>
                      <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-800">{t(`products.items.${i}.puffs`)}</span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{t(`products.items.${i}.battery`)}</span>
                    </p>
                    <p className="mt-3 text-xl font-black text-violet-800">{t(`products.items.${i}.price`)} <span className="text-xs font-semibold text-slate-400">{t('products.demoPrice')}</span></p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-500">{t('products.nicotineLabel')}:</span>
                      {[0, 1, 2].map((n) => (
                        <button key={n} onClick={() => setSelFor(i, { nic: n })} className={`rounded-full px-2.5 py-1 text-xs font-bold ${s.nic === n ? 'bg-violet-600 text-white' : 'border border-violet-200 text-violet-700'}`}>
                          {nicLabel(n)}
                        </button>
                      ))}
                    </div>
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <span className="flex items-center gap-2 rounded-full border border-violet-200 px-2 py-1.5">
                        <button onClick={() => setSelFor(i, { qty: Math.max(1, s.qty - 1) })} aria-label={t('products.qtyLabel')} className="text-violet-700"><Minus size={14} weight="bold" /></button>
                        <span className="w-4 text-center text-sm font-bold">{s.qty}</span>
                        <button onClick={() => setSelFor(i, { qty: Math.min(9, s.qty + 1) })} aria-label={t('products.qtyLabel')} className="text-violet-700"><Plus size={14} weight="bold" /></button>
                      </span>
                      <button onClick={() => addToCart(i, t(`products.items.${i}.flavor`), s.nic, s.qty)} className="flex-1 rounded-full bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">
                        {t('products.addToCart')}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section id="flavors" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12">
          <p className="text-xs font-extrabold uppercase tracking-widest text-sky-600">{t('flavorsSection.eyebrow')}</p>
          <h2 className="mt-1 font-display text-3xl font-bold text-violet-950">{t('flavorsSection.title')}</h2>
          <p className="mt-1 text-slate-600">{t('flavorsSection.subtitle')}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-start gap-3 rounded-3xl border border-violet-100 bg-white p-5 shadow-sm">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${META[i].c1}, ${META[i].c2})` }}>
                  <Sparkle size={20} weight="fill" />
                </span>
                <div>
                  <h3 className="font-bold text-violet-950">{flavorName(i)}</h3>
                  <p className="mt-0.5 text-sm text-slate-600">{t(`flavorsSection.items.${i}.desc`)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16">
          <div className="rounded-[2rem] bg-gradient-to-br from-violet-600 to-sky-500 p-8 text-white shadow-lg md:p-10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-sky-100">{t('about.eyebrow')}</p>
            <h2 className="mt-1 font-display text-3xl font-bold">{t('about.title')}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-violet-50">{t('about.text1')}</p>
            <p className="mt-2 max-w-2xl leading-relaxed text-violet-50">{t('about.text2')}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <ShieldCheck size={22} weight="fill" />
                  <h3 className="mt-2 font-bold">{t(`about.points.${i}.title`)}</h3>
                  <p className="mt-1 text-sm text-violet-50">{t(`about.points.${i}.text`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-violet-200/60 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="font-display text-xl font-black text-violet-900">{t('header.brand')}</p>
            <p className="mt-2 text-sm text-slate-600">{t('footer.tagline')}</p>
            <p className="mt-3 text-sm font-bold text-rose-600">{t('footer.demo')}</p>
            <p className="mt-1 text-sm text-slate-600">{t('footer.fictional')}</p>
            <p className="mt-1 text-sm font-bold text-slate-700">{t('footer.adults')}</p>
          </div>
          <div>
            <p className="font-bold text-violet-950">{t('footer.navTitle')}</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li><a href="#shop" className="hover:text-violet-700">{t('header.navShop')}</a></li>
              <li><a href="#featured" className="hover:text-violet-700">{t('header.navDevices')}</a></li>
              <li><a href="#flavors" className="hover:text-violet-700">{t('header.navFlavors')}</a></li>
              <li><a href="#about" className="hover:text-violet-700">{t('header.navAbout')}</a></li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-violet-950">{t('footer.supportTitle')}</p>
            <p className="mt-2 text-sm text-slate-600">{t('footer.email')}</p>
            <button onClick={() => setChatOpen(true)} className="mt-3 rounded-full bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">
              {t('chat.open')}
            </button>
            <p className="mt-4 text-xs text-slate-400">{t('footer.rights')}</p>
          </div>
        </div>
      </footer>

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" onClick={() => setCartOpen(false)}>
          <aside className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="font-display text-xl font-bold text-violet-950">{t('cart.title')}</h2>
              <button onClick={() => setCartOpen(false)} aria-label={t('cart.close')} className="grid h-9 w-9 place-items-center rounded-full hover:bg-violet-50"><X size={20} /></button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <ShoppingCart size={40} className="text-violet-300" />
                <p className="font-bold text-violet-950">{t('cart.emptyTitle')}</p>
                <p className="text-sm text-slate-600">{t('cart.emptyText')}</p>
                <a href="#shop" onClick={() => setCartOpen(false)} className="rounded-full bg-violet-600 px-5 py-2.5 text-sm font-bold text-white">{t('cart.emptyCta')}</a>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto p-4">
                  {cart.map((item) => (
                    <li key={item.key} className="flex gap-3 rounded-2xl border border-violet-100 p-3">
                      <div className="grid h-20 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-b from-violet-100 to-sky-100">
                        <DeviceArt idx={item.product} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-violet-950">{t(`products.items.${item.product}.name`)}</p>
                        <p className="text-xs text-slate-500">{t('cart.flavorLabel')}: {item.flavor} · {t('cart.nicotineLabel')}: {item.nicotine}</p>
                        <p className="mt-1 text-sm font-black text-violet-800">${item.price * item.qty}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="flex items-center gap-2 rounded-full border border-violet-200 px-1.5 py-0.5">
                            <button onClick={() => setCart((prev) => prev.map((c) => (c.key === item.key ? { ...c, qty: Math.max(1, c.qty - 1) } : c)))} aria-label={t('cart.qtyLabel')} className="text-violet-700"><Minus size={13} weight="bold" /></button>
                            <span className="w-4 text-center text-sm font-bold">{item.qty}</span>
                            <button onClick={() => setCart((prev) => prev.map((c) => (c.key === item.key ? { ...c, qty: Math.min(9, c.qty + 1) } : c)))} aria-label={t('cart.qtyLabel')} className="text-violet-700"><Plus size={13} weight="bold" /></button>
                          </span>
                          <button onClick={() => setCart((prev) => prev.filter((c) => c.key !== item.key))} aria-label={t('cart.remove')} className="flex items-center gap-1 text-xs font-bold text-rose-600">
                            <Trash size={14} /> {t('cart.remove')}
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t p-4">
                  <p className="flex justify-between font-bold text-violet-950">
                    <span>{t('cart.subtotal')}</span>
                    <span>${subtotal}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{t('cart.shippingNote')}</p>
                  <button onClick={checkout} className="mt-3 w-full rounded-full bg-gradient-to-r from-violet-600 to-sky-500 py-3 text-sm font-bold text-white hover:opacity-90">
                    {t('cart.checkout')}
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {detail !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" onClick={() => setDetail(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <p className="text-sm font-bold text-sky-600">{t(`products.items.${detail}.flavor`)}</p>
              <button onClick={() => setDetail(null)} aria-label={t('detail.close')} className="grid h-9 w-9 place-items-center rounded-full hover:bg-violet-50"><X size={20} /></button>
            </div>
            <div className="mt-2 grid gap-6 sm:grid-cols-2">
              <div className="grid place-items-center rounded-3xl bg-gradient-to-b from-violet-100 to-sky-100 py-6">
                <DeviceArt idx={detail} big />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-violet-950">{t(`products.items.${detail}.name`)}</h2>
                <p className="mt-1 text-sm font-bold text-slate-500">{t('detail.descriptionLabel')}</p>
                <p className="mt-1 text-slate-600">{t(`products.items.${detail}.desc`)}</p>
                <p className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-full bg-violet-100 px-3 py-1">{t('detail.puffsLabel')}: {t(`products.items.${detail}.puffs`)}</span>
                  <span className="rounded-full bg-sky-100 px-3 py-1">{t('detail.batteryLabel')}: {t(`products.items.${detail}.battery`)}</span>
                </p>
                <p className="mt-3 text-2xl font-black text-violet-800">{t(`products.items.${detail}.price`)} <span className="text-xs font-semibold text-slate-400">{t('detail.demoPrice')}</span></p>
                <p className="mt-4 text-sm font-semibold text-slate-500">{t('detail.flavorLabel')}:</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {Array.from({ length: FLAVOR_COUNT }, (_, i) => i).map((i) => (
                    <button key={i} onClick={() => setDetailFlavor(i)} className={`rounded-full px-3 py-1 text-xs font-bold ${detailFlavor === i ? 'bg-violet-600 text-white' : 'border border-violet-200 text-violet-700'}`}>
                      {flavorName(i)}
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-500">{t('detail.nicotineLabel')}:</p>
                <div className="mt-1.5 flex gap-1.5">
                  {Array.from({ length: NIC_COUNT }, (_, i) => i).map((n) => (
                    <button key={n} onClick={() => setDetailNic(n)} className={`rounded-full px-3 py-1 text-xs font-bold ${detailNic === n ? 'bg-violet-600 text-white' : 'border border-violet-200 text-violet-700'}`}>
                      {nicLabel(n)}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-500">{t('detail.qtyLabel')}:</span>
                  <span className="flex items-center gap-3 rounded-full border border-violet-200 px-2 py-1">
                    <button onClick={() => setDetailQty(Math.max(1, detailQty - 1))} aria-label={t('detail.qtyLabel')} className="text-violet-700"><Minus size={15} weight="bold" /></button>
                    <span className="w-5 text-center font-bold">{detailQty}</span>
                    <button onClick={() => setDetailQty(Math.min(9, detailQty + 1))} aria-label={t('detail.qtyLabel')} className="text-violet-700"><Plus size={15} weight="bold" /></button>
                  </span>
                  <button onClick={() => { addToCart(detail, flavorName(detailFlavor), detailNic, detailQty); setDetail(null) }} className="flex-1 rounded-full bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700">
                    {t('detail.addToCart')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {orderNo && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-8 text-center shadow-2xl">
            <CheckCircle size={48} weight="fill" className="mx-auto text-emerald-500" />
            <h2 className="mt-3 font-display text-2xl font-bold text-violet-950">{t('order.title')}</h2>
            <p className="mt-2 text-slate-600">{t('order.text')}</p>
            <p className="mt-3 rounded-full bg-violet-100 px-4 py-2 text-sm font-bold text-violet-800">{t('order.orderLabel')}: {orderNo}</p>
            <button onClick={() => setOrderNo(null)} className="mt-5 rounded-full bg-violet-600 px-6 py-2.5 text-sm font-bold text-white">
              {t('order.close')}
            </button>
          </div>
        </div>
      )}

      <button onClick={() => setChatOpen((v) => !v)} aria-label={t('chat.open')} className="fixed bottom-6 end-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-sky-500 text-white shadow-xl hover:opacity-90">
        {chatOpen ? <X size={24} /> : <ChatCircleText size={26} weight="fill" />}
      </button>

      {chatOpen && (
        <div className="fixed bottom-24 end-6 z-40 flex h-[26rem] w-[calc(100vw-3rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-3 text-white">
            <div>
              <p className="font-bold">{t('chat.title')}</p>
              <p className="text-xs text-sky-100">{t('chat.subtitle')}</p>
            </div>
            <button onClick={() => setChatOpen(false)} aria-label={t('chat.close')} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/20"><X size={18} /></button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            <div className="max-w-[85%] rounded-2xl rounded-ss-sm bg-violet-100 px-3 py-2 text-sm text-violet-950">{t('chat.greeting')}</div>
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.from === 'user' ? 'ms-auto rounded-se-sm bg-violet-600 text-white' : 'rounded-ss-sm bg-violet-100 text-violet-950'}`}>
                {m.text}
              </div>
            ))}
            {typing && <div className="max-w-[85%] rounded-2xl rounded-ss-sm bg-violet-100 px-3 py-2 text-sm text-violet-500">{t('chat.typing')}</div>}
          </div>
          <div className="flex gap-1.5 px-3 pb-2">
            {[t('chat.quickShipping'), t('chat.quickFlavors'), t('chat.quickReturns')].map((q) => (
              <button key={q} onClick={() => sendChat(q)} className="rounded-full border border-violet-200 px-2.5 py-1 text-xs font-bold text-violet-700 hover:bg-violet-50">
                {q}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t p-3">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendChat(chatInput) }}
              placeholder={t('chat.placeholder')}
              className="min-w-0 flex-1 rounded-full border border-violet-200 px-3 py-2 text-sm outline-none focus:border-violet-400"
            />
            <button onClick={() => sendChat(chatInput)} aria-label={t('chat.send')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-600 text-white hover:bg-violet-700">
              <PaperPlaneTilt size={18} weight="fill" />
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-xl">
          {t('toast.added')}
        </div>
      )}
    </div>
  )
}
