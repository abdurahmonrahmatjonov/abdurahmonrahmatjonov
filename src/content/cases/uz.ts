import type { CaseText } from './types'

// Uzbek (Latin script) version of en.ts. Same facts, no added figures.
export const casesUz: Record<string, CaseText> = {
  'asl-baraka': {
    client: 'Goʻsht qayta ishlash kombinati',
    lede: 'Goʻsht kombinati uchun ombor ilovasi: buyurtmaning har bir qatori joʻnatilishidan oldin haqiqiy tarozida tortiladi.',
    problem: [
      'Goʻsht kombinati mahsulotni vazn boʻyicha sotadi, lekin mijozlar turli birliklarda buyurtma beradi: kilogramm, belgilangan vazndagi qadoq yoki dona. Ilgari teruvchilar qoʻlda tortib, yashik va lotoklarni xayolan ayirib, raqamlarni qogʻozga yozishardi, ofis esa ularni keyinroq SAP Business Oneʼga kiritardi.',
      'Xatolar kam yoki ortiqcha joʻnatmalar sifatida, shuningdek haqiqatda nima joʻnatilganiga solishtirib boʻlmaydigan qaytarishlar sifatida chiqardi.',
    ],
    built: [
      { title: 'Vazn boʻyicha buyurtma terish', text: 'Teruvchi buyurtmani ochadi, tarozidan vaznni oʻqish uchun bitta tugmani bosadi va tarani tanlaydi: yashik, quti, lotok, plyonka yoki poddon, har birining soni bilan. Ilova tarani ayiradi va har bir qator uchun sof vaznni yozadi.' },
      { title: 'Qadoqlar va donalar', text: 'Qadoqli qatorlarda qadoqlar soni vazndan hisoblanadi, teskarisi ham. Dona bilan sotiladigan qatorlar faqat sonni soʻraydi. Qator rejadan 5% dan koʻp oshsa yoki kam boʻlsa, progress chizigʻi darhol ogohlantiradi.' },
      { title: 'Qaytarishlar ham xuddi shunday tortiladi', text: 'Qaytarilgan tovar kredit-nota qoralamasi sifatida keladi. Har bir qator qayta tortiladi, qabul qilingan va rad etilgan miqdor bilan. Qoralama faqat barcha qatorlar tugagandan keyin saqlanadi va SAPʼga qoʻshiladi.' },
      { title: 'Omborning qolgan qismi', text: 'Joʻnatmalar, savdo buyurtmalari, tovar koʻchirish, suyakdan ajratish, delikateslar va propusk modullari, hisobotlar. Kirish huquqi foydalanuvchi roliga bogʻliq, interfeys oʻzbek va rus tillarida ishlaydi.' },
    ],
    sap: [
      'Ilova haqiqiy SAP hujjatlari bilan ishlaydi: savdo buyurtmalari, yuk xatlari, kredit-nota qoralamalari va tovar koʻchirishlar. Bularning barchasi backend jamoasi SAP Service Layer oldiga qoʻygan REST API orqali boradi.',
      'SAPʼda maydoni yoʻq maʼlumotlar hujjat qatorlaridagi foydalanuvchi maydonlarida (UDF) saqlanadi: terilgan miqdor, tara vazni, rad etilgan miqdor, doʻkon va ekspeditor. Shunday qilib tortish maʼlumotlari SAPʼda, tegishli hujjat yonida qoladi.',
    ],
    hard: [
      { title: 'Brauzerdan tarozi bilan ishlash', text: 'Brauzer sanoat tarozisining serial portini ocha olmaydi. Tortish kompyuteridagi kichik servis joriy koʻrsatkichni localhostʼda HTTP orqali beradi, ilova esa teruvchi tarozi tugmasini har bosganda undan vaznni soʻraydi.' },
      { title: 'Bitta qatorda uchta birlik', text: 'Kilogramm, qadoq va donaning yaxlitlash qoidalari, qachon toʻliq hisoblanishi va mijozga qanday hisob yozilishi har xil. Bu qoidalarni terish va qaytarish ikkalasi ishlatadigan bitta tortish helperiga jamladim, shuning uchun ikki jarayon bir-biridan ajralib keta olmaydi.' },
    ],
    result: [
      'Tizim kombinatda productionʼda ishlaydi. Men yetakchi frontend dasturchi boʻldim.',
      'Lab demosi terish va qaytarish ekranlarini xuddi shu qoidalar va oʻylab topilgan buyurtmalar bilan qayta yaratadi.',
    ],
  },

  'silver-glass': {
    client: 'Shisha qayta ishlash zavodi',
    lede: 'Eng katta loyiham: shisha buyurtmasini savdo boʻlimidan kesish, ishlab chiqarish va yetkazib berishgacha olib boradigan 60+ ekranli ERP.',
    problem: [
      'Shisha buyurtmasining narxi hech qachon bitta boʻlmaydi. Har bir detalning oʻz oʻlchami va shakli bor, unga qirra ishlovi, dumaloq kesish, teshik ochish yoki toblash kerak boʻlishi mumkin va bularning narxi har xil. Savdo menejerlari narxni qoʻlda hisoblardi, sex esa tafsilotlarni qogʻozda olardi.',
      'Zavodga shunday tizim kerak edi: buyurtma kiritilishi bilan narxlansin, toʻgʻridan-toʻgʻri ishlab chiqarishga tushsin va yetkazilib, toʻlangunicha kuzatib borilsin.',
    ],
    built: [
      { title: 'Narxi oʻzi hisoblanadigan buyurtma', text: 'Oʻlchamlar millimetrda kiritiladi. Buyurtma qatori yuza va perimetrni hisoblaydi: shisha kvadrat metr boʻyicha, qirra ishlovi metr boʻyicha, dumaloq kesish diametr boʻyicha, teshik esa har biri uchun narxlanadi. Shakllarning oʻz narx kataloglari bor.' },
      { title: 'Ishlab chiqarish va shtrix-kodlar', text: 'Buyurtmalar shtrix-kod seriyalari bilan ishlab chiqarish buyurtmalariga aylanadi, shuning uchun har bir detal dastgohlardan oʻtayotganda skanerlanadi. Ishchilarning oʻz ekranlari bor, ishlab chiqarish menejerlari esa nima tayyor va nima kutayotganini koʻradi.' },
      { title: 'Kesish va yetkazib berish', text: 'Buyurtmalar zavod ishlatadigan kesish optimizatori PerfectCutʼga eksport qilinadi. Yetkazib berish marshrutlari tayyor buyurtmalarni reyslar boʻyicha guruhlaydi, haydovchilar va hisob-faktura uchun alohida ekranlar bor.' },
      { title: 'Pul va hisobotlar', text: 'Toʻlovlar va ularni buyurtmalarga taqsimlash, kassalar, qarzdorlar va kutilayotgan toʻlovlar, shuningdek yalpi foyda, buyurtma foydasi, qoʻshimcha xarajatlar (landed costs) va sotuvchi KPI hisobotlari.' },
    ],
    sap: [
      'Savdo buyurtmalari, ishlab chiqarish buyurtmalari, xaridlar, tovar koʻchirish, toʻlovlar va qoʻshimcha xarajatlar — barchasi SAP Business One hujjatlari. Ilova ularni kompaniyaning SAP Service Layer ustidagi API orqali oʻqiydi va yozadi.',
      'Zavodga xos maʼlumotlar, masalan detal qaysi dastgohda tayyorlangani yoki singani, SAP hujjatlaridagi foydalanuvchi maydonlarida (UDF) saqlanadi.',
    ],
    hard: [
      { title: 'Koʻpayib borayotgan narx qoidalari', text: 'Har bir yangi shakl yoki xizmat yangi qoida qoʻshardi. Narx hisobini ekranlardan olib, buyurtma formasi, buyurtma sahifasi va hisobotlar ishlatadigan bitta hisob-kitobga koʻchirdim, shuning uchun narx qayerda koʻrsatilmasin bir xil chiqadi.' },
      { title: 'Oltmish ekran, toʻrt rol', text: 'Savdo, ishlab chiqarish, yetkazib berish va rahbariyat har biri boshqacha ilovani koʻradi. Rollarga asoslangan routing hamda umumiy jadval va filtrlar loyiha ikki yil davomida oʻsganda ham ekranlarni bir xil saqladi.' },
    ],
    result: [
      'ERP zavodning savdosi, ishlab chiqarishi va yetkazib berishini yuritadi. 2024-yildan 2026-yilgacha frontendga men rahbarlik qildim.',
      'Lab demosi narx hisobi bilan buyurtma formasini va ishlab chiqarish doskasini qayta yaratadi.',
    ],
  },

  kometa: {
    client: 'Chakana doʻkonlar tarmogʻi',
    lede: 'SAP Business One asosidagi doʻkon back office: tovar kirimi, narx va ustama, narx yorliqlari hamda tarozilar uchun yorliqlar.',
    problem: [
      'Har bir yetkazib berish tannarxni oʻzgartiradi, har bir tannarx oʻzgarishi esa sotuv narxini va javondagi narx yorligʻini oʻzgartirishi kerak. SAPʼning oʻz klientida buni qilish sekin edi, ustama esa ish boʻlib boʻlgandan keyin tekshirilardi.',
    ],
    built: [
      { title: 'Jonli ustama bilan tovar kirimi', text: 'Kirim hujjati shtrix-kodlarni skanerlash orqali tuziladi. Har bir qatorda tannarx, ustama yoki sotuv narxini oʻzgartirish mumkin, qolgan ikkitasi avtomatik moslashadi. Ommaviy tugmalar barcha qatorlarga bitta ustama qoʻyadi, jami summalar esa yozayotganingizda tannarx, sotuv va foydani koʻrsatadi.' },
      { title: 'Narx yorliqlari', text: 'Tasdiqlangan qatorlar toʻgʻridan-toʻgʻri narx yorliqlarini chop etishga oʻtadi, CODE128 shtrix-kodi bilan beshta yorliq oʻlchamida. Shunday qilib javondagi narxlar oʻsha kuniyoq yangilanadi.' },
      { title: 'Tortib sotiladigan tovarlar', text: 'Vazn boʻyicha sotiladigan tovarlarga PLU kodlar beriladi va roʻyxat doʻkondagi yorliq chiqaradigan tarozilarga yuklanadigan fayl sifatida eksport qilinadi.' },
      { title: 'Back office', text: 'Qaytarishlar, hisobdan chiqarish, xarajatlar, yetkazib beruvchilarga toʻlovlar, ichki ishlab chiqarish buyurtmalari, dashboard va hisobotlar.' },
    ],
    sap: [
      'Tovar kirimi — SAPʼdagi xarid yuk xatlari; narxlar va tovarlar SAP Business Oneʼdan kompaniyaning Service Layer ustidagi API orqali oʻqiladi va qayta yoziladi.',
      'Hujjatlarga biriktirilgan fayllar va toʻlov kanali maʼlumotlari foydalanuvchi maydonlarida (UDF) saqlanadi.',
    ],
    hard: [
      { title: 'Bir-biriga bogʻliq uchta raqam', text: 'Tannarx, ustama va sotuv narxi har biri qolganlarini qayta hisoblaydi, qator jami ham tannarxni oʻzgartirishi mumkin. Natija qaysi maydon oldin oʻzgartirilganiga bogʻliq, shuning uchun har bir maydonda bitta aniq qoida bor va yaxlitlash bitta joyda bajariladi.' },
      { title: 'Skanerlanadigan shtrix-kodlar', text: 'Skaner oʻqimasa, narx yorligʻidan foyda yoʻq. Yorliqlarda har bir yorliq formatiga moslangan haqiqiy CODE128 kodlash ishlatiladi.' },
    ],
    result: ['Back office doʻkonlarda ishlatilmoqda. Men yetakchi frontend dasturchi boʻldim.', 'Lab demosi tovar kirimi va narx yorliqlarini chop etishni qayta yaratadi.'],
  },

  macintosh: {
    client: 'Elektronikani nasiyaga sotadigan doʻkon',
    lede: 'Telefon va noutbuklarni nasiyaga sotadigan doʻkon uchun back office: shartnomalar, toʻlov jadvallari, ikki valyutadagi toʻlovlar va qarz undirish.',
    problem: [
      'Nasiya savdoda narx dollarda belgilanadi, toʻlov esa soʻmda, naqd, karta va toʻlov ilovalari orqali qilinadi va oylar davomida yigʻiladi. Menejerlarga peshtaxtada bir necha soniyada reja tuzish, kunlik kurs boʻyicha istalgan aralash toʻlovni qabul qilish va kim kechikayotganini koʻrish kerak edi.',
    ],
    built: [
      { title: 'Rejalar va shartnomalar', text: 'Qurilma va muddatni tanlaysiz, boshlangʻich toʻlovni kiritasiz, reja esa moliyalashtiriladigan summa, oylik toʻlov va jadvalni hisoblaydi. Shartnoma yaratilishidan oldin sanalar va dastlabki summalarni oʻzgartirish mumkin.' },
      { title: 'Ikki valyutada toʻlov', text: 'Bitta toʻlovda USD naqd, USD karta, UZS naqd, Payme va terminal birga boʻlishi mumkin. Hammasi kurs boʻyicha konvertatsiya qilinadi, eng eski qarzdan boshlab jadvalga taqsimlanadi, chekni esa yuklab olish mumkin.' },
      { title: 'Qarz undirish', text: 'Undirish ekrani har bir qarzdorni qancha muddat kechikkaniga qarab rang bilan belgilaydi, SMS eslatmalar va undirish grafigi bilan.' },
      { title: 'Qurilmalar', text: 'IMEI boʻyicha qidiruvli xaridlar, qurilma holati va iCloud holati, qaytarishlar, mijoz skoringi va hisobotlar.' },
    ],
    sap: [
      'Shartnomalar, toʻlovlar va ombor — SAP Business One hujjatlari. Mijoz maʼlumotlari (hudud, skoring, aloqa maʼlumotlari) va qurilma maʼlumotlari (rangi, holati) SAPʼdagi foydalanuvchi maydonlarida (UDF) saqlanadi.',
    ],
    hard: [
      { title: 'Bitta toʻlovda ikki valyuta', text: 'Rejalar dollarda narxlanadi, lekin pulning koʻp qismi soʻmda, karta yoki toʻlov ilovalari orqali keladi. Toʻlovning har bir qismi kunlik kurs boʻyicha konvertatsiya qilinadi va jadvalga taqsimlanishidan oldin sentgacha yaxlitlanadi, shuning uchun menejer koʻradigan qarz va mijozga beriladigan chek doim mos keladi.' },
      { title: 'Menejer oʻzgartira oladigan reja', text: 'Jadval boshlanish sanasidan oyma-oy tuziladi, lekin real savdolarda kelishiladi: shartnoma yaratilishidan oldin dastlabki sanalar va summalarni oʻzgartirish mumkin.' },
    ],
    result: ['Tizim doʻkonning nasiya savdosini yuritadi. 2024-yildan 2026-yilgacha yetakchi dasturchi boʻldim.', 'Lab demosi reja kalkulyatori, toʻlov oynasi va undirish roʻyxatini qayta yaratadi.'],
  },

  'grey-mix': {
    client: 'Sement zavodi',
    lede: 'Avtotarozi, laboratoriya va ishlab chiqarish buyurtmalarini bogʻlaydigan sement zavodi tizimi.',
    problem: [
      'Zavoddan chiqadigan har bir yuk mashinasi ikki marta tortiladi, boʻsh va yuklangan holda, mijoz esa farq uchun toʻlaydi. Vaznlar tarozi displeyidan qoʻlda koʻchirib yozilardi. Laboratoriyada tegirmon sozlamalari qogʻozda hisoblanardi.',
    ],
    built: [
      { title: 'Avtotarozi', text: 'Operator ochiq buyurtmadan nusxa oladi, mashinani taroziga chiqaradi, boʻsh vaznni, keyin yuklangan vaznni oladi. Sof vazn joʻnatmaga tushadi va qator summasi hisoblanadi. Har bir qadam tekshiriladi: ikkala tortish va transport boʻlmasa, joʻnatmani saqlab boʻlmaydi.' },
      { title: 'Laboratoriya', text: 'Norma tavsiyalari tegirmon taʼminlagichlari chastotasini klinker, xom aralashma va gips uchun daqiqasiga kilogrammga aylantiradi, klinker ulushi va aralashma nisbatlari bilan. Laboratoriya tahlillari ishlab chiqarishga bogʻlab yoziladi.' },
      { title: 'Ishlab chiqarish va smenalar', text: 'Xom aralashma va sement uchun ishlab chiqarish buyurtmalari, tovar kirishi va chiqishi, koʻchirishlar va hisobotlar — barchasi operator smenasiga bogʻlangan.' },
    ],
    sap: [
      'Joʻnatmalar, ishlab chiqarish buyurtmalari, tovar kirishi va chiqishi — SAP Business One hujjatlari, ular kompaniyaning Service Layer ustidagi API orqali yaratiladi.',
    ],
    hard: [
      { title: 'Avtotarozidan oʻqish', text: 'Goʻsht kombinatidagi kabi, avtotarozi kompyuteridagi lokal servis jonli vaznni HTTP orqali beradi. Ekran uni tarozi displeyi kabi koʻrsatadi, shuning uchun operator devordagi va ekrandagi bir xil raqamni oʻqiydi.' },
    ],
    result: ['Tizim zavodda ishlaydi. 2026-yilda yetakchi frontend dasturchi boʻldim.', 'Lab demosi avtotarozi va norma ekranini, haqiqiysidagi kabi qorongʻi mavzu bilan qayta yaratadi.'],
  },

  munis: {
    client: 'Nasiyaga sotadigan chakana savdo kompaniyasi',
    lede: 'Call-markaz, qarz undiruvchilar, HR, marketing va savdoni bogʻlaydigan kompaniya miqyosidagi CRM.',
    problem: [
      'Koʻp filialli chakana savdo kompaniyasida har bir boʻlim oʻz jadvallarida ishlardi. Undiruvchilar call-markaz mijozga nima vaʼda qilganini koʻrmasdi, rahbariyat esa filiallar savdosini faqat oy oxirida koʻrardi.',
    ],
    built: [
      { title: 'Undiruvchilar', text: 'Filial va boʻlim boʻyicha filtrlanadigan muddati oʻtgan shartnomalar, undiruvchilarga ommaviy taqsimlash, shartnoma shartlari, izohlar tarixi va chop etiladigan talabnomalar bilan mijoz kartasi. Har bir qoʻngʻiroq holat va qayta qoʻngʻiroq sanasi bilan yoziladi, Oldingi/Keyingi tugmalari esa ortga qaytmasdan roʻyxat boʻylab yurishga imkon beradi.' },
      { title: 'Boʻlimlar', text: 'Call-markaz, mijozlar, HR, marketing, xizmatlar va omborning har biri rolga qarab ochiladigan oʻz ish joyiga ega.' },
      { title: 'Savdo dashboardi', text: 'Filiallar naqd, nasiya va fond savdosi boʻyicha solishtiriladi, har bir tur uchun reja bajarilishi va menejerlar uchun qisqa yozma xulosalar bilan.' },
    ],
    sap: ['Mijozlar, shartnomalar va savdolar SAP Business Oneʼdan kompaniya API orqali keladi; izohlar va undiruvchilarga biriktirishlar ular bilan birga saqlanadi.'],
    hard: [
      { title: 'Bitta ilova, koʻp boʻlim', text: 'Har bir boʻlim oʻz ilovasini xohlardi. Rollarga asoslangan routing, umumiy jadvallar va TanStack Query ustidagi bitta maʼlumot qatlamiga ega bitta kod bazasi buni har bir jamoa oʻzicha koʻradigan yagona mahsulot sifatida saqlab qoldi.' },
    ],
    result: ['CRM kompaniyaning boʻlimlarida ishlatilmoqda. Men yetakchi frontend dasturchi boʻldim.', 'Lab demosi undiruvchilar roʻyxati, mijoz kartasi va savdo dashboardini qayta yaratadi.'],
  },
  elmas: {
    client: 'Gilam ishlab chiqaruvchi',
    lede: 'Gilam ishlab chiqaruvchi uchun SAP Business One mijozi: qoldiq kvadrat metrda saqlanadi, sotuv esa dona va rulondan metrlab boʻladi.',
    problem: [
      'Gilam partiyaning kvadrat metri sifatida ishlab chiqariladi va saqlanadi, xaridor esa kerakli oʻlchamdagi butun gilamni yoki rulondan kesilgan metrni oladi. Savdo, ombor va ishlab chiqarish har xil birlikda hisoblardi, raqamlar hech qachon toʻliq mos kelmasdi.',
    ],
    built: [
      { title: 'Uch birlikdagi buyurtma', text: 'Har bir qatorda dona, metr va m² bogʻlangan: m² = eni × boʻyi × dona, qolganlari undan hisoblanadi. Metrlab sotiladigan rulonlarda dona, donalab sotiladigan gilamlarda metr qulflangan. Butun gilam chiqmaydigan yoki ombordagidan koʻp soʻralgan qator sababi bilan rad etiladi.' },
      { title: 'Chegirma va chek', text: 'Chegirma foizi va summasi bir-birini hisoblaydi, jami chegirmali va chegirmasiz koʻrinadi, chek esa barcha summalarni hujjat kursida soʻmga oʻtkazadi.' },
      { title: 'Tushunarli qoldiq', text: 'Ombor, partiya, sifat, oʻlcham va dizayn boʻyicha qoldiq — bir vaqtda m², dona va metrda.' },
      { title: 'Ishlab chiqarishdan yorliqqacha', text: 'Ishlab chiqarish buyurtmalari reja, bajarilgan va qolganini m² va donada koʻrsatadi. Qabul qilinganda tovar kirimi va yangi partiya yaratiladi, har bir gilamga partiyasining CODE128 shtrixkodli 80×40 mm yorligʻi chiqadi.' },
    ],
    sap: [
      'Buyurtmalar, hisob-fakturalar, ishlab chiqarish buyurtmalari, kirimlar va koʻchirishlar — SAP Business One hujjatlari. Qoldiq partiyalar boʻyicha kvadrat metrda saqlanadi, ilova esa uni sotuvchi va joʻnatuvchilar uchun dona va metrga aylantiradi.',
    ],
    hard: [
      { title: 'Bitta miqdor, uchta birlik', text: 'Kvadrat metrni dona yoki metrga oʻtkazish javonda yoʻq kasrlarni beradi. Har bir tovar turida bitta birlik qulflangan, qolganlari undan chiqariladi, qoldiq esa m² da kichik farq bilan tekshiriladi — yaxlitlash haqiqiy sotuvga xalaqit bermaydi.' },
      { title: 'Qoldiqqa olib boruvchi yorliqlar', text: 'Yorliqlar soni odatda qabul qilingan metrdagi gilamlar soniga teng, shtrixkod esa partiya raqami — skanerlangan gilam darhol oʻz ombor yozuviga olib boradi.' },
    ],
    result: ['Tizim kompaniyaning savdosi, ombori va ishlab chiqarishini yuritadi. Frontendini 2026-yilda oʻzim yozganman.', 'Lab demosi buyurtma, qoldiqlar va ishlab chiqarishni yorliq chop etish bilan qayta yaratadi.'],
  },
  ventum: {
    client: 'Zavod: ishlab chiqarish va omborlar',
    lede: 'Sex ishini yurituvchi React Native ilova: smenalar, shtrixkod skanerlash, koʻchirishlar va ombor qoldiqlari, menyu esa foydalanuvchi rollaridan yigʻiladi.',
    problem: [
      'Omborchilar, ishlab chiqarish xodimlari va taʼminotchilar stol ortida emas, oyoqda ishlaydi. Tovarni omborlar orasida koʻchirish yoki partiyani tekshirish uchun kompyuterga borish yoki ofisga qoʻngʻiroq qilish kerak edi.',
    ],
    built: [
      { title: 'Rolga qarab menyu', text: 'Bitta foydalanuvchida bir nechta rol boʻlishi mumkin. Ilova barcha rollar menyusini birlashtiradi, har bir funksiyani bir marta koʻrsatadi va birinchi navbatda taʼminotchi boʻlganlardan skanerlashni olib tashlaydi.' },
      { title: 'Skaner bilan koʻchirish', text: 'Koʻchirish soʻrovi telefon kamerasi bilan shtrixkodlarni skanerlab toʻldiriladi. Manba ombor qabul qiluvchilar roʻyxatidan yoʻqoladi, partiyali tovarga partiya, seriyali tovarga seriya raqami kerak, miqdor esa partiya qoldigʻidan oshmaydi.' },
      { title: 'Smenalar', text: 'Boshlanish va tugash vaqti bilan smenalar kalendari, smenani kunlar boʻyicha yoqish va oʻchirish mumkin.' },
      { title: 'Qoldiq va qadoq tarixi', text: 'Ombor boʻyicha qoldiq: savdo buyurtmalariga qancha band va yana qanchasini koʻchirish mumkin. Qadoqni skanerlash uning ishlab chiqarishdagi harakatini koʻrsatadi: partiya, sana, kim berdi va kim qabul qildi.' },
    ],
    sap: [
      'Koʻchirishlar, partiyalar, seriya raqamlari va qoldiqlar — Service Layer ustidagi kompaniya API orqali olinadigan SAP Business One maʼlumotlari. Tovarga partiya yoki seriya kerakligi uning SAPʼda qanday yuritilishidan kelib chiqadi.',
    ],
    hard: [
      { title: 'Telefon kamerasidan shtrixkod', text: 'Kamera har doim ham toza oʻqimaydi. Qidirishdan oldin kod tartibga keltiriladi (12 xonaliga boshiga nol qoʻshiladi, uzunrogʻi 12 tagacha qisqartiriladi), shuning uchun yorliq har safar bir xil skanerlanadi.' },
      { title: 'Serverdan tartibsiz maʼlumot', text: 'Foydalanuvchi omborlari boʻsh joy va ortiqcha vergulli bitta satr boʻlib keladi. Uni bitta yordamchi tozalaydi va barcha ekranlar shu yordamchidan foydalanadi, shuning uchun ombor roʻyxatlari doim mos keladi.' },
    ],
    result: ['Ilova sexda ishlaydi, push-bildirishnomalar OneSignal orqali. Uni 2024–2025-yillarda yana bir dasturchi bilan birga qildim.', 'Lab demosi menyu, smenalar, koʻchirishga skanerlash va ombor qoldiqlarini telefon ramkasida qayta yaratadi.'],
  },
}
