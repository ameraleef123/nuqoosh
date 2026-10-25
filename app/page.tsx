'use client'

/**
 * The landing page — `/`.
 *
 * Rebuilt 2026-10-01 from a Phase-1 token test page; redesigned 2026-10-04
 * («ديزاين محترف وخرافي وجذاب»). Three rules from the owner shape every line:
 *   - Modern Standard Arabic, for the whole Arab world — not Jordan alone.
 *   - There is NO free tier, so nothing on this page says «مجاني».
 *   - Only what the product really does today: CV import (PDF/Word, read in
 *     memory and dropped), review, the templates, an Arabic + Latin link, a QR,
 *     a secret edit link instead of an account, per-field Arabic/English,
 *     light and dark, no third-party scripts.
 *
 * The page, top to bottom: a centred hero over a 3D FAN of five real template
 * previews that turns on its own; a ticker of the real promises; three steps
 * joined by a path that draws itself on scroll; a bento of features, each
 * with a small live visual; the gallery's living index as the showcase; the
 * FAQ; a closing panel with a running colour rim; a three-column footer.
 * Every string lives in COPY.ar / COPY.en. Hover and scroll motion come from
 * the shared systems in globals.css (spot/btn-glow/… and sa-*).
 */

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  FileUp,
  KeyRound,
  Languages,
  Link2,
  Lock,
  Moon,
  MoonStar,
  Palette,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  SquarePen,
  Sun,
} from 'lucide-react'
import { Glass, Mesh, Reveal, Wordmark } from '@/components/ui'
import { LangToggle, ThemeToggle } from '@/components/toggles'
import { useLang } from '@/components/providers'
import { MotionProvider } from '@/components/gsap-motion'
import { TemplateThumb } from '@/components/templates/thumbnail'
import { LivingIndex } from '@/components/living-index'
import { Cards3D } from '@/components/three/cards-3d'
import { useTilt } from '@/components/templates/renderer'
import { fixtures } from '@/lib/fixtures'
import { formatNumber, type Lang } from '@/lib/i18n'
import { getTemplate, templateMood, templateName, TEMPLATES } from '@/lib/templates'
import { cn } from '@/lib/cn'

/* Five templates that look nothing alike, for the fan. */
const FAN = ['iman', 'newyork', 'sakura', 'muheet', 'fann'].filter((id) => TEMPLATES.some((t) => t.id === id))

/* ── Copy ────────────────────────────────────────────────────────────────── */

const COPY = {
  ar: {
    home: 'نُقوش — الصفحة الرئيسية',
    sections: 'أقسام الصفحة',
    nav: { how: 'كيف يعمل', features: 'المزايا', templates: 'القوالب', faq: 'الأسئلة الشائعة' },
    create: 'أنشئ موقعك',
    eyebrow: 'منصّة المواقع الشخصية العربية',
    h1a: 'موقعك الشخصي بالعربية،',
    h1b: 'من سيرتك الذاتية في دقائق.',
    lede: (n: string) =>
      `ارفع سيرتك، فنستخرج منها مشاريعك وخبراتك ومهاراتك. اختر قالبًا من ${n} قالبًا، وانشر موقعك برابطٍ يحمل اسمك؛ دون حسابٍ، ودون أيّ معرفةٍ تقنية.`,
    ctaStart: 'ابدأ برفع سيرتك',
    ctaBrowse: 'تصفّح القوالب',
    switchDemo: 'بدّل القالب المعروض',
    fanHint: 'خمسة من القوالب، ببياناتٍ حقيقية. اضغط على البطاقة الأمامية لتفتحها.',
    fanOpen: 'افتح المعاينة',
    fanPrev: 'القالب السابق',
    fanNext: 'القالب التالي',
    ticker: [
      'PDF أو Word',
      'عربي وإنجليزي',
      'فاتح وداكن',
      'رابطٌ عربي وتوأمٌ لاتيني',
      'رمز QR جاهز للطباعة',
      'بلا حساب ولا كلمة مرور',
      (n: string) => `${n} قالبًا لكلٍّ منها شخصية`,
      'لا نصوص برمجية من أطرافٍ خارجية',
    ],
    howKicker: 'كيف يعمل',
    howTitle: 'ثلاث خطواتٍ إلى موقعك',
    step: 'الخطوة',
    steps: [
      {
        title: 'ارفع سيرتك الذاتية',
        body: 'ملف PDF أو Word حتى ٤ ميغابايت. نقرأه في الذاكرة ونستخرج منه اسمك وتعليمك ومشاريعك وخبراتك ومهاراتك، ثم نتخلّص منه دون حفظه.',
      },
      {
        title: 'راجِع واختر قالبك',
        body: 'عدّل ما استخرجناه وأكمل ما نقص، ثم اختر من بين القوالب وشاهد موقعك ببياناتك قبل النشر. ولا بأس إن لم تكن لديك سيرة؛ ابدأ من الصفر.',
      },
      {
        title: 'انشر وشارك',
        body: 'تحصل على رابطٍ يحمل اسمك بالعربية وآخر بالحروف اللاتينية، ورمز QR جاهز للطباعة على سيرتك الورقية أو بطاقتك.',
      },
    ],
    featKicker: 'المزايا',
    featTitle: 'صُمِّم للقارئ العربي من أول حرف',
    featLede: 'ليس قالبًا أجنبيًا مقلوب الاتجاه، بل منصّةٌ عربية في أساسها.',
    features: [
      {
        title: 'العربية أولًا، والإنجليزية متى شئت',
        body: 'اتجاهٌ وخطوطٌ وأرقام مضبوطة للقارئ العربي، وترجمةٌ اختيارية لكل حقلٍ على حدة؛ فما لم تترجمه يظهر بالعربية.',
      },
      {
        title: 'رابطان دائمان باسمك',
        body: 'رابطٌ عربي يقرؤه الناس، وتوأمٌ لاتيني لا تُفسده تطبيقات المراسلة. كلاهما يفتح الصفحة نفسها.',
      },
      {
        title: 'بلا حساب ولا كلمة مرور',
        body: 'نمنحك رابط تعديلٍ سرّيًا مرةً واحدة، تفتح به صفحتك من أيّ جهاز وتعدّلها أو تغيّر قالبها متى أردت.',
      },
      {
        title: 'قوالب لها شخصية',
        body: 'لكل قالبٍ اسمٌ وألوانٌ وخطوطٌ وحركةٌ مرسومة خصيصًا له، لا نسخٌ مكرّرة بألوانٍ مختلفة.',
      },
      {
        title: 'فاتحٌ وداكن',
        body: 'كل قالبٍ مصمَّم للوضعين، ويتبع إعداد جهاز الزائر تلقائيًا، مع تباينٍ مقيس لكل نص.',
      },
      {
        title: 'خصوصيتك أولًا',
        body: 'لا يظهر رقم هاتفك إلا إذا أضفته بنفسك، ولا نحمّل أيّ نصٍّ برمجي أو خطٍّ من أطرافٍ خارجية.',
      },
    ],
    linkAr: 'nuqoosh.app/عامر-العليف',
    linkLa: 'nuqoosh.app/amer-alief',
    sameLink: 'الصفحة نفسها',
    editLink: 'رابط التعديل السرّي',
    copy: 'نسخ',
    lightWord: 'فاتح',
    darkWord: 'داكن',
    privacyPoints: ['لا نصوص برمجية من أطرافٍ خارجية', 'هاتفك لا يظهر إلا بإرادتك', 'ملف سيرتك لا يُحفظ'],
    tplKicker: 'القوالب',
    tplTitle: (n: string) => `${n} قالبًا، ولكلٍّ منها إحساس`,
    tplLede: 'اختر إحساسًا لا رقمًا: من صقيعٍ هادئ إلى أضواء نيويورك، ومن قاع المحيط إلى نورٍ في القلب.',
    allTemplates: 'كل القوالب',
    index: 'فهرس القوالب',
    faqKicker: 'الأسئلة الشائعة',
    faqTitle: 'قبل أن تبدأ',
    faq: [
      {
        q: 'هل أحتاج إلى خبرة عملٍ سابقة؟',
        a: 'لا. مشاريع المساقات والتطوّع والأنشطة تُعرض بوصفها إنجازاتٍ حقيقية، وقسم الخبرة لا يظهر أصلًا إن لم تضفه. ومن لديه خبرة طويلة يجدها معروضةً كاملة.',
      },
      {
        q: 'هل أحتاج إلى إنشاء حساب؟',
        a: 'لا. بعد النشر نعطيك رابط تعديلٍ سرّيًا، احفظه في مكانٍ آمن؛ فهو مفتاحك الوحيد لتعديل صفحتك.',
      },
      {
        q: 'هل الخدمة لبلدٍ بعينه؟',
        a: 'لا. نُقوش مصمَّم للناطقين بالعربية في كل أنحاء العالم العربي وخارجه، والرابط يعمل من أيّ مكان.',
      },
      {
        q: 'ماذا يحدث لملف سيرتي بعد رفعه؟',
        a: 'نقرؤه في الذاكرة لاستخراج البيانات ثم نتخلّص منه، فلا يُحفظ الملف ولا يُرسل إلى أيّ طرفٍ ثالث. وما تراجعه وتنشره هو وحده ما يُحفظ.',
      },
      {
        q: 'هل أستطيع تغيير القالب بعد النشر؟',
        a: 'نعم. افتح رابط التعديل، واختر قالبًا آخر، ثم حدّث صفحتك؛ يبقى رابطك كما هو.',
      },
    ],
    closeTitle: 'سيرتك تستحقّ أكثر من ملف PDF',
    closeLede: 'اجعلها موقعًا يحمل اسمك، تشاركه برابطٍ واحد أينما كنت.',
    closeCta: 'أنشئ موقعك الآن',
    footerLine: 'مواقع شخصية بالعربية، لكلّ العالم العربي.',
    footerNav: 'روابط التذييل',
    footerCols: {
      product: 'المنصّة',
      help: 'المساعدة',
      prefs: 'التفضيلات',
    },
    footerNote: '© ٢٠٢٦ نُقوش',
  },
  en: {
    home: 'Nuqoosh — home',
    sections: 'Page sections',
    nav: { how: 'How it works', features: 'Features', templates: 'Templates', faq: 'FAQ' },
    create: 'Create your site',
    eyebrow: 'The Arabic personal-website platform',
    h1a: 'Your personal website, in Arabic,',
    h1b: 'made from your CV in minutes.',
    lede: (n: string) =>
      `Upload your CV and we pull out your projects, experience and skills. Pick one of ${n} templates and publish your site on a link with your name, with no account and no technical know-how.`,
    ctaStart: 'Start with your CV',
    ctaBrowse: 'Browse templates',
    switchDemo: 'Switch the template shown',
    fanHint: 'Five of the templates, with real details. Click the front card to open it.',
    fanOpen: 'Open preview',
    fanPrev: 'Previous template',
    fanNext: 'Next template',
    ticker: [
      'PDF or Word',
      'Arabic and English',
      'Light and dark',
      'An Arabic link and a Latin twin',
      'A QR code ready to print',
      'No account, no password',
      (n: string) => `${n} templates, each with character`,
      'No third-party scripts',
    ],
    howKicker: 'How it works',
    howTitle: 'Three steps to your site',
    step: 'Step',
    steps: [
      {
        title: 'Upload your CV',
        body: 'A PDF or Word file up to 4 MB. We read it in memory, pull out your name, education, projects, experience and skills, then discard it without saving it.',
      },
      {
        title: 'Review and pick a template',
        body: 'Correct what we found and fill in what is missing, then choose a template and see your site with your own details before you publish. No CV? Start from scratch.',
      },
      {
        title: 'Publish and share',
        body: 'You get a link with your name in Arabic and a Latin twin, plus a QR code ready to print on your paper CV or business card.',
      },
    ],
    featKicker: 'Features',
    featTitle: 'Designed for Arabic readers from the first letter',
    featLede: 'Not a foreign template flipped right-to-left, but a platform that is Arabic at its core.',
    features: [
      {
        title: 'Arabic first, English whenever you like',
        body: 'Direction, type and numerals tuned for Arabic readers, with optional English for each field on its own; whatever you leave untranslated shows in Arabic.',
      },
      {
        title: 'Two permanent links with your name',
        body: 'An Arabic link people can read, and a Latin twin that messaging apps cannot mangle. Both open the same page.',
      },
      {
        title: 'No account, no password',
        body: 'We give you a secret edit link once. Open your page with it on any device to edit it or change its template whenever you want.',
      },
      {
        title: 'Templates with character',
        body: 'Every template has its own name, colours, type and motion drawn for it alone, not the same layout in different colours.',
      },
      {
        title: 'Light and dark',
        body: 'Every template is designed for both modes and follows the visitor’s device automatically, with measured contrast for every line of text.',
      },
      {
        title: 'Your privacy first',
        body: 'Your phone number only appears if you add it yourself, and we load no scripts or fonts from third parties.',
      },
    ],
    linkAr: 'nuqoosh.app/عامر-العليف',
    linkLa: 'nuqoosh.app/amer-alief',
    sameLink: 'the same page',
    editLink: 'Secret edit link',
    copy: 'Copy',
    lightWord: 'Light',
    darkWord: 'Dark',
    privacyPoints: ['No third-party scripts', 'Your phone shows only if you add it', 'Your CV file is never stored'],
    tplKicker: 'Templates',
    tplTitle: (n: string) => `${n} templates, each with its own feeling`,
    tplLede: 'Choose a feeling, not a number: from quiet frost to the lights of New York, from the ocean floor to a light in the heart.',
    allTemplates: 'All templates',
    index: 'Template index',
    faqKicker: 'FAQ',
    faqTitle: 'Before you start',
    faq: [
      {
        q: 'Do I need previous work experience?',
        a: 'No. Course projects, volunteering and activities are shown as real achievements, and the experience section does not appear at all unless you add it. A long career is shown in full too.',
      },
      {
        q: 'Do I need to create an account?',
        a: 'No. After you publish we give you a secret edit link. Keep it somewhere safe; it is the only key to editing your page.',
      },
      {
        q: 'Is the service for one country?',
        a: 'No. Nuqoosh is built for Arabic speakers across the Arab world and beyond, and your link works from anywhere.',
      },
      {
        q: 'What happens to my CV file after upload?',
        a: 'We read it in memory to extract your details and then discard it. The file is never stored or sent to any third party. Only what you review and publish is saved.',
      },
      {
        q: 'Can I change the template after publishing?',
        a: 'Yes. Open your edit link, pick another template and update your page; your link stays the same.',
      },
    ],
    closeTitle: 'Your CV deserves more than a PDF',
    closeLede: 'Turn it into a website with your name, shared through a single link wherever you are.',
    closeCta: 'Create your site now',
    footerLine: 'Personal websites in Arabic, for the whole Arab world.',
    footerNav: 'Footer links',
    footerCols: {
      product: 'Platform',
      help: 'Help',
      prefs: 'Preferences',
    },
    footerNote: '© 2026 Nuqoosh',
  },
} as const

const STEP_ICONS = [FileUp, SquarePen, Rocket] as const
const TICKER_ICONS = [FileText, Languages, MoonStar, Link2, QrCode, KeyRound, Palette, ShieldCheck] as const
/* Bento spans on the 6-column grid, in COPY.features order. */
const BENTO_SPAN = ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-6'] as const

/* ── The hero fan: five real previews in 3D, the front one turning ───────── */

function HeroFan({ lang }: { lang: Lang }) {
  const [i, setI] = useState(0)
  const paused = useRef(false)
  const router = useRouter()
  const c = COPY[lang]

  useEffect(() => {
    // Under reduced motion the fan holds still; the chips and arrows still turn it.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => {
      if (!paused.current && !document.hidden) setI((n) => (n + 1) % FAN.length)
    }, 4500)
    return () => window.clearInterval(t)
  }, [])

  // Offset from the front card, wrapped so five cards always sit at -2..2.
  const offsetOf = (n: number) => {
    let o = n - i
    if (o > 2) o -= FAN.length
    if (o < -2) o += FAN.length
    return o
  }
  const step = (d: number) => setI((n) => (n + d + FAN.length) % FAN.length)

  return (
    <div
      className="fan"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') paused.current = true
      }}
      onPointerLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <span className="fan-halo" aria-hidden="true" />
      <div className="fan-stage">
        {FAN.map((id, n) => {
          const tpl = getTemplate(id)
          const o = offsetOf(n)
          const name = templateName(tpl, lang)
          return (
            <button
              key={id}
              type="button"
              className="fan-card"
              data-o={o}
              data-template={id}
              aria-label={o === 0 ? `${c.fanOpen}: ${name}` : name}
              aria-pressed={o === 0}
              onClick={() => (o === 0 ? router.push(`/preview/${id}`) : setI(n))}
            >
              <TemplateThumb template={tpl} profile={{ ...fixtures.full, templateId: id }} lang={lang} variant="card" />
              {/* The card's identity, in the template's own colours and face:
                  without it five previews of one person read as five copies. */}
              <span className="fan-label" aria-hidden="true">
                <span className="fan-label-name" style={{ fontFamily: lang === 'ar' ? 'var(--font-display)' : undefined }}>
                  {name}
                </span>
                <span className="fan-label-mood">{templateMood(tpl, lang)}</span>
                {o === 0 ? (
                  <span className="fan-label-cta">
                    {c.fanOpen}
                    <ArrowRight size={14} className="icon-flip" />
                  </span>
                ) : null}
              </span>
              <span className="fan-sheen" aria-hidden="true" />
            </button>
          )
        })}
      </div>
      <p className="text-[var(--nq-muted-foreground)] mt-3 text-center text-sm">{c.fanHint}</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2" role="group" aria-label={c.switchDemo}>
        <button type="button" className="fan-nav" aria-label={c.fanPrev} onClick={() => step(-1)}>
          <ChevronRight size={18} className="icon-flip" aria-hidden="true" />
        </button>
        {/* On a phone the five chips wrapped into two rows and stranded the
            arrows; there the current name stands between them instead. */}
        <span className="fan-current" aria-live="polite">
          {templateName(getTemplate(FAN[i]), lang)}
        </span>
        <span className="fan-chips">
        {FAN.map((id, n) => {
          const tpl = getTemplate(id)
          const on = n === i
          return (
            <button
              key={id}
              type="button"
              onClick={() => setI(n)}
              aria-pressed={on}
              className="chip-pop min-h-9 rounded-full border px-3 text-sm font-medium"
              style={
                on
                  ? { background: 'var(--nq-accent)', color: 'var(--nq-on-accent)', borderColor: 'transparent' }
                  : { borderColor: 'var(--nq-border)' }
              }
            >
              {templateName(tpl, lang)}
            </button>
          )
        })}
        </span>
        <button type="button" className="fan-nav" aria-label={c.fanNext} onClick={() => step(1)}>
          <ChevronLeft size={18} className="icon-flip" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/* ── Bento visuals: six small live pictures, CSS only ────────────────────── */

function VizWord() {
  return (
    <div className="viz viz-word" aria-hidden="true">
      <div className="viz-word-stack">
        <span className="viz-word-ar" style={{ fontFamily: 'var(--font-amiri), serif' }}>
          نُقوش
        </span>
        <span className="viz-word-en" dir="ltr">
          Nuqoosh
        </span>
      </div>
      <span className="viz-toggle">
        <span className="viz-toggle-knob" />
      </span>
    </div>
  )
}

function VizLinks({ c }: { c: (typeof COPY)[Lang] }) {
  return (
    <div className="viz viz-links" aria-hidden="true">
      <span className="viz-link" dir="rtl">
        <Link2 size={14} />
        {c.linkAr}
      </span>
      <span className="viz-eq">=</span>
      <span className="viz-link" dir="ltr">
        <Link2 size={14} />
        {c.linkLa}
      </span>
    </div>
  )
}

function VizKey({ c }: { c: (typeof COPY)[Lang] }) {
  return (
    <div className="viz viz-key" aria-hidden="true">
      <span className="viz-key-label">
        <Lock size={13} />
        {c.editLink}
      </span>
      <span className="viz-key-field">
        <span className="viz-key-token" dir="ltr">
          /edit/7f3a•••••••••••••
        </span>
        <span className="viz-key-copy">{c.copy}</span>
      </span>
    </div>
  )
}

function VizMosaic() {
  return (
    <div className="viz viz-mosaic" aria-hidden="true">
      {TEMPLATES.slice(-8).map((tpl) => (
        <span key={tpl.id} className="viz-swatch" data-template={tpl.id}>
          <span style={{ fontFamily: 'var(--font-display)' }}>{tpl.name.replace(/[ً-ْ]/g, '').slice(0, 1)}</span>
        </span>
      ))}
    </div>
  )
}

function VizSplit({ c }: { c: (typeof COPY)[Lang] }) {
  return (
    <div className="viz viz-split" aria-hidden="true">
      <span className="viz-split-pane viz-split-light">
        <Sun size={16} />
        <b>{c.lightWord}</b>
        <i />
        <i />
      </span>
      <span className="viz-split-pane viz-split-dark">
        <Moon size={16} />
        <b>{c.darkWord}</b>
        <i />
        <i />
      </span>
    </div>
  )
}

function VizShield({ c }: { c: (typeof COPY)[Lang] }) {
  return (
    <div className="viz viz-shield">
      <span className="viz-shield-badge" aria-hidden="true">
        <ShieldCheck size={30} />
      </span>
      <ul className="viz-shield-list">
        {c.privacyPoints.map((p) => (
          <li key={p}>
            <Check size={14} aria-hidden="true" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const { lang } = useLang()
  const c = COPY[lang]
  const count = formatNumber(TEMPLATES.length, lang)
  // One pointer listener for the whole page: tilt, spotlight, magnetism.
  const pageRef = useRef<HTMLDivElement>(null)
  useTilt(pageRef)

  const tickerItems = c.ticker.map((t) => (typeof t === 'function' ? t(count) : t))
  const visuals = [<VizWord key="w" />, <VizLinks key="l" c={c} />, <VizKey key="k" c={c} />, <VizMosaic key="m" />, <VizSplit key="s" c={c} />, <VizShield key="p" c={c} />]

  return (
    <MotionProvider>
      <Mesh />

      <div ref={pageRef}>
        <header className="sticky top-0 z-50 border-b border-[var(--nq-border)] bg-[var(--glass-bg-subtle)] backdrop-blur-md">
          <div className="container-page flex min-h-16 items-center justify-between gap-4">
            <Link href="/" aria-label={c.home} className="flex items-center">
              <Wordmark />
            </Link>
            <nav aria-label={c.sections} className="hidden items-center gap-6 text-sm font-medium md:flex">
              <a href="#how" className="nav-link hover:text-[var(--nq-accent)]">
                {c.nav.how}
              </a>
              <a href="#features" className="nav-link hover:text-[var(--nq-accent)]">
                {c.nav.features}
              </a>
              <a href="#templates" className="nav-link hover:text-[var(--nq-accent)]">
                {c.nav.templates}
              </a>
              <a href="#faq" className="nav-link hover:text-[var(--nq-accent)]">
                {c.nav.faq}
              </a>
            </nav>
            <div className="flex items-center gap-2">
              <Link
                href="/new"
                className="btn-glow hidden min-h-11 items-center rounded-[var(--nq-radius-md)] px-4 text-sm font-semibold sm:inline-flex"
                style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
                data-tilt
              >
                {c.create}
              </Link>
              <LangToggle compact />
              <ThemeToggle />
            </div>
          </div>
          <span className="sa-progress" aria-hidden="true" />
        </header>

        <main className="overflow-x-clip">
          {/* ── Hero ───────────────────────────────────────────────────── */}
          {/* A tunnel of the 25 template cards flies toward the viewer behind
              the hero, converging behind the fan (components/three). */}
          <div className="hero-wrap">
          <Cards3D layout="tunnel" lang={lang} className="hero-3d" focusSelector=".hero-side" />
          <section className="hero container-page">
            <div className="hero-copy sa-hero-copy">
              <p
                data-hero
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--nq-border)] bg-[var(--glass-bg-subtle)] px-3.5 py-1.5 text-sm font-medium"
              >
                <Sparkles size={15} aria-hidden="true" style={{ color: 'var(--nq-accent)' }} />
                {c.eyebrow}
              </p>
              <h1 data-hero className="hero-title text-balance">
                <span className="block">{c.h1a}</span>
                <span className="hero-accent block">{c.h1b}</span>
              </h1>
              <p data-hero className="hero-lede text-[var(--nq-muted-foreground)] mt-6 text-lg leading-relaxed md:text-xl">
                {c.lede(count)}
              </p>
              <div data-hero className="hero-ctas mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/new"
                  className="btn-glow inline-flex min-h-13 items-center gap-2 rounded-[var(--nq-radius-md)] px-7 text-lg font-bold shadow-[0_10px_30px_-10px_var(--nq-accent)]"
                  style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
                  data-tilt
                >
                  {c.ctaStart}
                  <ArrowRight size={19} className="btn-arrow icon-flip" aria-hidden="true" />
                </Link>
                <Link
                  href="/gallery"
                  className="btn-ghost inline-flex min-h-13 items-center rounded-[var(--nq-radius-md)] border border-[var(--nq-border-strong)] bg-[var(--glass-bg-subtle)] px-7 text-lg font-semibold"
                  data-tilt
                >
                  {c.ctaBrowse}
                </Link>
              </div>
            </div>

            <div data-hero className="hero-side">
              <div className="sa-hero-demo">
                <HeroFan lang={lang} />
              </div>
            </div>
          </section>
          </div>

          {/* ── Ticker ─────────────────────────────────────────────────── */}
          <Reveal className="sa-head">
            <div className="ticker" aria-hidden="true">
              <div className="ticker-track">
                {[0, 1].map((copy) =>
                  tickerItems.map((t, n) => {
                    const Icon = TICKER_ICONS[n]
                    return (
                      <span key={`${copy}-${n}`} className="ticker-item">
                        <Icon size={16} />
                        {t}
                      </span>
                    )
                  })
                )}
              </div>
            </div>
          </Reveal>

          {/* ── How it works ───────────────────────────────────────────── */}
          <section id="how" className="container-page scroll-mt-20 py-20 md:py-28">
            <Reveal className="sa-head mx-auto mb-12 max-w-2xl text-center">
              <p className="mb-2 text-sm font-bold" style={{ color: 'var(--nq-accent)' }}>
                {c.howKicker}
              </p>
              <h2 className="sa-title text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight">{c.howTitle}</h2>
            </Reveal>
            <ol className="steps sa-3d">
              <svg className="steps-line icon-flip" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path className="steps-path" pathLength={1} d="M200 40 C 330 0, 470 80, 600 40 S 870 0, 1000 40" />
                {[200, 600, 1000].map((x) => (
                  <circle key={x} className="steps-dot" cx={x} cy={40} r={7} />
                ))}
              </svg>
              {c.steps.map((s, n) => {
                const Icon = STEP_ICONS[n]
                return (
                  <Reveal as="li" key={s.title} className="sa-zoom" style={{ ['--i' as string]: n }}>
                    <Glass className="spot tilt step-card relative h-full p-7" data-tilt style={{ ['--tilt-max' as string]: 2 }}>
                      <span aria-hidden="true" className="spot-num step-num">
                        {formatNumber(n + 1, lang)}
                      </span>
                      <span className="spot-icon step-icon">
                        <Icon size={24} aria-hidden="true" className="sa-spin" />
                      </span>
                      <h3 className="mb-2 text-xl font-bold">
                        <span className="sr-only">
                          {c.step} {formatNumber(n + 1, lang)}:{' '}
                        </span>
                        {s.title}
                      </h3>
                      <p className="text-[var(--nq-muted-foreground)] leading-relaxed">{s.body}</p>
                    </Glass>
                  </Reveal>
                )
              })}
            </ol>
          </section>

          {/* ── Features bento ─────────────────────────────────────────── */}
          <section id="features" className="container-page scroll-mt-20 pb-20 md:pb-28">
            <Reveal className="sa-head mx-auto mb-12 max-w-2xl text-center">
              <p className="mb-2 text-sm font-bold" style={{ color: 'var(--nq-accent)' }}>
                {c.featKicker}
              </p>
              <h2 className="sa-title mb-3 text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight">{c.featTitle}</h2>
              <p className="text-[var(--nq-muted-foreground)] text-lg">{c.featLede}</p>
            </Reveal>
            <ul className="feat-bento sa-3d">
              {c.features.map((f, n) => (
                <Reveal as="li" key={f.title} className={cn('sa-zoom', BENTO_SPAN[n])} style={{ ['--i' as string]: n % 3 }}>
                  <Glass
                    intensity="subtle"
                    className={cn('spot tilt bento-cell h-full', n === 5 && 'bento-wide')}
                    data-tilt
                    style={{ ['--tilt-max' as string]: 2 }}
                  >
                    {visuals[n]}
                    <div className="bento-text">
                      <h3 className="mb-1.5 text-lg font-bold">{f.title}</h3>
                      <p className="text-[var(--nq-muted-foreground)] leading-relaxed">{f.body}</p>
                    </div>
                  </Glass>
                </Reveal>
              ))}
            </ul>
          </section>

          {/* ── Templates showcase: the gallery's living index ─────────── */}
          <section id="templates" className="scroll-mt-20 pb-20 md:pb-28">
            <Reveal className="sa-head container-page mx-auto mb-8 max-w-2xl text-center">
              <p className="mb-2 text-sm font-bold" style={{ color: 'var(--nq-accent)' }}>
                {c.tplKicker}
              </p>
              <h2 className="sa-title mb-3 text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight">{c.tplTitle(count)}</h2>
              <p className="text-[var(--nq-muted-foreground)] text-lg">{c.tplLede}</p>
            </Reveal>
            <LivingIndex lang={lang} label={c.index} hrefBase="/gallery#tpl-" />
            <div className="container-page flex justify-center">
              <Link
                href="/gallery"
                className="btn-ghost inline-flex min-h-12 items-center gap-1.5 rounded-[var(--nq-radius-md)] border border-[var(--nq-border-strong)] px-6 text-lg font-semibold"
                data-tilt
              >
                {c.allTemplates}
                <ArrowRight size={17} className="btn-arrow icon-flip" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* ── FAQ ────────────────────────────────────────────────────── */}
          <section id="faq" className="container-page scroll-mt-20 pb-20 md:pb-28">
            <Reveal className="sa-head mx-auto mb-10 max-w-2xl text-center">
              <p className="mb-2 text-sm font-bold" style={{ color: 'var(--nq-accent)' }}>
                {c.faqKicker}
              </p>
              <h2 className="sa-title text-[clamp(1.9rem,4vw,2.75rem)] font-extrabold leading-tight">{c.faqTitle}</h2>
            </Reveal>
            <div className="sa-3d mx-auto grid max-w-4xl gap-3 md:grid-cols-2">
              {c.faq.map((f, n) => (
                <Reveal key={f.q} className="sa-zoom" style={{ ['--i' as string]: n % 2 }}>
                  <Glass intensity="subtle" className="spot h-full p-0" data-tilt>
                    <details className="landing-faq group p-5">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-lg font-bold">
                        {f.q}
                        <span aria-hidden="true" className="landing-faq-sign text-2xl leading-none">
                          +
                        </span>
                      </summary>
                      <p className="text-[var(--nq-muted-foreground)] mt-3 leading-relaxed">{f.a}</p>
                    </details>
                  </Glass>
                </Reveal>
              ))}
            </div>
          </section>

          {/* ── Closing panel ──────────────────────────────────────────── */}
          <section className="container-page pb-24 md:pb-32">
            <Reveal className="sa-pop">
              <div className="cta-panel glass-strong">
                <span className="cta-glow" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element -- static brand mark */}
                <img
                  src="/brand/nuqush-logo-160.webp"
                  alt=""
                  aria-hidden="true"
                  width={80}
                  height={80}
                  className="cta-logo"
                />
                <h2 className="text-[clamp(2rem,4.8vw,3.25rem)] font-extrabold leading-tight">{c.closeTitle}</h2>
                <p className="text-[var(--nq-muted-foreground)] mx-auto mt-3 max-w-xl text-lg">{c.closeLede}</p>
                <Link
                  href="/new"
                  className="btn-glow mt-8 inline-flex min-h-13 items-center gap-2 rounded-[var(--nq-radius-md)] px-8 text-lg font-bold"
                  style={{ background: 'var(--nq-accent)', color: 'var(--nq-on-accent)' }}
                  data-tilt
                >
                  {c.closeCta}
                  <ArrowRight size={19} className="btn-arrow icon-flip" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </section>
        </main>

        <footer className="site-footer">
          <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Wordmark />
              <p className="text-[var(--nq-muted-foreground)] mt-3 max-w-xs text-sm leading-relaxed">{c.footerLine}</p>
            </div>
            <nav aria-label={c.footerNav}>
              <p className="footer-head">{c.footerCols.product}</p>
              <ul className="footer-list">
                <li>
                  <Link href="/new">{c.create}</Link>
                </li>
                <li>
                  <Link href="/gallery">{c.allTemplates}</Link>
                </li>
                <li>
                  <a href="#how">{c.nav.how}</a>
                </li>
              </ul>
            </nav>
            <nav aria-label={c.footerCols.help}>
              <p className="footer-head">{c.footerCols.help}</p>
              <ul className="footer-list">
                <li>
                  <a href="#faq">{c.nav.faq}</a>
                </li>
                <li>
                  <a href="#features">{c.nav.features}</a>
                </li>
              </ul>
            </nav>
            <div>
              <p className="footer-head">{c.footerCols.prefs}</p>
              <div className="flex items-center gap-2">
                <LangToggle />
                <ThemeToggle />
              </div>
            </div>
          </div>
          <div className="border-t border-[var(--nq-border)]">
            <div className="container-page text-[var(--nq-muted-foreground)] flex flex-wrap items-center justify-between gap-2 py-5 text-sm">
              <span>{c.footerNote}</span>
              <span dir="ltr">nuqoosh.app</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionProvider>
  )
}
