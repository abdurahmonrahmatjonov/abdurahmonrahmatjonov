// Uzbek (Latin script) text for portfolio.ts. Names, numbers, stacks and links stay in portfolio.ts.
import type { ContentL10n } from './types'

export const contentUz: ContentL10n = {
  profile: {
    role: 'Web va mobil dasturchi',
    location: 'Toshkent, Oʻzbekiston',
    summary:
      'SAP Business One asosida biznes dasturlari yaratadigan web va mobil dasturchiman. Dilerlar, savdo jamoalari, ' +
      'omborlar va kassirlar uchun Next.js admin platformalari va React Native ilovalarini ishlab chiqaman. ' +
      'Claude Code va ChatGPT bilan AI-first usulda ishlayman: sifatni yoʻqotmasdan tez yuraman.',
  },
  stats: ['ta biznes ilova ishga tushirilgan', 'React Native ilova'],
  experience: {
    dsoftware: {
      role: 'Web / App dasturchi',
      place: 'Toshkent',
      period: 'Sen 2026 — hozirgacha',
      summary: 'Diler tarmoqlari, chakana savdo va ichki jamoalar uchun Next.js va React Native mahsulotlari.',
      points: [
        'D-Diller dilerlik platformasini (Next.js web + React Native ilova) ishlab chiqaman va qoʻllab-quvvatlayman. U beshta brend uchun ishlaydi: Novza, 7Tech, Karatash, C4LED va Moonx.',
        'D POS tizimini deyarli yolgʻiz oʻzim yaratdim: ombor, sodiqlik bonuslari, smenalar, filiallararo koʻchirish va SAP B1 sinxronizatsiyasiga ega Next.js 16 savdo nuqtasi.',
        'Dastlabki 3,5 oyda 17 ta repozitoriyda, web va mobilda ishladim.',
        'AI-first usulda ishlayman: har bir repozitoriyda Claude Code loyiha xotirasi (CLAUDE.md, agent hujjatlari) bor, shuning uchun funksiyalar, review va refaktorlar tezroq chiqadi.',
        'Darian Market (B2B mobil buyurtma) va D-Speech-AI (qoʻngʻiroqlar auditi tahlili) loyihalarida ishtirok etaman.',
      ],
    },
    bis: {
      role: 'Frontend dasturchi',
      place: 'Toshkent',
      period: 'May 2024 — Avg 2026',
      summary: 'Rasmiy SAP Business One hamkorida ERP va CRM frontendlari.',
      points: [
        'SAP Service Layer ustida 30+ ERP, CRM va dashboard ilovasini noldan yaratib topshirdim: savdo, ombor, ishlab chiqarish va moliya.',
        'Eng katta loyiha: Silver Glass, shisha zavodi uchun 60+ ekranli ERP.',
        'Bir nechta chakana savdo kompaniyasi uchun nasiya savdo tizimlarini, shuningdek Node.js + SQLite API bilan full-stack CRM yaratdim.',
        '5+ ishlab turgan mijoz tizimini qoʻllab-quvvatladim, SAP konsultantlari, backend dasturchilar va product ownerlar bilan ishladim.',
      ],
    },
    pdp: {
      role: 'Front End Foundation, Python asoslari',
      place: 'Toshkent',
      period: '2023 — 2024',
      summary: 'HTML, CSS, JavaScript va React asoslari, shuningdek Python asoslari.',
      points: [],
    },
  },
  skills: {
    titles: ['Asosiy', 'Maʼlumotlar va state', 'UI', 'Mobil', 'Biznes va maʼlumotlar', 'AI va vositalar'],
    note: 'Har kuni ishlataman',
  },
  projects: {
    'd-diller-web': {
      tag: 'Dilerlik platformasi · 5 brend',
      blurb: 'Novza, 7Tech, Karatash, C4LED va Moonx diler tarmoqlari ishlaydigan yagona Next.js admin platformasi.',
      details: [
        'Savdo buyurtmalari, tijorat takliflari, savdo rejalari, aksiyalar va aksiya qoralamalari.',
        'Qarzdorlar, yetkazib beruvchilar, logistika, ish haqi, limit davrlari va mahalliy qaytarishlar.',
        'Vitrinalarni kuzatish, murojaatlar, vazifalar, kalendar va tahlil.',
        'Bitta kod bazasi, har bir kompaniya uchun oʻz brendi bilan va besh marta deploy qilingan.',
      ],
    },
    'd-diller-app': {
      tag: 'React Native · 5 brend',
      blurb: 'Oʻsha beshta brendning dilerlari, savdo menejerlari, omborchilari va kassirlari uchun mobil ilova.',
      details: [
        'Savdo buyurtmalari, qoralamalar, hisob-fakturalar, kiruvchi toʻlovlar va qarzdorlar roʻyxati telefonda.',
        'Akt sverkalar, tovar koʻchirish, qaytarishlar va kassa qoldiqlari.',
        'KPI tahlili, xarajat va yetkazib beruvchiga toʻlov soʻrovlari tasdiqlash jarayoni bilan.',
        'OneSignal orqali push-bildirishnomalar, oʻzbek va rus tilidagi interfeys, Android va iOS buildlari.',
      ],
    },
    'd-pos': {
      tag: 'Savdo nuqtasi · Next.js 16',
      blurb: 'SAP Business One bilan sinxronlanadigan, bir nechta kompaniya va filial uchun savdo nuqtasi tizimi. Uni deyarli yolgʻiz oʻzim yaratdim.',
      details: [
        'POS kassasi, qaytarishlar, cheklar va narx yorliqlarini chop etish.',
        'Ombor, javonlar, tovar kirimi va filiallararo koʻchirish, eskirish matritsasi bilan.',
        'Mijozlar, sodiqlik bonuslari, foydalanuvchilar, smenalar va rollarga asoslangan kirish.',
        'Oʻrnatiladigan PWA, next-intl bilan oʻzbek va rus tillari, React Hook Form + Zod formalari, Vitest testlari.',
      ],
    },
    'novza-crm': {
      tag: 'CRM · Web + ilova',
      blurb: 'Chakana savdo guruhi uchun kompaniya CRM tizimi: call-markaz, nasiya, moliya va operatsiyalar, web va mobilda.',
      details: [
        'Call-markaz, nasiya, moliya, kassa va avtomobil xarajatlarini hisobga olish.',
        'Soʻrovlar va qoralamalar, tovar koʻchirish, hisobdan chiqarish va vazifalar.',
        'Ilova ichidagi chat, bildirishnomalar va xavfsizlik ogohlantirishlari; Mapbox xaritalari.',
        'Qoʻshimcha React Native ilova: dashboard, savdo, tushumlar, yetkazib beruvchilarga toʻlovlar va ikki bosqichli kirish.',
      ],
    },
    'darian-market': {
      tag: 'B2B buyurtma ilovasi',
      blurb: 'Hamkor doʻkonlar uchun B2B ilova: katalogdan buyurtma berish, toʻlov va qarzlarni tasdiqlash, kafolat taloni berish.',
      details: [
        'Katalog, savat va buyurtmalarni kuzatish.',
        'Kiruvchi toʻlov va qarzlarni tasdiqlash, solishtirish.',
        'Xaridorlar uchun kafolat talonlari, omborlar uchun Yandex Maps.',
      ],
    },
    'd-speech-ai': {
      tag: 'AI qoʻngʻiroqlar auditi',
      blurb: 'AI baholagan savdo qoʻngʻiroqlari uchun tahlil interfeysi: operatorlar, mijozlar, mezonlar va AI tavsiyalari.',
      details: ['Qoʻngʻiroqlar auditi va transkriptlar, operatorlar KPI.', 'Baholash mezonlari va AI yaratgan tavsiyalar.'],
    },
    'silver-glass': {
      tag: 'ERP · Shisha ishlab chiqarish',
      blurb: 'Shisha qayta ishlash kompaniyasi uchun toʻliq ERP: savdo buyurtmasidan kesish, ishlab chiqarish va yetkazib berishgacha.',
      details: [
        '60+ ekran: savdo buyurtmalari, ishlab chiqarish xodimlari, joʻnatish va yetkazib berish marshrutlari.',
        'Ishlab chiqarish menejerlari uchun shtrix-kod seriyalari; shakllar va har bir shakl narxi katalogi.',
        'Yalpi foyda, buyurtma foydasi, qoʻshimcha xarajatlar (landed costs), sotuvchi KPI va qarzdorlar hisobotlari.',
      ],
    },
    credo: {
      tag: 'CRM · Nasiya savdo',
      blurb: 'Elektronika doʻkoni uchun nasiya savdo va qarz undirish tizimi.',
      details: [
        'SAP B1 bilan sinxronlangan muddatli toʻlov rejalari, toʻlovlar, pul qaytarish va tovar qaytarish.',
        'Undirish grafiklari, mijoz skoringi va SMS eslatmalar bilan qarz undirish.',
        'Oʻzbek va rus tilidagi interfeys, yuklab olinadigan shartnomalar.',
      ],
    },
    munis: {
      tag: 'CRM · Koʻp boʻlimli',
      blurb: 'Call-markaz, undiruvchilar, HR, marketing va savdoni bogʻlaydigan kompaniya miqyosidagi CRM.',
      details: ['Rollarga qarab yoʻnaltiriladigan boʻlim ish joylari.', 'Mijoz haqida toʻliq maʼlumot (Client 360) va rahbariyat dashboardi.'],
    },
    icomfort: {
      tag: 'CRM · Nasiya savdo',
      blurb: 'Sotuvchilar, undiruvchilar va menejerlar uchun qatʼiy rollarga ega chakana nasiya CRM.',
      details: ['Qora roʻyxat, shikoyatlar, keshbek, buxgalteriya daftari, audit jurnallari va vazifalar.', 'Undiruvchilar dashboardi va samaradorlik hisobotlari.'],
    },
    ventum: {
      tag: 'React Native · Zavod',
      blurb: 'Zavod ishini yurituvchi React Native ilova: xarid, ombor, ishlab chiqarish va moliya.',
      details: ['Shtrix-kod skanerlash, tovar koʻchirish, inventarizatsiya va smenalar.', 'Rollarga asoslangan jarayonlar va OneSignal push.'],
    },
    megaton: {
      tag: 'ERP · Karyer',
      blurb: 'Karyer uchun operatsion tizim: qazib olish, ishlab chiqarish, tortish stansiyalari va xavfsizlik postlari.',
      details: ['Karyer, ishlab chiqarish va stansiya ish joylari.', 'Transport uchun xavfsizlik posti jarayoni.'],
    },
    'grey-mix': {
      tag: 'ERP · Sement zavodi',
      blurb: 'Laboratoriya, avtotarozi va ishlab chiqarish buyurtmalarini bogʻlaydigan sement zavodi tizimi.',
      details: ['Ishlab chiqarishga maʼlumot beradigan laboratoriya tahlillari.', 'Avtotarozi, tovar kirishi/chiqishi va smenalarga bogʻlangan buyurtmalar.'],
    },
    newcrm: {
      tag: 'Full-stack · React + Node',
      blurb: 'Boshidan oxirigacha yaratilgan CRM: React web ilova va Express + SQLite API.',
      details: ['JWT autentifikatsiya, rollar, buyurtmalar, xarajatlar va hisobotlar.', 'Chat, Leaflet xaritalari, Telegram integratsiyasi, Docker orqali deploy.'],
    },
    'asil-baraka': {
      tag: 'ERP · Goʻsht ishlab chiqarish',
      blurb: 'Goʻsht qayta ishlash kombinati uchun SAP Business One asosidagi ombor va ishlab chiqarish ilovasi: vazn boʻyicha terish, joʻnatmalar, qaytarishlar va koʻchirishlar.',
      details: [
        'Tarozida jonli tortish va tara tanlash bilan buyurtma terish va qadoqlash.',
        'Tortish bilan qaytarish va kredit-nota qoralamalari, qaytarishlar tarixi.',
        'Suyakdan ajratish, delikateslar va propusk modullari — kirish va chiqishda tortiladi.',
        'Rollarga asoslangan kirish, joʻnatmalar, savdo buyurtmalari, koʻchirishlar va hisobotlar.',
      ],
    },
    macintosh: {
      tag: 'Nasiya savdo · Elektronika',
      blurb: 'Nasiyaga sotadigan elektronika doʻkoni uchun back office: shartnomalar, toʻlov jadvallari, qarz undirish va ombor.',
      details: [
        'Muddatli toʻlov rejalari, toʻlov oynasi va chekni yuklab olish.',
        'Umumiy qarz summasi va SMS eslatmalar bilan qarz undirish.',
        'IMEI boʻyicha qidiruvli xaridlar, qurilmaning iCloud holati va qaytarishlar.',
        'Mijoz skoringi, dashboard va hisobotlar.',
      ],
    },
    kometa: {
      tag: 'Doʻkon back office',
      blurb: 'SAP Business One asosidagi doʻkon back office: tovar kirimi, narx va ustama, narx yorliqlari, hisobdan chiqarish va ichki ishlab chiqarish.',
      details: [
        'Tannarx, ustama va sotuv narxini hisoblaydigan kirim hujjatlari.',
        'Bir nechta yorliq oʻlchamida narx yorliqlari va shtrix-kod chop etish, narxlarni ommaviy yangilash.',
        'Qaytarishlar, hisobdan chiqarish, xarajatlar va yetkazib beruvchilarga toʻlovlar.',
        'Ishlab chiqarish buyurtmalari, dashboard va hisobotlar.',
      ],
    },
    elmas: {
      tag: 'ERP · Gilam ishlab chiqarish',
      blurb: 'Gilam ishlab chiqaruvchi uchun SAP Business One ilovasi: kvadrat metr boʻyicha ombor, savdo, ishlab chiqarish, kassalar va mijozlar balansi.',
      details: [
        'PDF cheklar bilan savdo buyurtmalari, hisob-fakturalar va hisobotlar.',
        'Ishlab chiqarish buyurtmalari, tovar kirimi va shtrix-kod yorliqlarini chop etish.',
        'm² va donada ombor koʻchirishlari va qoldiqlar.',
        'Toʻlovlar, kassa hisoblari va valyuta kurslari.',
      ],
    },
    inoria: {
      tag: 'Laboratoriya sifat nazorati',
      blurb: 'Laboratoriya xodimlari xaridlar, yarim tayyor va tayyor mahsulotlar boʻyicha tahlil natijalarini kiritadigan sifat nazorati tizimi.',
      details: [
        'Har bir hujjat boʻyicha laboratoriya tekshiruvi bilan xaridlar va tovar kirimi.',
        'Normativlarga nisbatan kiritiladigan laboratoriya natijalari.',
        'Rejadagi va haqiqiy miqdor hamda yaroqlilik muddati bilan ishlab chiqarish buyurtmalari.',
        'Excel eksport va hisobotlar.',
      ],
    },
    'euro-food': {
      tag: 'ERP · Oziq-ovqat va un ishlab chiqarish',
      blurb: 'Oziq-ovqat ishlab chiqaruvchi uchun mobilga mos SAP Business One platformasi; keyinchalik un tegirmoni uchun savdo va bank bilan kengaytirilgan.',
      details: [
        'Smenali ishlab chiqarish: buyurtmalar, komponent chiqarish, kirim va brak.',
        'Xaridlar, koʻchirishlar, inventarizatsiya va kassalar orasidagi toʻlovlar.',
        'Excel eksportli solishtirma dalolatnomalar.',
        'Un tegirmoni versiyasi: savdo hujjatlari va bank koʻchirmalarini moslashtirish qoidalari.',
      ],
    },
    exact: {
      tag: 'Distribyutsiya · Savdo va ombor',
      blurb: 'Savdo menejerlari, ombor mudirlari va buxgalterlar uchun alohida ish joylariga ega, rollarga asoslangan SAP Business One ilovasi.',
      details: [
        'Yoʻldagi tovarni kuzatish bilan ombor buyurtmalari va koʻchirishlar.',
        'Holat boʻyicha saralash va tasdiqlash bilan qaytarishlar.',
        'Haydovchi va mashina raqami bilan joʻnatmalar, PDF hujjatlar.',
        'Haydovchilar, xodimlar va materiallar boʻyicha hisobotlar.',
      ],
    },
  },
  moreProjects: [
    'BI dashboardlar',
    'Chakana ERP + buxgalter',
    'Shina savdosi uchun ERP',
    'Next.js admin',
    'React + Supabase',
    'Savdo va hisobotlar',
    'Nasiya CRM',
    'Yuk kuzatuvi',
    'Savdo va bonus tizimi',
    'React Native ombor',
  ],
  companies: {
    dsoftware: 'D-Software',
    bis: 'Business Intelligence Solutions',
  },
}
