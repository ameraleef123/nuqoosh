import type { SectionOrderVariant } from './profile'

/**
 * Templates are DATA plus component variants, not 28 forks.
 *
 * A template is a real identity, never a recolour: it picks its own background
 * system, glass intensity, palette, type pair, motion signature, hero layout,
 * project-card shape and section order. The palette lives in `app/templates.css`
 * (three blocks per template so JS-off theming still works); everything that
 * drives component choice lives here.
 *
 * Every contrast pair for the built templates is measured — see the Phase 2
 * block in scripts/contrast.py.
 */

export type TemplateBackground = 'frost' | 'prism' | 'dawn' | 'ink' | 'paper' | 'sprout' | 'night' | 'air' | 'stone' | 'grid' | 'deep' | 'shade' | 'spark' | 'signal' | 'volt' | 'bloom' | 'breeze' | 'lattice' | 'city' | 'atlas' | 'gallery' | 'boardroom' | 'soul' | 'mercury' | 'synth' | 'stationery' | 'crease' | 'galaxy'
export type TemplateMotion = 'crisp' | 'drift' | 'rise' | 'editorial' | 'glow' | 'soft'
export type HeroLayout = 'centered' | 'split' | 'stacked' | 'editorial' | 'feature' | 'cover' | 'orbit' | 'ribbon' | 'gate' | 'blocks' | 'porthole' | 'sunlit' | 'breakout' | 'coil' | 'mast' | 'hanging' | 'kite' | 'screen' | 'window' | 'pin' | 'frame' | 'table' | 'seedling' | 'heart' | 'droplet' | 'tape' | 'postcard' | 'origami' | 'observatory'
export type ProjectCardShape = 'panel' | 'tile' | 'list' | 'ledger' | 'branch' | 'lume' | 'float' | 'carved' | 'block' | 'pebble' | 'cast' | 'ember' | 'ping' | 'live' | 'petal' | 'slat' | 'inlay' | 'marquee' | 'legend' | 'poster' | 'brief' | 'halo' | 'chrome' | 'vhs' | 'envelope' | 'pleat' | 'exposure'
export type GlassIntensity = 'subtle' | 'default' | 'strong'

/** How the sections below the hero are arranged. */
export type SectionLayout = 'stack' | 'bento'

/**
 * Optional Lottie art, self-hosted under public/lottie.
 * Every slot is lazy and reduced-motion aware — see components/lottie-mark.tsx.
 */
export type TemplateMedia = {
  /** Fixed backdrop behind the whole screen, under every card. */
  background?: string
  /** 'tile' repeats a small loop across the width (snow); 'cover' fills the
   *  viewport with one wide scene; 'band' anchors one wide strip to the foot
   *  of the viewport, so the page grows out of it. Defaults to tile. */
  backgroundFit?: 'tile' | 'cover' | 'band'
  /** Art inside the hero card itself. */
  hero?: string
  /** A quiet mark in the page corner. */
  corner?: string
  /** A mark in the corner of the HERO CARD, which is a different place from
   *  the page corner above — setting `corner` for نيويورك drew the firework
   *  twice, once on the card and once floating above it. */
  heroCorner?: string
  /** Play only this frame range of `heroCorner`. Catalogue art is often a
   *  LOADER — it assembles and tears down — so it is whole for only part of
   *  its cycle and looks broken the rest of the time. */
  heroCornerSegment?: readonly [number, number]
  /** Art repeated along the FOOT of the hero — فجر's treeline. One file, drawn
   *  several times at different sizes and speeds, so a forest costs one fetch. */
  heroGround?: string
}

export type Template = {
  id: string
  /** Arabic mood name. The student picks a feeling, never "Layout 3". */
  name: string
  /** One line, in the student's own words, describing how it should feel. */
  mood: string
  lean: 'light' | 'dark'
  free: boolean
  built: boolean

  background: TemplateBackground
  glass: GlassIntensity
  motion: TemplateMotion
  hero: HeroLayout
  card: ProjectCardShape
  order: SectionOrderVariant
  layout: SectionLayout
  media?: TemplateMedia

  /** Display / body font CSS variables, applied by app/templates.css. */
  fonts: { display: string; body: string }
}

/* ── Built in Phase 2 (+ ورقة, the first of Phase 5) ───────────────────── */

export const TEMPLATES: Template[] = [
  {
    id: 'saqee',
    name: 'صقيع',
    mood: 'برودةٌ نقيّة وواضحة، بلا ازدحام',
    lean: 'light',
    free: true,
    built: true,
    background: 'frost',
    glass: 'strong',
    motion: 'crisp',
    hero: 'feature',
    card: 'panel',
    order: 'A',
    layout: 'stack',
    media: {
      background: '/lottie/frost-hero.lottie',
      // No hero art any more: the ice is drawn (frost.tsx).
      // corner: pending an exported file — the LottieFiles editor link cannot be
      // fetched without an account, so the slot is wired but empty.
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'ballour',
    name: 'بلّور',
    mood: 'بريقٌ متعدّد الألوان ينبض بالحياة',
    lean: 'light',
    free: true,
    built: true,
    background: 'prism',
    glass: 'default',
    motion: 'drift',
    hero: 'split',
    card: 'tile',
    order: 'A',
    layout: 'stack',
    media: {
      // The one free-catalog Lottie that met the bar: a vector prism splitting
      // light, 1.6 KB. Everything else for this template is CSS.
      hero: '/lottie/prism.lottie',
    },
    fonts: { display: 'almarai', body: 'plex-arabic' },
  },
  {
    id: 'fajr',
    name: 'فجر',
    mood: 'أوّل الضوء، من العتمة إلى الدفء',
    lean: 'dark',
    free: true,
    built: true,
    background: 'dawn',
    glass: 'strong',
    motion: 'rise',
    hero: 'cover',
    card: 'panel',
    order: 'A',
    layout: 'stack',
    media: {
      // The painted dusk range is the whole page: one wide scene, fixed to the
      // viewport, under every card. Cards are glass-strong, and text on them
      // measures 8.31:1 / 5.29:1 (dark fg / muted) over the scene's real
      // brightest coral pixel at full opacity.
      background: '/lottie/dawn-scene.lottie',
      backgroundFit: 'cover',
      // The hero character: a flock in silhouette, sweeping the cover strip.
      hero: '/lottie/dawn-birds.lottie',
      // The treeline along the horizon: one pine bending in the wind
      // (LottieFiles 56826, 20 KB, vector, whole at every frame), drawn seven
      // times. The owner asked for trees in place of the drawn hills.
      heroGround: '/lottie/pine.json',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'hibr',
    name: 'حبر',
    mood: 'حبرٌ أسود على ورق، وكلماتك هي البطل',
    lean: 'dark',
    free: true,
    built: true,
    background: 'ink',
    glass: 'default',
    motion: 'editorial',
    hero: 'editorial',
    card: 'list',
    order: 'A',
    layout: 'stack',
    media: {
      // A quill writing on a scroll — ink on paper, in motion. It sits on a
      // cream paper disc in both themes: a sheet on a dark desk is a natural
      // image, and it keeps the navy feather readable on ink black.
      hero: '/lottie/ink-quill.lottie',
    },
    fonts: { display: 'naskh', body: 'plex-arabic' },
  },
  {
    id: 'waraqa',
    name: 'ورقة',
    mood: 'ورقٌ وحبر، بلا ضجيج',
    lean: 'light',
    free: true,
    built: true,
    // Sheets of warm paper laid on a kraft desk. The signature is tactile
    // rather than luminous: grain, fold creases, a notebook-ruled letterhead
    // with a terracotta margin, ledger rows for the projects, and a real
    // drop shadow under every sheet so it lifts off the desk.
    background: 'paper',
    glass: 'subtle',
    motion: 'editorial',
    hero: 'centered',
    card: 'ledger',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // Paper planes gliding behind the sheets, tiled across the viewport the
      // way صقيع tiles its snow. 2 KB of line art, so it tints to the page's
      // own ink with one static filter and inverts cleanly on black paper.
      background: '/lottie/paper-plane.lottie',
      // The hero mark: a sheet folding itself into a crane. 2.6 KB, drawn in
      // outline only — the one animation in the free catalogue that is made of
      // paper rather than a picture of it.
      hero: '/lottie/paper-crane.lottie',
    },
    fonts: { display: 'naskh', body: 'plex-arabic' },
  },
  {
    id: 'badira',
    name: 'بادِرة',
    mood: 'أوّل خضرةٍ تنبت، وأنت في البداية',
    lean: 'light',
    free: true,
    built: true,
    // The name carries the whole argument of this product: بادِرة is both the
    // seedling that first breaks the soil AND the first sign a person shows of
    // what they will become. A student with no job has exactly that to show.
    //
    // It is also the first template that is green, the first laid out as a
    // bento rather than a stack, the first to lead with skills (order C), and
    // the first whose backdrop is anchored to the foot of the screen instead
    // of tiled or covering — so it shares no silhouette with the other five.
    //
    // Second pass (2026-09-30, «ابدع فيه بدو تعديل»): the hero was a line-art
    // hand from the catalogue — clip art, not a place. Now it is a SEEDLING,
    // drawn (components/templates/seedling.tsx): a stem that grows out of a
    // bed of soil on the card's floor on load, unfolds its first leaves, and
    // opens a bud at the top — the bud is the portrait. The person is the
    // first green. A drawn garden was tried behind the page and the owner
    // preferred the wheat field («الخلفية الأولى أحلى»), so the band stays
    // and the cards were thinned to glass so it shows through them.
    background: 'sprout',
    glass: 'subtle',
    motion: 'rise',
    hero: 'seedling',
    card: 'branch',
    order: 'A', // owner, 2026-10-04: one section order for every template
    // Owner, 2026-10-04: every template uses the same ordered section layout.
    layout: 'stack',
    media: {
      // A field growing along the bottom edge of the viewport, under every
      // card: the page rises out of it. 7 KB.
      background: '/lottie/wheat-field.lottie',
      backgroundFit: 'band',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'thurayya',
    name: 'ثُرَيّا',
    mood: 'نجومٌ صغيرة كثيرة، تتألّق معًا',
    lean: 'dark',
    free: true,
    built: true,
    // الثريّا is the Pleiades: a cluster of small stars that are faint alone
    // and unmistakable together. It is also the word for a chandelier. For a
    // student whose CV is a dozen small things and no single big one, that is
    // the argument, and it is the second half of what بادِرة says.
    //
    // It is the first template of the seven that is dark AND vivid — فجر is
    // dark and warm, حبر is dark and silent — and the first to use the glow
    // motion signature, an orbit hero and lume cards.
    background: 'night',
    glass: 'default',
    motion: 'glow',
    hero: 'orbit',
    card: 'lume',
    order: 'A',
    layout: 'stack',
    media: {
      // No fetched backdrop any more: the sky is drawn (night-sky.tsx). The
      // old star field was a crescent-and-sparkles icon tiled across the top.
      // The hero: concentric orbits with a bright point on each. The avatar
      // sits at the centre of them — the student's own chart. 1.2 KB.
      hero: '/lottie/orbit-rings.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'rafif',
    name: 'رَفيف',
    mood: 'رفّة هواءٍ خفيفة، ولكلّ شيءٍ مساحته',
    lean: 'light',
    free: true,
    built: true,
    // رَفيف is the word for the faint quiver of something light in moving air:
    // a leaf, a wing, the surface of water. It is the quietest template in the
    // set and the one with the most empty space — the argument being that a
    // page with four things on it should look deliberate, not unfinished.
    //
    // It completes the motion signatures: soft is the sixth and last, and the
    // only one that changes the easing rather than the duration. Nothing here
    // snaps.
    background: 'air',
    glass: 'subtle',
    motion: 'soft',
    hero: 'ribbon',
    card: 'float',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // No fetched backdrop any more: feathers and currents are drawn
      // (air-drift.tsx). The old line bundles sat in a strip at the top.
      // A band of contour lines crossing the whole hero, edge to edge: the
      // only thing on the page that moves near the text. Pure strokes, no
      // fills, so it tints and inverts cleanly.
      hero: '/lottie/air-current.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'siq',
    name: 'سِيق',
    mood: 'ممرٌّ محفورٌ في الصخر، وفي آخره ضوء',
    lean: 'dark',
    free: true,
    built: true,
    // السِّيق is the narrow canyon you walk before the Treasury appears: rose
    // rock on both sides and a slot of light at the end. For a student it is
    // the passage rather than the arrival, which is the honest place to be.
    //
    // It is the bold one. Eight templates in, everything in the set was calm,
    // crafted or quiet, and a student who wants their page to feel strong had
    // no option. It is also the first to use the brand's own Petra rose as its
    // primary, and the first whose surfaces are cut INTO the ground rather
    // than laid on it.
    background: 'stone',
    glass: 'strong',
    motion: 'crisp',
    hero: 'gate',
    card: 'carved',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // The canyon itself: red walls, a gap of sky, birds crossing it. One
      // wide scene fixed to the viewport, under every card. 10 KB.
      background: '/lottie/canyon.lottie',
      backgroundFit: 'cover',
      // The hero mark: a carved gate drawn in rose line, with light fanning
      // out behind it. 4.6 KB, and already the template's own colour.
      hero: '/lottie/gate-sun.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'takwin',
    name: 'تَكوين',
    mood: 'أشكالٌ بسيطة، مرتّبةٌ عن قصد',
    lean: 'light',
    free: true,
    built: true,
    // تَكوين is the word an Arabic art school uses for a composition: the
    // arrangement of simple elements into one deliberate thing. That is
    // literally what a student's first page is — a dozen small pieces placed
    // on purpose — and it is the only template that says so in its layout.
    //
    // It is the graphic one. Nine templates in, everything was atmospheric:
    // weather, paper, sky, rock, air. This one has no scene at all, only flat
    // shapes, hard edges, a visible grid and two colours.
    background: 'grid',
    glass: 'default',
    motion: 'crisp',
    hero: 'blocks',
    card: 'block',
    order: 'A', // owner, 2026-10-04: one section order for every template
    // Owner, 2026-10-04: every template uses the same ordered section layout.
    layout: 'stack',
    media: {
      // Outlined forms drifting: the same vocabulary as the hero, hollow.
      // 2 KB.
      background: '/lottie/float-forms.lottie',
      // The hero mark: a diamond, a disc, a bar and a half-round stacked into
      // a column — the composition in miniature. 3 KB.
      hero: '/lottie/shape-totem.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'muheet',
    name: 'مُحيط',
    mood: 'قاعٌ هادئ، وضوءٌ ينسكب من الأعلى',
    lean: 'dark',
    free: true,
    built: true,
    // The owner's own idea, and the first template in the set that is a place
    // rather than a material or a mood: you are under the sea. Light comes
    // down from a surface you cannot see, a shoal crosses the middle water,
    // and a wreck has been settling on the bottom for a long time.
    //
    // For a student, the reading is the one the page is for: what is down
    // here is quiet and unfinished, and the light still reaches it.
    background: 'deep',
    glass: 'default',
    motion: 'drift',
    hero: 'porthole',
    card: 'pebble',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // A shoal crossing the middle water, tiled at three depths. 9 KB.
      background: '/lottie/shoal.lottie',
      // The hero: a jellyfish drifting behind the porthole glass. 20 KB, and
      // the only thing in the template with colour of its own.
      // No hero art any more: the whale is drawn (whale.tsx).
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'fayi',
    name: 'فَيء',
    mood: 'ضوء العصر، وظلٌّ يطول',
    lean: 'light',
    free: true,
    built: true,
    // فَيء is not any shade: it is the shadow that comes back in the afternoon
    // and lengthens as the day goes. The word exists because that shade is a
    // different thing from the morning's.
    //
    // It is the one template with no colour to speak of. Every other page in
    // the set is built on a hue; this one is built on a light SOURCE. There is
    // a lit side and a shaded side, every surface throws a long shadow away
    // from the same sun, and the only chromatic note is the violet that real
    // shadows take late in the day.
    background: 'shade',
    glass: 'default',
    motion: 'soft',
    hero: 'sunlit',
    card: 'cast',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // Leaf shadows drifting down the wall. Tinted to the shade colour, never
      // to green: what reaches this wall is the shadow, not the leaf. 26 KB.
      background: '/lottie/drift-leaves.lottie',
      // The frond doing the casting, in the shaded half of the hero — and it
      // throws a real drop-shadow of its own silhouette. 14 KB.
      hero: '/lottie/frond.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'himma',
    name: 'هِمّة',
    mood: 'اندفاعٌ وشغفٌ لا ينتظر الإذن',
    lean: 'light',
    free: true,
    built: true,
    // هِمّة is the word Arabs use about a young person with drive: زeal, high
    // aspiration, the thing someone has before they have a record. It is the
    // most on-message name in the set, because it is exactly what a student
    // with no experience brings.
    //
    // Twelve templates in, the whole set was elegant, atmospheric, crafted or
    // quiet. Nothing in it was LOUD. This is the loud one: a saturated crimson
    // on warm white, an amber stamp, and a hero whose art refuses to stay
    // inside the card.
    background: 'spark',
    glass: 'default',
    motion: 'rise',
    hero: 'breakout',
    card: 'ember',
    order: 'A',
    // Owner, 2026-10-04: every template uses the same ordered section layout.
    layout: 'stack',
    media: {
      // Embers drifting up the page, tinted to the crimson. 3 KB.
      background: '/lottie/embers.lottie',
      // The hero mark: a starburst that throws itself open and pulls back in,
      // over and over. It is the one thing on the page that breaks the card's
      // edge, and it is already the template's own crimson. 3 KB.
      hero: '/lottie/burst-star.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'mada',
    name: 'مَدى',
    mood: 'إشارةٌ هادئة تبلغ البعيد',
    lean: 'dark',
    free: true,
    built: true,
    // مَدى is range: the distance a signal actually reaches. It is what a
    // radar measures, and it is the thing a student is trying to extend when
    // they put a page on the internet at all.
    //
    // The first build of this was an instrument PANEL — a scan grid, a dotted
    // reticle and a stream of abstract data — and it failed for the same
    // reason the first نسيم did: a diagram is not a place. سِيق works because
    // you can stand in its doorway; مُحيط works because you are looking out of
    // its porthole.
    //
    // So مَدى got a structure you could actually climb: a transmitter mast.
    // The portrait stands at its foot and the range rings open from the lamp
    // at the top and run out across the card. That is what the word means —
    // how far the signal gets — and it is now something you can see rather
    // than something the palette merely implies.
    background: 'signal',
    glass: 'default',
    motion: 'crisp',
    hero: 'mast',
    card: 'ping',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    // No fetched art: the mast is drawn (components/templates/mast.tsx).
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'tesla',
    name: 'تسلا',
    mood: 'كهرباء صافية، وقوسٌ يقفز فوق الفراغ',
    lean: 'dark',
    free: true,
    built: true,
    // Named for Nikola Tesla — and for the unit, which is what the word means
    // outside the car company. The whole template is one idea taken all the
    // way: a page under voltage. Violet on a near-black that has a purple cast
    // to it, sparks in the air, card borders that go live under the pointer,
    // and a hero split into two plates with an arc jumping the gap between
    // them.
    background: 'volt',
    glass: 'default',
    motion: 'glow',
    hero: 'coil',
    card: 'live',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // No backdrop. This carried a tiled Lottie of static sparks and it cost
      // 2700ms of main thread per 5s of scrolling — more than everything else
      // on the page put together. With the coil arcing continuously and the
      // sky striking every few seconds, it was paying a fortune to add
      // glitter to a page that was already busy.
      // No hero Lottie: the arc that jumps the gap is drawn (components/
      // templates/storm.tsx). Every "lightning" in the free catalogue is a
      // cartoon bolt or a weather icon, and none of them looks like the
      // thing — the same call as مُحيط's wreck.
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'sakura',
    name: 'ساكورا',
    mood: 'زهر الكرز، وهدوءٌ فيه متّسع',
    lean: 'light',
    free: true,
    built: true,
    // The owner's pick. Sakura is not only the colour — it is the composition:
    // asymmetry, a great deal of empty space, and one branch placed off to a
    // corner. So this is the only hero in the set that is DELIBERATELY mostly
    // empty, with the content pushed to its lower start corner and the blossom
    // hanging in the space above it.
    //
    // The portrait becomes a hanko — the square seal a Japanese signature ends
    // with — in baby pink with the initials cut in plum. It is the one mark
    // that makes the page unmistakable at a glance.
    background: 'bloom',
    glass: 'default',
    motion: 'soft',
    hero: 'hanging',
    card: 'petal',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // No `background` here on purpose: the petals are DRAWN (petal-fall.tsx),
      // not fetched. The catalogue's petal animation looked right and cost 2.5
      // seconds of main thread per 5 seconds of scrolling; transforms cost
      // nothing. See the comment at the top of that file.

      // The owner's own pick: a full cherry branch, wood and leaves and
      // five-petal blossoms, hanging across the top of the hero. 72 KB, and
      // the only hero art in the set that carries raster images — which is
      // why it is lazy, paused offscreen and never fetched under reduced
      // motion, like every other LottieMark.
      hero: '/lottie/sakura-hero.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'naseem',
    name: 'نسيم',
    mood: 'هواءٌ ومتّسع',
    lean: 'light',
    free: true,
    built: true,
    // The last of the free tier, and the identity sheet had a problem: it
    // asked for a sky-blue wash with a #0369A1 accent, and by the time it came
    // to be built صقيع, رَفيف, مُحيط and مَدى had all taken pale-blue grounds.
    // A fifth would have been the weakest page in the set.
    //
    // So نسيم keeps the sky and gives up the wash. It is the ONLY template
    // whose page is a saturated colour rather than a near-white: an actual
    // blue sky, with the cards floating on it as white paper. That reads apart
    // from the other four in a gallery thumbnail, which is the real test.
    //
    // The first build of this failed, and the reason is worth keeping: it was
    // an ABSENCE — empty space, a gutter and three clouds — and an absence
    // does not make an identity. سِيق works because it is an arch you can walk
    // through with the portrait standing in it; مُحيط works because it is a
    // porthole with a wreck below it. Both are PLACES WITH A BODY.
    //
    // So نسيم got one. You cannot draw air, but you can draw the thing air
    // holds up: kites, with their strings running back down to the person
    // flying them. The portrait is at the bottom of that string. That is the
    // same physical relationship سِيق and مُحيط are built on.
    //
    // The THIRD build (2026-09-30) took the same lesson to the page itself,
    // after «naseem سيء للغاية»: the sky had been a flat gradient with three
    // radial-gradient smudges, and the hero a white card with kites stuck on
    // it. Now the sky is DRAWN (components/templates/sky.tsx): a sun or a
    // moon in the far corner, cumulus crossing, a flock going the other way,
    // hazy hills at the foot of the viewport, stars after dark — all SVG/CSS.
    // The hero has no card at all: the writing sits on the open sky and the
    // kite column holds the art at its top and the hand at its foot.
    background: 'breeze',
    glass: 'strong',
    motion: 'drift',
    hero: 'kite',
    card: 'slat',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // Three kites climbing, strings trailing. 7.8 KB, vector, 6 layers.
      hero: '/lottie/kites.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'mashrabiya',
    name: 'مَشرَبيّة',
    mood: 'خشبٌ محفور، وضوءٌ يتسلّل منه',
    lean: 'dark',
    free: true,
    built: true,
    // Built to the standard the owner set with سِيق and مُحيط: a place with a
    // body, and the portrait inside the structure rather than beside it.
    //
    // A mashrabiya is a screen of turned wooden spindles set into a window —
    // you sit behind it and look out, and the light that gets through arrives
    // cut into pieces. The portrait sits in an opening cut through the screen.
    // Lanterns hang beside it and they are the reason there is any light at
    // all, which is why they are the one piece of fetched art here.
    //
    // It is also the first warm-dark page in the set: every other dark
    // template is a cold one (night sky, deep water, near-black instruments).
    // This is a room at night with wood in it.
    background: 'lattice',
    glass: 'default',
    motion: 'glow',
    hero: 'screen',
    card: 'inlay',
    order: 'A',
    layout: 'stack',
    // No fetched art. The hanging lanterns the owner rejected were the only
    // thing here that was ever fetched — lanterns are Ramadan decoration and
    // this template is architecture. What replaced them is a شمسة, the
    // eight-fold rosette at the centre of a carved Mamluk panel, and the
    // catalogue's rosettes are all LOADERS: they draw and erase themselves on
    // a loop. A rosette in a room is carved and permanent, so it is
    // constructed from geometry in mashrabiya.tsx instead.
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'newyork',
    name: 'نيويورك',
    mood: 'أبراجٌ وأضواءٌ لا تنام',
    lean: 'dark',
    free: true,
    built: true,
    // The owner's pick, and the brief was "all lights, towers".
    //
    // The object is a tower at night and the person is ONE LIT WINDOW in it —
    // which is the truest thing about that city and, usefully, exactly the
    // relationship سِيق and مُحيط are built on: the portrait is inside the
    // structure, not next to a picture of it.
    //
    // The facade is drawn (components/templates/tower.tsx) because every city
    // animation in the free catalogue is daytime flat illustration and none of
    // them has a lit window in it. The fetched art is the far skyline only,
    // which is stroke-only line work and takes the neon cleanly.
    background: 'city',
    glass: 'default',
    motion: 'crisp',
    hero: 'window',
    card: 'marquee',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // The owner's pick (LottieFiles 33627): a line-art cityscape that runs
      // along the foot of the hero at full width, behind the facade. Stroke-
      // only, so one filter carries it to the page's amber.
      hero: '/lottie/cityline.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'alam',
    name: 'العالم',
    mood: 'خريطة العالم، وأنت نقطةٌ عليها',
    lean: 'light',
    free: true,
    built: true,
    // The owner's pick: the world map and the globe.
    //
    // Object and person, the test every template here is built to: the object
    // is the world, and the person is A PIN STUCK IN IT. Not a portrait beside
    // a map — a marker planted on it, with the ring still going out from where
    // it landed. For a student putting a page on the internet that is the
    // whole point of doing it, said in one image.
    //
    // The page under it is an atlas sheet: oat paper ruled with a faint
    // graticule, the lines of latitude and longitude a map is built on.
    background: 'atlas',
    glass: 'default',
    motion: 'soft',
    hero: 'pin',
    card: 'legend',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // The world is the PAGE, not a picture inside the hero. It started in
      // the card and that was the wrong place: the rest of the page was left
      // with a bare grid on it, and the pin read as standing on a decoration
      // rather than on the world. Behind everything, with the cards thinned so
      // it shows through them, the pin is planted on the page itself.
      background: '/lottie/worldmap.lottie',
      backgroundFit: 'cover',
      // The earth turning, in the corner of the hero. It replaced a globe of
      // bare meridians that read as a wireframe rather than as a planet.
      // 22 KB, complete at every frame, and already drawn in almost exactly
      // this template's mint.
      heroCorner: '/lottie/earth.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'fann',
    name: 'فن',
    mood: 'قاعة عرض، وأنت أوّل لوحةٍ فيها',
    lean: 'light',
    free: true,
    built: true,
    // Third build. The first was a STAGE — curtains and a spotlight — and a
    // theatre is where art is performed, not art. The second was bold
    // watercolour washes, and it came out as soft pastel blobs: the page every
    // gradient generator makes, which is the opposite of bold.
    //
    // The object here is a GALLERY, and the person is the first work hung in
    // it: the portrait in a mount and a frame with a museum label under it
    // giving the name, the medium and the year — which is exactly what a CV
    // is. The other works on the wall are where the colour lives, so the
    // palette can be as loud as it likes without the page turning to mush.
    background: 'gallery',
    glass: 'default',
    motion: 'soft',
    hero: 'frame',
    card: 'poster',
    order: 'A',
    layout: 'stack',
    media: {
      // An abstract canvas whose shapes keep rearranging. 3 KB, whole at every
      // frame, and hung three times at three sizes in three pigments — the
      // other works in the room.
      hero: '/lottie/canvas.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'majlis',
    name: 'مَجلِس',
    mood: 'طاولة اجتماع، وأنت على رأسها',
    lean: 'light',
    free: true,
    built: true,
    // For a freelancer, at the owner's direction — and the body they named was
    // the meeting.
    //
    // The catalogue is full of meeting illustrations and not one is usable,
    // for the reason that keeps recurring: they already contain people. Put a
    // portrait beside a drawing of four strangers around a table and the
    // portrait is a fifth stranger. The only way the person can be AT the
    // table is to draw the table — so it is drawn, seen from above, with the
    // head seat left empty for them and the other seats belonging to whoever
    // they are meeting. On a freelancer's page that is the client.
    //
    // The one fetched thing is the handshake on the table, because that is
    // what the meeting is for.
    //
    // Second pass (2026-09-30, «زبطو ودقق بالباك قراوند واعطيه جماليات»): the
    // page was a flat grey with a grid nobody could see, and the table a grey
    // ellipse with blobs for chairs. Now the ROOM is drawn on the page —
    // afternoon sun through the blinds of a window in the far corner, laid as
    // soft bands fixed to the viewport (city glow through the same blinds at
    // night) — and the table is furniture: walnut with a lit rim on a floor
    // shadow, chairs with backs, a laptop, pads, cups, a folder, a phone. The
    // head of a table is its short END, so the portrait sits there.
    background: 'boardroom',
    glass: 'default',
    motion: 'crisp',
    hero: 'table',
    card: 'brief',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    media: {
      // A handshake, closing. 7 KB, and whole at every frame — checked, after
      // three catalogue "animations" in this project turned out to be loaders
      // or screen wipes.
      hero: '/lottie/handshake.lottie',
    },
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'iman',
    name: 'إيمان',
    mood: 'نورٌ في القلب لا ينطفئ',
    lean: 'dark',
    free: true,
    built: true,
    // The owner named it, and after a first build as a mosque asked for faith
    // as a thing of the SOUL and the HEART, not of buildings (2026-10-01):
    // «خليه إيمان يرمز لاشي بالروح وبالقلب مش مساجد». So the body is light.
    //
    // The hero is a HEART OF LIGHT that beats — two pulses then rest, the
    // rhythm of a heart — with a ring of light leaving it on every beat, fine
    // rays turning around it, motes drifting up into it, and the portrait at
    // its centre: the light is the person's own. The page is a quiet dark
    // with veils of soft light drifting through it, a column of light rising
    // from its foot, motes rising toward it the way a prayer is said to
    // rise, and stars. Cards carry a single point of light in their corner.
    //
    // Violet-indigo night with a warm candle light; a pearl-lilac dusk by
    // day. Amiri for the display face.
    background: 'soul',
    glass: 'default',
    motion: 'glow',
    hero: 'heart',
    card: 'halo',
    order: 'A', // owner, 2026-10-04: one section order for every template
    layout: 'stack',
    // Nothing fetched: the light is drawn (components/templates/soul.tsx).
    fonts: { display: 'amiri', body: 'plex-arabic' },
  },
  {
    id: 'zibaq',
    name: 'زِئبق',
    mood: 'معدنٌ سائل، يتشكّل ولا ينكسر',
    lean: 'light',
    free: false,
    built: true,
    // Template 24 (2026-10-01). The owner asked for two templates that are
    // different, eye-catching, with strange names. This one is a MATERIAL,
    // not a place: mercury, the metal that is a liquid. A studio of chrome
    // droplets with an oil-slick film; the hero is a living drop under a goo
    // filter whose satellites swell out, pinch off and fall back in, with the
    // portrait at its centre in a turning ring of iridescence. Chrome-bezel
    // cards with a sheen on hover. Drawn: components/templates/mercury.tsx.
    background: 'mercury',
    glass: 'default',
    motion: 'drift',
    hero: 'droplet',
    card: 'chrome',
    order: 'A',
    layout: 'stack',
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'cassette',
    name: 'كاسيت',
    mood: 'ليلةٌ من الثمانينات، وشريطٌ لا يتوقّف',
    lean: 'dark',
    free: false,
    built: true,
    // Template 25 (2026-10-01). Synthwave: a striped neon sun sinking behind
    // wireframe mountains, a grid floor running at the viewer for ever, stars;
    // a pastel vaporwave dusk by day. The hero is a CASSETTE with the name on
    // its sunset label, reels turning, an equaliser bouncing, and the
    // portrait stuck on it like a sticker. VHS cards: a split neon edge,
    // scanlines, a tracking bar on hover. Drawn: components/templates/cassette.tsx.
    background: 'synth',
    glass: 'default',
    motion: 'glow',
    hero: 'tape',
    card: 'vhs',
    order: 'A', // owner, 2026-10-04: one section order for every template
    // Owner, 2026-10-04: every template uses the same ordered section layout.
    layout: 'stack',
    fonts: { display: 'almarai', body: 'plex-arabic' },
  },
  {
    id: 'bareed',
    name: 'بريد',
    mood: 'رسالة على ورق عاجي، تحمل صورتك مكان الطابع',
    lean: 'light',
    free: false,
    built: true,
    background: 'stationery',
    glass: 'subtle',
    motion: 'editorial',
    hero: 'postcard',
    card: 'envelope',
    order: 'A',
    layout: 'stack',
    fonts: { display: 'amiri', body: 'plex-arabic' },
  },
  {
    id: 'mizwa',
    name: 'مِزواة',
    mood: 'طائر من ورق الشمس، يختبئ بين طيّاته ثعلب',
    lean: 'dark',
    free: false,
    built: true,
    background: 'crease',
    glass: 'subtle',
    motion: 'crisp',
    hero: 'origami',
    card: 'pleat',
    order: 'A',
    layout: 'stack',
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
  {
    id: 'fadaa',
    name: 'فضاء',
    mood: 'رحلة بين المجرّات، لكلّ محطّة فيها كوكب',
    lean: 'dark',
    free: false,
    built: true,
    background: 'galaxy',
    glass: 'subtle',
    motion: 'soft',
    hero: 'observatory',
    card: 'exposure',
    order: 'A',
    layout: 'stack',
    fonts: { display: 'cairo', body: 'plex-arabic' },
  },
]

/* ── The remaining 23 identities (Phase 5) ───────────────────────────────────
   Listed so the gallery shows the full range of moods honestly, each marked as
   not yet built. Full identity sheets live in design-system/nuqush/templates.md.
   ────────────────────────────────────────────────────────────────────────── */

export type PlannedTemplate = { id: string; name: string; mood: string; lean: 'light' | 'dark'; free: boolean }

export const PLANNED: PlannedTemplate[] = [
  { id: 'nada', name: 'ندى', mood: 'نقاط صباح خضراء', lean: 'light', free: false },
  { id: 'sarab', name: 'سراب', mood: 'حرارة رمل بعيد', lean: 'light', free: false },
  { id: 'hams', name: 'همس', mood: 'هادئ لدرجة الهمس', lean: 'light', free: false },
  { id: 'shafaq', name: 'شفق', mood: 'آخر ضوء بنفسجي', lean: 'dark', free: false },
  { id: 'ghasaq', name: 'غسق', mood: 'جمر تحت رماد', lean: 'dark', free: false },
  { id: 'rathath', name: 'رذاذ', mood: 'مطر خفيف على زجاج', lean: 'light', free: false },
  { id: 'dabab', name: 'ضباب', mood: 'طبقات بيضاء ناعمة', lean: 'light', free: false },
  { id: 'zabad', name: 'زبد', mood: 'رغوة بحر', lean: 'light', free: false },
  { id: 'lulu', name: 'لؤلؤ', mood: 'لمعة صدفة', lean: 'light', free: false },
  { id: 'aqeeq', name: 'عقيق', mood: 'حجر أحمر بخطوط ذهب', lean: 'dark', free: false },
  { id: 'fayrouz', name: 'فيروز', mood: 'لون البتراء والبحر', lean: 'light', free: false },
  { id: 'yaqout', name: 'ياقوت', mood: 'أحمر عميق فخم', lean: 'dark', free: false },
  { id: 'kahraman', name: 'كهرمان', mood: 'دفء ذهبي', lean: 'dark', free: false },
  { id: 'marjan', name: 'مرجان', mood: 'مرح دافئ', lean: 'light', free: false },
  { id: 'naseem', name: 'نسيم', mood: 'هواء وفراغ', lean: 'light', free: true },
  { id: 'zilal', name: 'ظلال', mood: 'رمادي هادئ، بلا لون', lean: 'dark', free: false },
  { id: 'wameed', name: 'وميض', mood: 'ومضة سماوية', lean: 'dark', free: false },
  { id: 'sadeem', name: 'سديم', mood: 'فضاء بعيد', lean: 'dark', free: false },
  { id: 'bareeq', name: 'بريق', mood: 'غبار ذهب على عاج', lean: 'light', free: false },
  { id: 'raml', name: 'رمل', mood: 'كثبان دافئة', lean: 'light', free: false },
  { id: 'sahab', name: 'سحاب', mood: 'غيم أبيض على أزرق', lean: 'light', free: false },
  { id: 'sada', name: 'صدى', mood: 'حلقات حبر متّسعة', lean: 'light', free: false },
  { id: 'thalj', name: 'ثلج', mood: 'أبيض ناصع بظلّ أزرق', lean: 'light', free: false },
]

export const TOTAL_TEMPLATES = TEMPLATES.length + PLANNED.length // 28

export function getTemplate(id: string): Template {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]
}

/* ── English names and moods ───────────────────────────────────────────────
   The registry's `name` and `mood` are Arabic, the source language. The site
   chrome (landing, gallery, previews) switches language, so each template
   needs an English face too (2026-10-04: the gallery showed Arabic names in
   an English, left-to-right page). Names are what an English reader would
   call the template, not a transliteration.
   ────────────────────────────────────────────────────────────────────────── */

const EN: Record<string, { name: string; mood: string }> = {
  fadaa: { name: 'Space', mood: 'A journey through spiral galaxies, with a planet at every stop' },
  mizwa: { name: 'Fold', mood: 'A sunlit paper bird with a fox hidden in its folds' },
  bareed: { name: 'Postcard', mood: 'A note on ivory paper, with your portrait on the stamp' },
  saqee: { name: 'Frost', mood: 'Clean, clear cold, with nothing crowded' },
  ballour: { name: 'Crystal', mood: 'A many-coloured sparkle, full of life' },
  fajr: { name: 'Dawn', mood: 'First light, from the dark into warmth' },
  hibr: { name: 'Ink', mood: 'Black ink on paper, and your words are the hero' },
  waraqa: { name: 'Paper', mood: 'Paper and ink, without the noise' },
  badira: { name: 'Sprout', mood: 'The first green shoot, and you at the beginning' },
  thurayya: { name: 'Pleiades', mood: 'Many small stars, shining together' },
  rafif: { name: 'Flutter', mood: 'A light flutter of air, with room for everything' },
  siq: { name: 'The Siq', mood: 'A passage carved in rock, with light at its end' },
  takwin: { name: 'Composition', mood: 'Simple shapes, arranged with intent' },
  muheet: { name: 'Ocean', mood: 'A calm deep, with light falling from above' },
  fayi: { name: 'Shade', mood: 'Afternoon light, and a lengthening shadow' },
  himma: { name: 'Drive', mood: 'Drive and passion that wait for no one' },
  mada: { name: 'Range', mood: 'A quiet signal that reaches far' },
  tesla: { name: 'Tesla', mood: 'Pure electricity, an arc leaping the gap' },
  sakura: { name: 'Sakura', mood: 'Cherry blossom, and a calm with room in it' },
  naseem: { name: 'Breeze', mood: 'Air and open space' },
  mashrabiya: { name: 'Mashrabiya', mood: 'Carved wood, with light seeping through' },
  newyork: { name: 'New York', mood: 'Towers and lights that never sleep' },
  alam: { name: 'World', mood: 'The map of the world, and you a point on it' },
  fann: { name: 'Art', mood: 'A gallery, and you its first painting' },
  majlis: { name: 'Majlis', mood: 'A meeting table, and you at its head' },
  iman: { name: 'Faith', mood: 'A light in the heart that never goes out' },
  zibaq: { name: 'Mercury', mood: 'Liquid metal that takes any shape and never breaks' },
  cassette: { name: 'Cassette', mood: 'An eighties night, and a tape that never stops' },
}

/** The template's name in the reader's language (Arabic is the fallback). */
export function templateName(t: Template, lang: 'ar' | 'en'): string {
  return lang === 'en' ? (EN[t.id]?.name ?? t.name) : t.name
}

/** The template's one-line mood in the reader's language. */
export function templateMood(t: Template, lang: 'ar' | 'en'): string {
  return lang === 'en' ? (EN[t.id]?.mood ?? t.mood) : t.mood
}
