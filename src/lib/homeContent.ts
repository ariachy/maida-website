/**
 * Homepage content: one place for every text and photo of the homepage.
 *
 * How it works
 * - Each text has a standard version here, in English and Portuguese.
 * - The admin panel (Content → Homepage) saves changes into the locale files
 *   (src/data/locales/en.json and pt.json) under the same section and key.
 *   A saved text wins; an empty or missing one falls back to the standard text here.
 * - Photos work the same way: the standard files live in /public/images/home and
 *   /public/images/home-hero. A photo uploaded in the admin gets a new, unique file
 *   name (browsers keep images for a year, so a changed photo must have a new name)
 *   and its path is saved under `homePhotos.<slot>` in both locale files.
 *
 * This file is plain data: it is used by the homepage (server and client components)
 * and by the admin editor, so it must not import anything server-only.
 *
 * In texts, *stars* mark the word shown in italics and colour, e.g. "the *records* come out".
 */

export type HomeLang = 'en' | 'pt';

type Texts = Record<string, Record<string, string>>;

export const HOME_DEFAULTS: Record<HomeLang, Texts> = {
  en: {
    hero: {
      badge: 'Restaurant-bar',
      location: 'Cais do Sodré, Lisboa',
      people: 'people,',
      plates: 'plates,',
      playlists: 'playlists.',
      peopleLabel: 'Our story',
      platesLabel: 'The menu',
      playlistsLabel: 'Maída Sessions',
      reserve: 'Reserve a table',
      hoursLine: 'Wednesday to Sunday · from 18:00',
      addressLine: 'Rua da Boavista 66, Lisboa',
    },
    homeIntro: {
      eyebrow: 'Mediterranean flavours, Lebanese soul',
      sentence:
        'Plates made to share, cocktails with a Mediterranean twist, and *records* once the night warms up. All around one table, in the heart of Cais do Sodré.',
      storyLink: 'Our story',
      hours1: 'Wednesday to Sunday from 18:00',
      hours2: 'Friday and Saturday until 02:00',
    },
    homePlates: {
      eyebrow: 'From the kitchen',
      title: 'Plates, made to share.',
      menuLink: 'See the full menu',
      dish1Tag: 'House specialty',
      dish1Name: 'Feta brûlée',
      dish1Text: 'Creamy feta, mild chili and a sugar crust, torched to order.',
      dish2Tag: 'House specialty',
      dish2Name: 'Shish barak',
      dish2Text: 'Crispy beef dumplings, garlicky yogurt, roasted almonds.',
      dish3Tag: '',
      dish3Name: 'Kebab pistachio',
      dish3Text: 'Pan-seared kebab, pistachio, pomegranate molasses, hummus.',
    },
    homeBar: {
      eyebrow: 'From the bar',
      title: 'The Mediterranean, *in a glass.*',
      text: 'Signature cocktails built on Mediterranean and Lebanese flavours, the classics made properly, and arak, wine and herbal teas for the rest of the night.',
      row1Label: 'Signatures',
      row1Text: 'Warda, Soraya, Fattoush on the Rocks',
      row2Label: 'Classics',
      row2Text: 'Negroni, Espresso Martini, Margarita',
      link: 'See the drinks',
    },
    homeSessions: {
      eyebrow: 'Maída Sessions · Friday and Saturday',
      title: 'When the plates clear, the *records* come out.',
      text: 'On Fridays and Saturdays a DJ takes over the room. Come for dinner, stay for the music.',
      time1: '18:00',
      label1: 'Open',
      time2: '21:00',
      label2: 'DJ warms up',
      time3: '23:00',
      label3: 'Party mode',
      time4: '02:00',
      label4: 'Closing',
      button: 'Reserve a table',
      link: 'Maída Sessions',
    },
    homeFind: {
      eyebrow: 'Visit',
      title: 'Find us in Cais do Sodré.',
      address: 'Rua da Boavista 66, 1200-068 Lisboa',
      directions: 'Directions',
      row1Days: 'Wednesday, Thursday, Sunday',
      row1Hours: '18:00 – 23:30',
      row2Days: 'Friday, Saturday',
      row2Hours: '18:00 – 02:00',
      row3Days: 'Monday, Tuesday',
      row3Hours: 'Closed',
      kitchenNote: 'Kitchen closes 23:00, and 23:30 on Friday and Saturday.',
      button: 'Reserve a table',
      whatsapp: 'WhatsApp',
      groupsLead: 'A table for 12 or more?',
      groupsCta: 'Groups and events',
    },
  },
  pt: {
    hero: {
      badge: 'Restaurante-bar',
      location: 'Cais do Sodré, Lisboa',
      people: 'pessoas,',
      plates: 'pratos,',
      playlists: 'playlists.',
      peopleLabel: 'A nossa história',
      platesLabel: 'O menu',
      playlistsLabel: 'Maída Sessions',
      reserve: 'Reservar mesa',
      hoursLine: 'Quarta a domingo · a partir das 18:00',
      addressLine: 'Rua da Boavista 66, Lisboa',
    },
    homeIntro: {
      eyebrow: 'Sabores mediterrânicos, alma libanesa',
      sentence:
        'Pratos para partilhar, cocktails com um toque mediterrânico e *discos* quando a noite aquece. Tudo à volta de uma mesa, no coração do Cais do Sodré.',
      storyLink: 'A nossa história',
      hours1: 'Quarta a domingo, a partir das 18:00',
      hours2: 'Sexta e sábado até às 02:00',
    },
    homePlates: {
      eyebrow: 'Da cozinha',
      title: 'Pratos para partilhar.',
      menuLink: 'Ver o menu completo',
      dish1Tag: 'Especialidade da casa',
      dish1Name: 'Feta brûlée',
      dish1Text: 'Feta cremoso, malagueta suave e crosta de açúcar, maçaricado na hora.',
      dish2Tag: 'Especialidade da casa',
      dish2Name: 'Shish barak',
      dish2Text: 'Dumplings de carne de vaca crocantes, iogurte com alho, amêndoa torrada.',
      dish3Tag: '',
      dish3Name: 'Kebab pistachio',
      dish3Text: 'Kebab selado na frigideira, pistácio, melaço de romã, hummus.',
    },
    homeBar: {
      eyebrow: 'Do bar',
      title: 'O Mediterrâneo, *num copo.*',
      text: 'Cocktails de assinatura com sabores mediterrânicos e libaneses, os clássicos bem feitos, e arak, vinho e infusões para o resto da noite.',
      row1Label: 'Assinaturas',
      row1Text: 'Warda, Soraya, Fattoush on the Rocks',
      row2Label: 'Clássicos',
      row2Text: 'Negroni, Espresso Martini, Margarita',
      link: 'Ver as bebidas',
    },
    homeSessions: {
      eyebrow: 'Maída Sessions · Sexta e sábado',
      title: 'Quando os pratos saem, entram os *discos*.',
      text: 'Às sextas e aos sábados, um DJ toma conta da sala. Venha jantar e fique pela música.',
      time1: '18:00',
      label1: 'Abertura',
      time2: '21:00',
      label2: 'DJ aquece',
      time3: '23:00',
      label3: 'Modo festa',
      time4: '02:00',
      label4: 'Fecho',
      button: 'Reservar mesa',
      link: 'Maída Sessions',
    },
    homeFind: {
      eyebrow: 'Visite-nos',
      title: 'Estamos no Cais do Sodré.',
      address: 'Rua da Boavista 66, 1200-068 Lisboa',
      directions: 'Como chegar',
      row1Days: 'Quarta, quinta, domingo',
      row1Hours: '18:00 – 23:30',
      row2Days: 'Sexta, sábado',
      row2Hours: '18:00 – 02:00',
      row3Days: 'Segunda, terça',
      row3Hours: 'Fechado',
      kitchenNote: 'A cozinha fecha às 23:00, e às 23:30 à sexta e ao sábado.',
      button: 'Reservar mesa',
      whatsapp: 'WhatsApp',
      groupsLead: 'Mesa para 12 ou mais?',
      groupsCta: 'Grupos e eventos',
    },
  },
};

/** A text of the homepage: the saved one if there is one, otherwise the standard one. */
export function homeText(translations: any, lang: HomeLang, section: string, key: string): string {
  const saved = translations?.[section]?.[key];
  if (typeof saved === 'string' && saved.trim()) return saved;
  return HOME_DEFAULTS[lang]?.[section]?.[key] ?? '';
}

/** Shorthand for one section: const t = homeSection(translations, lang, 'homeBar'); t('title') */
export function homeSection(translations: any, lang: HomeLang, section: string) {
  return (key: string) => homeText(translations, lang, section, key);
}

// ─────────────────────────────── Photos ───────────────────────────────

export interface HomePhotoSlot {
  /** Standard photo, shipped with the site */
  src: string;
  /** Which part of the standard photo stays in view when it is cropped */
  pos?: string;
  alt: Record<HomeLang, string>;
  /** For the admin panel */
  label: string;
  hint: string;
}

export const HOME_PHOTOS: Record<string, HomePhotoSlot> = {
  heroPhonePeople: {
    src: '/images/home-hero/phone-people.webp',
    pos: '50% 60%',
    alt: { en: 'Guests outside Maída at night', pt: 'Clientes à porta da Maída à noite' },
    label: 'Phone: "people" photo',
    hint: 'Shown full screen on phones. An upright (portrait) photo works best.',
  },
  heroOpening: {
    src: '/images/home-hero/computer-candles.webp',
    pos: '50% 50%',
    alt: { en: 'Inside Maída in the evening', pt: 'O interior da Maída ao fim do dia' },
    label: 'Computer: opening photo',
    hint: 'The first photo on computers. A wide (landscape) photo, at least 1800 pixels wide.',
  },
  heroPeople: {
    src: '/images/home-hero/computer-people.webp',
    pos: '50% 50%',
    alt: { en: 'Guests at Maída', pt: 'Clientes na Maída' },
    label: 'Computer: "people" photo',
    hint: 'Shown on computers for "people". A wide (landscape) photo.',
  },
  heroPlates: {
    src: '/images/home-hero/computer-plates.webp',
    pos: '50% 52%',
    alt: { en: 'Dishes and cocktails on a table at Maída', pt: 'Pratos e cocktails numa mesa da Maída' },
    label: '"plates" photo (phone and computer)',
    hint: 'Shown for "plates" on both phones and computers.',
  },
  heroPlaylists: {
    src: '/images/home-hero/computer-playlists.webp',
    pos: '42% 40%',
    alt: { en: 'A DJ playing records at Maída', pt: 'Um DJ a passar discos na Maída' },
    label: '"playlists" photo (phone and computer)',
    hint: 'Shown for "playlists" on both phones and computers.',
  },
  dish1: {
    src: '/images/home/plates-feta.webp',
    pos: '50% 35%',
    alt: { en: 'Feta brûlée being torched to order', pt: 'Feta brûlée a ser maçaricado na hora' },
    label: 'Dish 1 photo (the large one)',
    hint: 'The large photo of the plates section. Only dishes that are on the current menu.',
  },
  dish2: {
    src: '/images/home/plates-shish-barak.webp',
    pos: '50% 50%',
    alt: { en: 'Shish barak dumplings over garlicky yogurt', pt: 'Shish barak sobre iogurte com alho' },
    label: 'Dish 2 photo',
    hint: 'Only dishes that are on the current menu.',
  },
  dish3: {
    src: '/images/home/plates-kebab.webp',
    pos: '50% 50%',
    alt: { en: 'Kebab pistachio over hummus', pt: 'Kebab pistachio sobre hummus' },
    label: 'Dish 3 photo',
    hint: 'Only dishes that are on the current menu.',
  },
  bar: {
    src: '/images/home/bar-pour.webp',
    pos: '50% 35%',
    alt: { en: 'A bartender pouring a cocktail at Maída', pt: 'Um bartender a preparar um cocktail na Maída' },
    label: 'Bar photo',
    hint: 'An upright (portrait) photo works best.',
  },
  sessions: {
    src: '/images/home/sessions-turntable.webp',
    pos: '50% 58%',
    alt: { en: 'A record playing at Maída, guests at their tables behind', pt: 'Um disco a tocar na Maída, com clientes às mesas atrás' },
    label: 'Maída Sessions photo',
    hint: 'An upright (portrait) photo works best.',
  },
};

/** Where admin-uploaded homepage photos are served from (see app/home-media/[file]/route.ts) */
export const HOME_MEDIA_PREFIX = '/home-media/';

/**
 * The photo for a slot: the one chosen in the admin if there is one, otherwise the standard one.
 * A chosen photo is centred, because the standard crop position only suits the standard photo.
 */
export function homePhoto(translations: any, slot: string, lang: HomeLang = 'en') {
  const def = HOME_PHOTOS[slot];
  const saved = translations?.homePhotos?.[slot];
  const custom =
    typeof saved === 'string' && (saved.startsWith(HOME_MEDIA_PREFIX) || saved.startsWith('/images/')) && !saved.includes('..');
  return {
    src: custom ? (saved as string) : def.src,
    pos: custom ? '50% 50%' : def.pos || '50% 50%',
    alt: def.alt[lang],
    isDefault: !custom,
  };
}

// ─────────────────────── Admin editor layout ───────────────────────

export interface HomeAdminField {
  section: string;
  key: string;
  label: string;
  description: string;
  multiline?: boolean;
}

export interface HomeAdminSection {
  id: string;
  label: string;
  description: string;
  intro: string;
  fields: HomeAdminField[];
  photos: string[];
}

const f = (section: string, key: string, label: string, description: string, multiline = false): HomeAdminField => ({
  section,
  key,
  label,
  description,
  multiline,
});

export const HOME_ADMIN_SECTIONS: HomeAdminSection[] = [
  {
    id: 'hero',
    label: '1. First screen',
    description: 'people, plates, playlists',
    intro: 'The first thing visitors see. On phones the three words take turns with their photos; on computers the photos change slowly.',
    fields: [
      f('hero', 'badge', 'Small line above', 'For example: Restaurant-bar'),
      f('hero', 'location', 'Place', 'Shown next to or under the small line. On phones it opens Google Maps.'),
      f('hero', 'people', 'Word 1', 'Leads to the Story page. Keep the comma.'),
      f('hero', 'peopleLabel', 'Word 1: page name', 'The small link under the word.'),
      f('hero', 'plates', 'Word 2', 'Leads to the Menu page. Keep the comma.'),
      f('hero', 'platesLabel', 'Word 2: page name', 'The small link under the word.'),
      f('hero', 'playlists', 'Word 3', 'Leads to the Maída Sessions page. Keep the full stop.'),
      f('hero', 'playlistsLabel', 'Word 3: page name', 'The small link under the word.'),
      f('hero', 'reserve', 'Button (computer)', 'On phones the button uses the site-wide "Book a table" text.'),
      f('hero', 'hoursLine', 'Opening line (computer, bottom left)', 'For example: Wednesday to Sunday · from 18:00'),
      f('hero', 'addressLine', 'Address line (computer, bottom right)', 'Opens Google Maps.'),
    ],
    photos: ['heroPhonePeople', 'heroOpening', 'heroPeople', 'heroPlates', 'heroPlaylists'],
  },
  {
    id: 'homeIntro',
    label: '2. One sentence',
    description: 'Who Maída is',
    intro: 'One sentence about Maída, right under the first screen.',
    fields: [
      f('homeIntro', 'eyebrow', 'Small line above', 'For example: Mediterranean flavours, Lebanese soul'),
      f('homeIntro', 'sentence', 'The sentence', 'Put *stars* around the word to show in italics and colour, for example *records*.', true),
      f('homeIntro', 'storyLink', 'Link to the Story page (computer)', 'For example: Our story'),
      f('homeIntro', 'hours1', 'Opening days (phone)', 'First line under the sentence on phones.'),
      f('homeIntro', 'hours2', 'Late nights (phone)', 'Second line under the sentence on phones.'),
    ],
    photos: [],
  },
  {
    id: 'homePlates',
    label: '3. Plates',
    description: 'Three dishes',
    intro: 'Three dishes from the current menu. Never show a dish that is no longer served.',
    fields: [
      f('homePlates', 'eyebrow', 'Small line above', 'For example: From the kitchen'),
      f('homePlates', 'title', 'Title', 'For example: Plates, made to share.'),
      f('homePlates', 'menuLink', 'Link to the menu', 'For example: See the full menu'),
      f('homePlates', 'dish1Tag', 'Dish 1: small tag', 'For example: House specialty. Type a single dash (-) to show no tag.'),
      f('homePlates', 'dish1Name', 'Dish 1: name', 'The large photo.'),
      f('homePlates', 'dish1Text', 'Dish 1: description', 'One short line.'),
      f('homePlates', 'dish2Tag', 'Dish 2: small tag', 'Shown on phones. Type a single dash (-) to show no tag.'),
      f('homePlates', 'dish2Name', 'Dish 2: name', ''),
      f('homePlates', 'dish2Text', 'Dish 2: description', 'Shown on computers.'),
      f('homePlates', 'dish3Tag', 'Dish 3: small tag', 'Shown on phones. Leave empty for no tag.'),
      f('homePlates', 'dish3Name', 'Dish 3: name', ''),
      f('homePlates', 'dish3Text', 'Dish 3: description', 'Shown on computers.'),
    ],
    photos: ['dish1', 'dish2', 'dish3'],
  },
  {
    id: 'homeBar',
    label: '4. The bar',
    description: 'Cocktails and drinks',
    intro: 'The drinks section, on the dark green background.',
    fields: [
      f('homeBar', 'eyebrow', 'Small line above', 'For example: From the bar'),
      f('homeBar', 'title', 'Title', 'Put *stars* around the words to show in italics.'),
      f('homeBar', 'text', 'Text', 'Two or three lines.', true),
      f('homeBar', 'row1Label', 'List row 1: label (computer)', 'For example: Signatures'),
      f('homeBar', 'row1Text', 'List row 1: drinks (computer)', 'Only drinks that are on the current menu.'),
      f('homeBar', 'row2Label', 'List row 2: label (computer)', 'For example: Classics'),
      f('homeBar', 'row2Text', 'List row 2: drinks (computer)', 'Only drinks that are on the current menu.'),
      f('homeBar', 'link', 'Link to the drinks menu', 'For example: See the drinks'),
    ],
    photos: ['bar'],
  },
  {
    id: 'homeSessions',
    label: '5. Maída Sessions',
    description: 'Music on Friday and Saturday',
    intro: 'The music section, with the timeline of the evening.',
    fields: [
      f('homeSessions', 'eyebrow', 'Small line above', 'For example: Maída Sessions · Friday and Saturday'),
      f('homeSessions', 'title', 'Title', 'Put *stars* around the word to show in italics and colour.'),
      f('homeSessions', 'text', 'Text', 'One or two lines.', true),
      f('homeSessions', 'time1', 'Timeline 1: time', ''),
      f('homeSessions', 'label1', 'Timeline 1: what happens', 'For example: Open'),
      f('homeSessions', 'time2', 'Timeline 2: time', ''),
      f('homeSessions', 'label2', 'Timeline 2: what happens', 'For example: DJ warms up'),
      f('homeSessions', 'time3', 'Timeline 3: time (highlighted)', ''),
      f('homeSessions', 'label3', 'Timeline 3: what happens', 'For example: Party mode'),
      f('homeSessions', 'time4', 'Timeline 4: time', ''),
      f('homeSessions', 'label4', 'Timeline 4: what happens', 'For example: Closing'),
      f('homeSessions', 'button', 'Button (computer)', 'On phones the button uses the site-wide "Book a table" text.'),
      f('homeSessions', 'link', 'Link to the Maída Sessions page', ''),
    ],
    photos: ['sessions'],
  },
  {
    id: 'homeFind',
    label: '6. Find us',
    description: 'Address, hours, booking',
    intro: 'Address, opening hours, the booking button and the line for groups. The map is the live Google map.',
    fields: [
      f('homeFind', 'eyebrow', 'Small line above', 'For example: Visit'),
      f('homeFind', 'title', 'Title', 'For example: Find us in Cais do Sodré.'),
      f('homeFind', 'address', 'Address', ''),
      f('homeFind', 'directions', 'Directions link', 'Opens Google Maps.'),
      f('homeFind', 'row1Days', 'Hours row 1: days', ''),
      f('homeFind', 'row1Hours', 'Hours row 1: hours', ''),
      f('homeFind', 'row2Days', 'Hours row 2: days', ''),
      f('homeFind', 'row2Hours', 'Hours row 2: hours', ''),
      f('homeFind', 'row3Days', 'Hours row 3: days (closed)', ''),
      f('homeFind', 'row3Hours', 'Hours row 3: text', 'For example: Closed'),
      f('homeFind', 'kitchenNote', 'Kitchen note', 'The small line under the hours.'),
      f('homeFind', 'button', 'Button (computer)', 'On phones the button uses the site-wide "Book a table" text.'),
      f('homeFind', 'whatsapp', 'WhatsApp link (computer)', ''),
      f('homeFind', 'groupsLead', 'Groups line: question', 'For example: A table for 12 or more?'),
      f('homeFind', 'groupsCta', 'Groups line: link', 'Opens the Groups and events box on the booking page.'),
    ],
    photos: [],
  },
];
