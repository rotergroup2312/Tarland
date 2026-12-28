import type { Locale } from '../types/tarland';

export interface SeedTranslationEntry {
  en?: string;
  ru?: string;
  tr?: string;
}

/**
 * Complete EN / RU / TR translation dictionary for all seed LocalizedText entries
 * in src/data/seedData.ts, keyed by their canonical Azerbaijani (az) text.
 */
export const SEED_TRANSLATION_MAP: Record<string, SeedTranslationEntry> = {
  // Categories descriptions (1-4)
  'İtaliya, İsveçrə, İspaniya və Fransa üzrə Şengen viza dəstəkli qrup və fərdi mədəniyyət turları.': {
    en: 'Group and private cultural tours across Italy, Switzerland, Spain, and France with Schengen visa support.',
    ru: 'Групповые и индивидуальные культурные туры по Италии, Швейцарии, Испании и Франции с визовой поддержкой Шенген.',
    tr: 'İtalya, İsviçre, İspanya ve Fransa genelinde Schengen vize destekli grup ve özel kültür turları.',
  },
  'Dubay lüks istirahəti, Bali tropik villaları, Sinqapur və Yaponiya sakura mövsümü marşrutları.': {
    en: 'Luxury getaways in Dubai, tropical villas in Bali, Singapore, and Japan sakura season itineraries.',
    ru: 'Роскошный отдых в Дубае, тропические виллы Бали, Сингапур и маршруты сезона сакуры в Японии.',
    tr: 'Dubai lüks tatilleri, Bali tropikal villaları, Singapur ve Japonya sakura sezonu rotaları.',
  },
  'Şahdağ, Qəbələ, Şəki və Naxçıvan üzrə VIP həftəsonu, xizək və mədəni irs marşrutları.': {
    en: 'VIP weekend, ski, and cultural heritage itineraries across Shahdag, Gabala, Sheki, and Nakhchivan.',
    ru: 'VIP-туры выходного дня, горнолыжные и культурные маршруты по Шахдагу, Габале, Шеки и Нахчывану.',
    tr: 'Şahdağ, Gebele, Şeki ve Nahçıvan bölgelerinde VIP hafta sonu, kayak ve kültür mirası rotaları.',
  },
  'Kapadokya hava şarları, Şarm əl-Şeyx All-Inclusive kurortları və Tiflis-Batum həftəsonu səyahətləri.': {
    en: 'Cappadocia hot air balloons, Sharm El Sheikh All-Inclusive resorts, and Tbilisi–Batumi weekend escapes.',
    ru: 'Воздушные шары Каппадокии, курорты All-Inclusive в Шарм-эль-Шейхе и туры выходного дня в Тбилиси и Батуми.',
    tr: 'Kapadokya sıcak hava balonları, Şarm el-Şeyh Her Şey Dahil tatil köyleri ve Tiflis–Batum hafta sonu kaçamakları.',
  },

  // FAQs (5-14)
  'Tur qiymətinə Şengen viza rüsumu daxildirmi?': {
    en: 'Is the Schengen visa fee included in the tour price?',
    ru: 'Входит ли консульский сбор за визу Шенген в стоимость тура?',
    tr: 'Schengen vize harcı tur fiyatına dahil mi?',
  },
  'Tarland Travel tərəfindən tam viza sənədləşmə dəstəyi, anket doldurulması, görüş təyini və bron təsdiqləri tur qiymətinə daxildir. Yalnız səfirliyin rəsmi dövlət rüsumu (35 €) müraciət zamanı birbaşa səfirliyə və ya VFS mərkəzinə ödənilir.': {
    en: 'Full visa documentation support, application form preparation, appointment scheduling, and booking confirmations by Tarland Travel are included. Only the official embassy fee (€35) is paid directly to the embassy or VFS center.',
    ru: 'Полное визовое сопровождение от Tarland Travel — заполнение анкеты, запись на подачу и подтверждение бронирований — включено в стоимость. Отдельно оплачивается только официальный консульский сбор (35 €) в посольстве или VFS.',
    tr: 'Tarland Travel tarafından sunulan evrak hazırlığı, başvuru formu doldurma, randevu alma ve rezervasyon onayları tur fiyatına dahildir. Yalnızca resmi konsolosluk harcı (35 €) başvuru sırasında doğrudan konsolosluğa veya VFS merkezine ödenir.',
  },
  'Tur bron etmək üçün ilkin ödəniş nə qədərdir və hissə-hissə ödəniş mümkündürmü?': {
    en: 'How much is the deposit to book a tour, and are installments available?',
    ru: 'Какова сумма предоплаты для бронирования тура и возможна ли рассрочка?',
    tr: 'Tur rezervasyonu için ön ödeme ne kadardır ve taksit imkanı var mı?',
  },
  'Erkən rezervasiya turlarında yerinizi 30% ilkin ödənişlə təsdiq edə, qalan məbləği uçuşdan 14 gün əvvələdək ödəyə bilərsiniz. Həmçinin yerli bankların taksit kartları ilə faizsiz hissə-hissə ödəniş mövcuddur.': {
    en: 'For early-booking tours, you can confirm your spot with a 30% deposit and pay the remaining balance up to 14 days before departure. Interest-free installments with local bank cards are also available.',
    ru: 'При раннем бронировании вы можете закрепить место с предоплатой 30% и внести остаток за 14 дней до вылета. Также доступна беспроцентная рассрочка по картам местных банков.',
    tr: 'Erken rezervasyon turlarında %30 ön ödeme ile yerinizi kesinleştirebilir, kalan tutarı uçuştan 14 gün öncesine kadar ödeyebilirsiniz. Ayrıca yerel banka kartlarıyla faizsiz taksit seçeneği mevcuttur.',
  },
  'Səyahəti ləğv etməli olsam, ödənişin qaytarılması (refund) necə tənzimlənir?': {
    en: 'How is a refund handled if I need to cancel my trip?',
    ru: 'Как осуществляется возврат средств (refund) при отмене поездки?',
    tr: 'Seyahatimi iptal etmem gerekirse ücret iadesi nasıl yapılır?',
  },
  'Uçuşa 21 gündən çox vaxt qaldıqda rəsmi müqavilə əsasında ödənişin 100%-dək qaytarılması və ya başqa tarixə köçürülməsi təmin edilir. Viza imtinası riskinə qarşı əlavə səfər ləğvi sığortası da təklif edirik.': {
    en: 'If more than 21 days remain before departure, up to 100% refund or date change is provided under our official contract. We also offer optional trip cancellation insurance covering visa refusal risk.',
    ru: 'Если до вылета остаётся более 21 дня, по официальному договору возможен возврат до 100% суммы или перенос даты. Мы также предлагаем дополнительную страховку от невыезда на случай отказа в визе.',
    tr: 'Uçuşa 21 günden fazla süre varken resmi sözleşme kapsamında %100’e kadar iade veya tarih değişikliği sağlanır. Vize reddi riskine karşı ek seyahat iptal sigortası da sunuyoruz.',
  },
  'WhatsApp ilə sifariş göndərdikdən sonra nə qədər müddətə cavab alacağam?': {
    en: 'How quickly will I receive a response after ordering via WhatsApp?',
    ru: 'Как быстро я получу ответ после отправки заказа через WhatsApp?',
    tr: 'WhatsApp üzerinden sipariş gönderdikten sonra ne kadar sürede dönüş alırım?',
  },
  'İş saatları ərzində maksimum 15 dəqiqə, qeyri-iş saatlarında isə növbətçi 7/24 səyahət məsləhətçimiz tərəfindən ən qısa müddətdə cavablandırılır.': {
    en: 'Within a maximum of 15 minutes during business hours, and promptly outside working hours via our 24/7 on-duty travel concierge.',
    ru: 'В рабочее время — не более 15 минут, а в нерабочие часы вам оперативно ответит наш дежурный тревел-консультант 24/7.',
    tr: 'Mesai saatleri içinde en geç 15 dakika, mesai saatleri dışında ise 7/24 nöbetçi seyahat danışmanımız tarafından en kısa sürede yanıt verilir.',
  },
  'Fərdi ailəvi və ya bal ayı marşrutu sifariş edə bilərəmmi?': {
    en: 'Can I request a private family or honeymoon itinerary?',
    ru: 'Могу ли я заказать индивидуальный семейный тур или маршрут для медового месяца?',
    tr: 'Özel aile veya balayı rotası talep edebilir miyim?',
  },
  'Bəli! Əlaqə səhifəsindəki "Fərdi tur sifarişi" formasını doldurun və ya WhatsApp ilə yazın — istədiyiniz ölkə, otel səviyyəsi və büdcəyə uyğun 3 fərqli təklifi eyni gün təqdim edirik.': {
    en: 'Yes! Fill out the "Custom Tour Order" form on our Contact page or message us on WhatsApp — we deliver 3 tailored proposals matching your destination, hotel tier, and budget the same day.',
    ru: 'Да! Заполните форму «Индивидуальный тур» на странице контактов или напишите нам в WhatsApp — в тот же день мы подготовим 3 варианта маршрута под ваши даты, уровень отелей и бюджет.',
    tr: 'Evet! İletişim sayfasındaki "Özel Tur Talebi" formunu doldurun veya WhatsApp üzerinden yazın — istediğiniz ülke, otel seviyesi ve bütçeye uygun 3 farklı teklifi aynı gün sunuyoruz.',
  },

  // Packages (15-23)
  'Amalfi · Komo gölü · Lütsern': {
    en: 'Amalfi · Lake Como · Lucerne',
    ru: 'Амальфи · Озеро Комо · Люцерн',
    tr: 'Amalfi · Como Gölü · Luzern',
  },
  'Yeni evlilər üçün fərdi transfer, panoramik 5★ süit otaqlar, romantik yaxta gəzintisi və tam Şengen viza müşayiəti.': {
    en: 'Private transfers for newlyweds, panoramic 5★ suites, a romantic yacht cruise, and full Schengen visa support.',
    ru: 'Индивидуальный трансфер для молодожёнов, панорамные люксы 5★, романтическая прогулка на яхте и полная визовая поддержка Шенген.',
    tr: 'Yeni evliler için özel transfer, panoramik 5★ süit odalar, romantik yat turu ve tam Schengen vize desteği.',
  },
  'Bal Ayı Paketi': {
    en: 'Honeymoon Package',
    ru: 'Свадебный пакет',
    tr: 'Balayı Paketi',
  },
  'Dubay, Palm Jumeirah': {
    en: 'Dubai, Palm Jumeirah',
    ru: 'Дубай, Палм-Джумейра',
    tr: 'Dubai, Palm Jumeirah',
  },
  'Aquaventure su parkı biletləri, birbaşa AZAL uçuşu, 5★ çimərlik kurortu və fərdi hava limanı transferi hamısı bir qiymətdə.': {
    en: 'Aquaventure Waterpark tickets, direct AZAL flights, 5★ beachfront resort, and private airport transfers all in one price.',
    ru: 'Билеты в аквапарк Aquaventure, прямой рейс AZAL, пляжный курорт 5★ и индивидуальный трансфер из аэропорта в одной цене.',
    tr: 'Aquaventure su parkı biletleri, direkt AZAL uçuşu, 5★ sahil oteli ve özel havalimanı transferi tek fiyatta.',
  },
  'Ailəvi Paket': {
    en: 'Family Package',
    ru: 'Семейный пакет',
    tr: 'Aile Paketi',
  },
  'Azərbaycan Bölgələri': {
    en: 'Azerbaijan Regions',
    ru: 'Регионы Азербайджана',
    tr: 'Azerbaycan Bölgeleri',
  },
  'Bakıdan fərdi sürücülü Mercedes V-Class, 5★ Şahdağ və Tufandağ otelləri, xizək pass, SPA və Şəki qastronomiya proqramı.': {
    en: 'Private chauffeured Mercedes V-Class from Baku, 5★ Shahdag & Tufandag hotels, ski pass, SPA, and Sheki gastronomy program.',
    ru: 'Индивидуальный Mercedes V-Class с водителем из Баку, отели 5★ в Шахдаге и Туфандаге, ски-пасс, СПА и гастрономическая программа в Шеки.',
    tr: 'Bakü’den özel şoförlü Mercedes V-Class, 5★ Şahdağ ve Tufandağ otelleri, kayak bileti, SPA ve Şeki gastronomi programı.',
  },
  'Tam Paket': {
    en: 'Full Package',
    ru: 'Полный пакет',
    tr: 'Tam Paket',
  },

  // Blog posts (24-38)
  '2026-cı ildə Şengen Vizası Almaq Üçün Tam Bələdçi və Sənəd Siyahısı': {
    en: 'Complete 2026 Guide and Document Checklist for Obtaining a Schengen Visa',
    ru: 'Полное руководство по получению визы Шенген в 2026 году и список документов',
    tr: '2026 Yılında Schengen Vizesi Almak İçin Eksiksiz Rehber ve Evrak Listesi',
  },
  'İtaliya, Fransa, İsveçrə və İspaniya səfirliklərinə müraciət zamanı ən çox yol verilən səhvlər və təsdiq şansını 98%-ə çatdıran məsləhətlər.': {
    en: 'Most common mistakes when applying to Italian, French, Swiss, and Spanish embassies — plus tips that raise approval rates to 98%.',
    ru: 'Самые частые ошибки при подаче в посольства Италии, Франции, Швейцарии и Испании и советы, повышающие шанс одобрения до 98%.',
    tr: 'İtalya, Fransa, İsviçre ve İspanya konsolosluklarına başvururken en sık yapılan hatalar ve onay şansını %98’e çıkaran ipuçları.',
  },
  'Avropaya səyahət planlaşdıran Azərbaycan vətəndaşları üçün Şengen vizasının düzgün hazırlanması səfərin ən vacib mərhələsidir.\n\n1. İş yerindən arayış və bank çıxarışı: Son 3 ayın əməkhaqqı hərəkəti və səfər günlərinə uyğun kifayət qədər balans (günlük minimum 70–100 € ekvivalenti) göstərilməlidir.\n\n2. Real marşrut və təsdiqli otel bronu: Səfirliklər məntiqli uçuş ardıcıllığına və ləğv edilməmiş otel təsdiqlərinə xüsusi diqqət yetirir.\n\n3. Səyahət sığortası: Minimum 30,000 € təminatlı və bütün Şengen zonasını əhatə edən polis təqdim edilməlidir.\n\nTarland Travel viza mütəxəssisləri sənədlərinizi müraciətdən əvvəl tam yoxlayır, səfirlik görüşünü təyin edir və sizi hər mərhələdə müşayiət edir.': {
    en: 'For travelers planning a European getaway, proper Schengen visa preparation is the most critical step of the journey.\n\n1. Employment Letter & Bank Statement: Show salary movements for the past 3 months and a sufficient balance matching your stay (at least €70–€100 equivalent per day).\n\n2. Realistic Itinerary & Confirmed Hotels: Embassies pay close attention to logical flight sequences and active, uncancelled hotel bookings.\n\n3. Travel Insurance: Provide a policy with minimum €30,000 coverage valid across the entire Schengen Area.\n\nTarland Travel visa specialists thoroughly audit your file before submission, schedule your embassy appointment, and support you at every step.',
    ru: 'Для путешественников, планирующих поездку в Европу, грамотная подготовка документов на визу Шенген — ключевой этап.\n\n1. Справка с работы и выписка из банка: Необходимо показать движение зарплаты за последние 3 месяца и достаточный остаток (минимум эквивалент 70–100 € в день).\n\n2. Реальный маршрут и подтверждённые отели: Посольства внимательно проверяют логику перелётов и действующие бронирования отелей.\n\n3. Туристическая страховка: Полис с покрытием от 30 000 €, действующий на всей территории Шенгенской зоны.\n\nВизовые эксперты Tarland Travel заранее проверяют весь пакет документов, записывают вас на подачу и сопровождают на каждом этапе.',
    tr: 'Avrupa seyahati planlayan yolcular için Schengen vizesinin eksiksiz hazırlanması yolculuğun en kritik aşamasıdır.\n\n1. İş Yeri Yazısı ve Banka Dökümü: Son 3 aylık maaş hareketleri ve seyahat günlerine uygun yeterli bakiye (günlük en az 70–100 € karşılığı) gösterilmelidir.\n\n2. Gerçekçi Rota ve Onaylı Otel Rezervasyonu: Konsolosluklar mantıklı uçuş sırasına ve iptal edilmemiş otel onaylarına özellikle dikkat eder.\n\n3. Seyahat Sağlık Sigortası: Tüm Schengen bölgesini kapsayan en az 30.000 € teminatlı poliçe sunulmalıdır.\n\nTarland Travel vize uzmanları başvuru öncesi evraklarınızı eksiksiz kontrol eder, konsolosluk randevunuzu alır ve her aşamada yanınızda olur.',
  },
  'Kapadokyaya Nə Vaxt Getməli? Hava Şarları və Mağara Otelləri Haqqında Hər Şey': {
    en: 'When to Visit Cappadocia? Everything About Hot Air Balloons and Cave Hotels',
    ru: 'Когда ехать в Каппадокию? Всё о воздушных шарах и пещерных отелях',
    tr: 'Kapadokya’ya Ne Zaman Gidilmeli? Sıcak Hava Balonları ve Mağara Otelleri Hakkında Her Şey',
  },
  'Aprel-İyun və Sentyabr-Oktyabr aylarında hava şarlarının uçuş ehtimalı, ən gözəl mənzərəli terraslar və büdcə planlaması.': {
    en: 'Hot air balloon flight odds in April–June and September–October, the most scenic sunrise terraces, and budget planning.',
    ru: 'Вероятность полётов на шарах в апреле–июне и сентябре–октябре, лучшие видовые террасы и планирование бюджета.',
    tr: 'Nisan–Haziran ve Eylül–Ekim aylarında balon uçuş olasılığı, en güzel gün doğumu terasları ve bütçe planlaması.',
  },
  'Kapadokya ilin bütün fəsillərində gözəl olsa da, hava şarlarının uçuşu küləyin sürətindən birbaşa asılıdır. Yazın sonu və payızın əvvəli ən stabil hava şəraitini təqdim edir.\n\nGöreme və Uçhisarda mağara otel seçərkən terasın gün doğumu istiqamətinə baxmasına diqqət edin. Ən azı 3 gecə qalmaq tövsiyə olunur ki, bir səhər külək səbəbindən uçuş təxirə salınsa belə növbəti səhər şansı qalsın.': {
    en: 'While Cappadocia is magical in every season, hot air balloon departures depend directly on wind speed. Late spring and early autumn offer the most stable weather.\n\nWhen booking a cave hotel in Göreme or Uçhisar, make sure the terrace faces sunrise. Staying at least 3 nights ensures you still have another morning to fly even if one dawn is rescheduled due to wind.',
    ru: 'Хотя Каппадокия прекрасна в любое время года, вылеты воздушных шаров напрямую зависят от скорости ветра. Конец весны и начало осени предлагают самые стабильные погодные условия.\n\nВыбирая пещерный отель в Гёреме или Учхисаре, обратите внимание, чтобы терраса выходила на рассвет. Рекомендуется планировать минимум 3 ночи, чтобы иметь запасное утро на случай переноса полёта из-за ветра.',
    tr: 'Kapadokya yılın her mevsiminde büyüleyici olsa da sıcak hava balonlarının kalkışı doğrudan rüzgar hızına bağlıdır. İlkbahar sonu ve sonbahar başı en dengeli hava koşullarını sunar.\n\nGöreme ve Uçhisar’da mağara oteli seçerken terasın gün doğumuna bakmasına dikkat edin. Rüzgar nedeniyle bir sabah uçuş iptal olursa ertesi sabah şansınız olması için en az 3 gece konaklamanız önerilir.',
  },
  'Dubayda Mütləq Görülməli 7 Yeni Məkan və Ailəvi İstirahət Tövsiyələri': {
    en: '7 Must-See New Attractions in Dubai and Family Vacation Tips',
    ru: '7 новых мест в Дубае, которые стоит увидеть, и советы для семейного отдыха',
    tr: 'Dubai’de Mutlaka Görülmesi Gereken 7 Yeni Nokta ve Aile Tatili Önerileri',
  },
  'Gələcəyin Muzeyindən Aura Skypool panoramasına, Palm Jumeirah çimərliklərindən səhra safarisinə qədər ən aktual bələdçi.': {
    en: 'An up-to-date guide from the Museum of the Future and Aura Skypool views to Palm Jumeirah beaches and desert safaris.',
    ru: 'Актуальный гид от Музея будущего и панорамы Aura Skypool до пляжей Палм-Джумейры и пустынного сафари.',
    tr: 'Geleceğin Müzesi’nden Aura Skypool manzarasına, Palm Jumeirah plajlarından çöl safarisine en güncel rehber.',
  },
  'Bakıdan cəmi 3 saatlıq birbaşa uçuşla çata biləcəyiniz Dubay hər il yeni dünya rekordları və mədəni məkanlarla səyahətçiləri heyrətləndirir.\n\nAiləvi səfərlər üçün Dubai Marina və Palm Jumeirah bölgələrində çimərliyə birbaşa çıxışı olan otellər seçmək gündəlik transfer vaxtına böyük qənaət edir.': {
    en: 'Just a 3-hour direct flight from Baku, Dubai amazes travelers every year with new world records and cultural landmarks.\n\nFor family holidays, choosing beachfront resorts in Dubai Marina or Palm Jumeirah saves considerable daily transfer time.',
    ru: 'Дубай, до которого всего 3 часа прямого перелёта из Баку, каждый год удивляет новыми мировыми рекордами и культурными пространствами.\n\nДля семейных поездок выбор отелей с прямым выходом к пляжу в районах Dubai Marina и Palm Jumeirah существенно экономит время на ежедневных трансферах.',
    tr: 'Bakü’den yalnızca 3 saatlik direkt uçuşla ulaşabileceğiniz Dubai, her yıl yeni dünya rekorları ve kültürel mekanlarla gezginleri büyülüyor.\n\nAile tatillerinde Dubai Marina ve Palm Jumeirah bölgelerinde plaja doğrudan erişimi olan otelleri seçmek günlük transfer süresinden büyük tasarruf sağlar.',
  },
  'Azərbaycanda Qış İstirahəti: Şahdağ Yoxsa Tufandağ? Müqayisəli Bələdçi': {
    en: 'Winter Getaways in Azerbaijan: Shahdag or Tufandag? Comparison Guide',
    ru: 'Зимний отдых в Азербайджане: Шахдаг или Туфандаг? Сравнительный гид',
    tr: 'Azerbaycan’da Kış Tatili: Şahdağ mı Tufandağ mı? Karşılaştırmalı Rehber',
  },
  'Xizək yolları, 5★ otellər, uşaqlar üçün əyləncələr və Şəki qastronomiya dayanacaqları ilə ideal qış həftəsonu planı.': {
    en: 'The ideal winter weekend plan featuring ski slopes, 5★ hotels, kids’ activities, and Sheki gastronomy stops.',
    ru: 'Идеальный план зимних выходных: горнолыжные трассы, отели 5★, развлечения для детей и гастрономические остановки в Шеки.',
    tr: 'Kayak pistleri, 5★ oteller, çocuklar için aktiviteler ve Şeki gastronomi duraklarıyla ideal kış hafta sonu planı.',
  },
  'Şahdağ geniş xizək trasları və Alp üslublu şale otelləri ilə idman həvəskarlarının, Qəbələ Tufandağ isə meşə mənzərəli kanat yolları və Nohurgöl sakitliyi ilə ailələrin sevimlisidir.\n\nTarland Travel-in 3 günlük kombinə edilmiş VIP marşrutu ilə hər iki kurortu tək səfərdə kəşf edə bilərsiniz.': {
    en: 'Shahdag attracts ski enthusiasts with its wide slopes and Alpine-style chalet hotels, while Gabala’s Tufandag is a family favorite with forested cable cars and serene Lake Nohur.\n\nWith Tarland Travel’s 3-day combined VIP itinerary, you can experience both mountain resorts in a single trip.',
    ru: 'Шахдаг привлекает любителей активного отдыха широкими лыжными трассами и альпийскими шале-отелями, а Туфандаг в Габале обожают семьи за лесные канатные дороги и спокойствие озера Нохур.\n\nС комбинированным 3-дневным VIP-маршрутом Tarland Travel вы сможете открыть оба курорта за одну поездку.',
    tr: 'Şahdağ geniş kayak pistleri ve Alp tarzı şale otelleriyle spor tutkunlarının, Gebele Tufandağ ise orman manzaralı teleferikleri ve Nohur Gölü’nün huzuruyla ailelerin favorisidir.\n\nTarland Travel’ın 3 günlük kombine VIP rotasıyla her iki dağı tek seyahatte keşfedebilirsiniz.',
  },
  'Yaponiya Sakura Mövsümünə Necə Hazırlaşmalı? Kioto və Tokio Marşrutu': {
    en: 'How to Prepare for Japan’s Sakura Season? Kyoto & Tokyo Itinerary',
    ru: 'Как подготовиться к сезону сакуры в Японии? Маршрут Киото и Токио',
    tr: 'Japonya Sakura Sezonuna Nasıl Hazırlanmalı? Kyoto ve Tokyo Rotası',
  },
  'Albalı çiçəklərinin açma təqvimi, Shinkansen qatar biletləri və Kiotoda izdihamdan uzaq ən fotojenik küçələr.': {
    en: 'Cherry blossom bloom calendar, Shinkansen bullet train tickets, and Kyoto’s most photogenic crowd-free streets.',
    ru: 'Календарь цветения сакуры, билеты на скоростные поезда Shinkansen и самые фотогеничные тихие улочки Киото.',
    tr: 'Kiraz çiçeği açma takvimi, Shinkansen hızlı tren biletleri ve Kyoto’nun kalabalıktan uzak en fotojenik sokakları.',
  },
  'Yaponiyada sakura mövsümü adətən martın sonundan aprelin ortalarınadək davam edir. Bu dövrdə mərkəzi otellər aylar öncədən dolduğu üçün erkən rezervasiya həm qiymət, həm də seçim baxımından böyük üstünlük verir.': {
    en: 'Japan’s cherry blossom season typically runs from late March through mid-April. Because central hotels sell out months ahead, early booking gives you a major advantage in both pricing and availability.',
    ru: 'Сезон цветения сакуры в Японии обычно длится с конца марта до середины апреля. Центральные отели раскупаются за месяцы вперёд, поэтому раннее бронирование даёт заметное преимущество в цене и выборе.',
    tr: 'Japonya’da sakura sezonu genellikle Mart sonundan Nisan ortasına kadar sürer. Merkezi oteller aylar öncesinden dolduğu için erken rezervasyon hem fiyat hem de seçenek açısından büyük avantaj sağlar.',
  },

  // Services (39-81)
  'Viza Dəstəyi (Şengen, ABŞ, Böyük Britaniya)': {
    en: 'Visa Support (Schengen, USA, UK)',
    ru: 'Визовая поддержка (Шенген, США, Великобритания)',
    tr: 'Vize Desteği (Schengen, ABD, Birleşik Krallık)',
  },
  '98.4% təsdiq göstəricisi ilə sənədlərin yoxlanılması, anket doldurulması, səfirlik görüşü və tərcümə xidməti.': {
    en: 'Document verification, application forms, embassy appointment booking, and translation with a 98.4% approval rate.',
    ru: 'Проверка документов, заполнение анкет, запись в посольство и переводы с показателем одобрения 98,4%.',
    tr: '%98,4 onay oranıyla evrak kontrolü, başvuru formu doldurma, konsolosluk randevusu ve tercüme hizmeti.',
  },
  'Şengen zonası ölkələri, Böyük Britaniya, ABŞ, Yaponiya və Kanada vizaları üçün tam rəsmi konsultasiya və sənəd hazırlığı. Hər müraciət fərdi viza mütəxəssisi tərəfindən yoxlanılır.': {
    en: 'Comprehensive consultation and document preparation for Schengen, UK, USA, Japan, and Canada visas. Every file is audited by a dedicated visa specialist.',
    ru: 'Полная официальная консультация и подготовка документов на визы Шенген, Великобритании, США, Японии и Канады. Каждую заявку проверяет персональный визовый эксперт.',
    tr: 'Schengen bölgesi ülkeleri, Birleşik Krallık, ABD, Japonya ve Kanada vizeleri için eksiksiz danışmanlık ve evrak hazırlığı. Her dosya özel vize uzmanı tarafından incelenir.',
  },
  'Səfirlik və VFS Global görüşünün təyini': {
    en: 'Embassy and VFS Global appointment scheduling',
    ru: 'Запись на приём в посольство и VFS Global',
    tr: 'Konsolosluk ve VFS Global randevu planlaması',
  },
  'Ərizə anketinin peşəkar doldurulması': {
    en: 'Professional application form completion',
    ru: 'Профессиональное заполнение визовой анкеты',
    tr: 'Başvuru formunun profesyonel şekilde doldurulması',
  },
  'Otel və aviabilet bron təsdiqləri': {
    en: 'Verified hotel and flight booking confirmations',
    ru: 'Подтверждения бронирования отелей и авиабилетов',
    tr: 'Onaylı otel ve uçak bileti rezervasyon belgeleri',
  },
  'Səyahət marşrutu və sığorta polisinin hazırlanması': {
    en: 'Travel itinerary and compliant insurance policy preparation',
    ru: 'Подготовка маршрутного листа и страхового полиса',
    tr: 'Seyahat rotası ve sigorta poliçesinin hazırlanması',
  },
  'Xidmət haqqı: ₼ 85-dən başlayaraq (səfirlik rüsumu əlavədir)': {
    en: 'Service fee: starting from ₼ 85 (embassy fee excluded)',
    ru: 'Стоимость услуги: от ₼ 85 (консульский сбор оплачивается отдельно)',
    tr: 'Hizmet bedeli: ₼ 85’ten başlayan fiyatlarla (konsolosluk harcı hariçtir)',
  },
  'Aviabilet Satışı (IATA Akkreditə)': {
    en: 'Flight Ticketing (IATA Accredited)',
    ru: 'Авиабилеты (аккредитация IATA)',
    tr: 'Uçak Bileti Satışı (IATA Akrediteli)',
  },
  'AZAL, Turkish Airlines, Emirates, Qatar Airways və 150+ aviaşirkətdən korporativ və fərdi tariflərlə biletlər.': {
    en: 'Individual and corporate fares across AZAL, Turkish Airlines, Emirates, Qatar Airways, and 150+ global airlines.',
    ru: 'Индивидуальные и корпоративные тарифы AZAL, Turkish Airlines, Emirates, Qatar Airways и более 150 авиакомпаний.',
    tr: 'AZAL, Turkish Airlines, Emirates, Qatar Airways ve 150+ havayolundan bireysel ve kurumsal tarifeli biletler.',
  },
  'Birbaşa IATA sisteminə çıxışımız sayəsində gizli komissiyasız, tarix dəyişikliyi və baqaj şərtləri tam izah edilmiş aviabiletlər təqdim edirik. 7/24 uçuş dəstəyi daxildir.': {
    en: 'Through direct IATA access, we issue flight tickets with zero hidden fees and transparent baggage and change rules — backed by 24/7 flight support.',
    ru: 'Благодаря прямому доступу к системе IATA мы оформляем авиабилеты без скрытых комиссий с понятными условиями багажа и обмена и круглосуточной поддержкой.',
    tr: 'Doğrudan IATA sistemine erişimimiz sayesinde gizli komisyon olmadan, bagaj ve değişiklik kuralları açıkça belirtilmiş uçak biletleri ve 7/24 uçuş desteği sunuyoruz.',
  },
  'Ən optimal marşrut və qiymət müqayisəsi': {
    en: 'Optimal routing and fare comparison',
    ru: 'Подбор оптимального маршрута и сравнение тарифов',
    tr: 'En uygun rota ve fiyat karşılaştırması',
  },
  'Onlayn qeydiyyat (check-in) və yer seçimi': {
    en: 'Online check-in and seat selection',
    ru: 'Онлайн-регистрация (check-in) и выбор мест',
    tr: 'Online check-in ve koltuk seçimi',
  },
  'Tarix dəyişikliyi və qaytarılma dəstəyi': {
    en: 'Date change and ticket refund assistance',
    ru: 'Поддержка при обмене даты и возврате билетов',
    tr: 'Tarih değişikliği ve bilet iadesi desteği',
  },
  'Rəsmi aviaşirkət tarifi ilə, əlavə gizli ödənişsiz': {
    en: 'Official airline fares with zero hidden charges',
    ru: 'По официальным тарифам авиакомпаний без скрытых доплат',
    tr: 'Resmi havayolu tarifesiyle, gizli ek ücret olmadan',
  },
  'Otel Rezervasiyası': {
    en: 'Hotel Reservations',
    ru: 'Бронирование отелей',
    tr: 'Otel Rezervasyonu',
  },
  'Dünya üzrə 500,000+ otel və kurortda birbaşa partnyor qiymətləri, erkən qeydiyyat və otaq yeniləmə üstünlükləri.': {
    en: 'Direct partner rates at 500,000+ hotels and resorts worldwide, with early check-in and room upgrade privileges.',
    ru: 'Прямые партнёрские тарифы в 500 000+ отелях и курортах мира, ранний заезд и привилегии апгрейда номера.',
    tr: 'Dünya genelinde 500.000+ otel ve tatil köyünde doğrudan partner fiyatları, erken giriş ve oda yükseltme ayrıcalıkları.',
  },
  'Həm şəhər butik otelləri, həm də dənizkənarı All-Inclusive kurortlar üçün B2B tərəfdaş bazamızdan onlayn portallardan daha sərfəli qiymətlər əldə edin.': {
    en: 'Access better-than-OTA pricing on boutique city hotels and beachfront All-Inclusive resorts through our global B2B partner network.',
    ru: 'Получайте более выгодные цены на городские бутик-отели и пляжные курорты All-Inclusive из нашей B2B-базы партнёров по сравнению с онлайн-агрегаторами.',
    tr: 'Şehir içi butik otellerden sahil Her Şey Dahil tesislere kadar global B2B ağımızla online portallardan daha avantajlı fiyatlar elde edin.',
  },
  'Rəsmi vauçer və otellə birbaşa təsdiq': {
    en: 'Official voucher and direct hotel confirmation',
    ru: 'Официальный ваучер и прямое подтверждение от отеля',
    tr: 'Resmi voucher ve otelden doğrudan onay',
  },
  'Bal ayı və ailəvi otaqlar üçün xüsusi sorğular': {
    en: 'Special requests for honeymoon and family suites',
    ru: 'Особые пожелания для молодожёнов и семейных номеров',
    tr: 'Balayı ve aile odaları için özel talepler',
  },
  'Pulsuz ləğv seçimli tariflər': {
    en: 'Flexible rates with free cancellation options',
    ru: 'Гибкие тарифы с бесплатной отменой',
    tr: 'Ücretsiz iptal seçenekli esnek tarifeler',
  },
  'Büdcənizə uyğun 3★, 4★ və 5★ seçimlər': {
    en: '3★, 4★, and 5★ options tailored to your budget',
    ru: 'Варианты 3★, 4★ и 5★ под ваш бюджет',
    tr: 'Bütçenize uygun 3★, 4★ ve 5★ seçenekler',
  },
  'VIP Transfer və Avtomobil İcarəsi': {
    en: 'VIP Transfers & Car Rental',
    ru: 'VIP-трансферы и аренда авто',
    tr: 'VIP Transfer ve Araç Kiralama',
  },
  'Hava limanında adınızla qarşılanma, Mercedes E/S/V-Class avtomobilləri və Avropa üzrə şəhərlərarası transferlər.': {
    en: 'Name-board airport meet & greet, Mercedes E/S/V-Class fleet, and intercity transfers across Europe.',
    ru: 'Встреча в аэропорту с именной табличкой, автомобили Mercedes E/S/V-Class и междугородние трансферы по Европе.',
    tr: 'Havalimanında isimle karşılama, Mercedes E/S/V-Class araçlar ve Avrupa genelinde şehirlerarası transferler.',
  },
  'Uçuşunuz geciksə belə sürücümüz sizi hava limanında gözləyir. Bakıda və bütün əsas Avropa, Türkiyə və Dubay şəhərlərində zəmanətli transfer.': {
    en: 'Even if your flight is delayed, your chauffeur waits at arrivals. Guaranteed private transfers in Baku and across Europe, Turkey, and Dubai.',
    ru: 'Даже при задержке рейса водитель дождётся вас в аэропорту. Гарантированные трансферы в Баку, Европе, Турции и Дубае.',
    tr: 'Uçuşunuz gecikse bile şoförümüz sizi havalimanında bekler. Bakü ile Avrupa, Türkiye ve Dubai’nin tüm ana şehirlerinde garantili transfer.',
  },
  'Hava limanında lövhə ilə qarşılanma': {
    en: 'Airport arrivals meet & greet with name sign',
    ru: 'Встреча в аэропорту с именной табличкой',
    tr: 'Havalimanında isimli tabela ile karşılama',
  },
  'Uçuş izləmə və pulsuz 60 dəqiqə gözləmə': {
    en: 'Live flight tracking and 60 minutes free waiting time',
    ru: 'Отслеживание рейса и 60 минут бесплатного ожидания',
    tr: 'Canlı uçuş takibi ve 60 dakika ücretsiz bekleme',
  },
  'Uşaq oturacağı və Wi-Fi imkanı': {
    en: 'Child seat and onboard Wi-Fi available',
    ru: 'Детское кресло и Wi-Fi в автомобиле',
    tr: 'Çocuk koltuğu ve araç içi Wi-Fi imkanı',
  },
  'Bakı hava limanı transferi ₼ 45-dən başlayaraq': {
    en: 'Baku airport transfers starting from ₼ 45',
    ru: 'Трансфер из аэропорта Баку от ₼ 45',
    tr: 'Bakü havalimanı transferi ₼ 45’ten başlayan fiyatlarla',
  },
  'Səyahət Sığortası': {
    en: 'Travel Insurance',
    ru: 'Туристическая страховка',
    tr: 'Seyahat Sigortası',
  },
  'Şengen səfirlik tələblərinə tam uyğun 30,000 € – 100,000 € təminatlı tibbi, baqaj və uçuş ləğvi sığortası.': {
    en: 'Embassy-compliant medical, baggage, and trip cancellation insurance with €30,000 – €100,000 coverage.',
    ru: 'Медицинское страхование, защита багажа и отмена поездки на 30 000 € – 100 000 €, соответствующее требованиям Шенгена.',
    tr: 'Schengen konsolosluk şartlarına tam uyumlu 30.000 € – 100.000 € teminatlı sağlık, bagaj ve uçuş iptal sigortası.',
  },
  'Xaricdə baş verə biləcək gözlənilməz tibbi xərclərdən, baqaj itkisindən və səfər ləğvindən tam qorunun. Polis 5 dəqiqə ərzində WhatsApp və e-poçtla göndərilir.': {
    en: 'Stay fully protected abroad against unexpected medical bills, lost luggage, and trip cancellation. Your policy is delivered within 5 minutes via WhatsApp and email.',
    ru: 'Надёжная защита за границей от непредвиденных медицинских расходов, утери багажа и отмены поездки. Полис отправляется в WhatsApp и на e-mail за 5 минут.',
    tr: 'Yurt dışında yaşanabilecek beklenmedik sağlık masraflarına, bagaj kaybına ve seyahat iptaline karşı tam koruma sağlayın. Poliçe 5 dakika içinde WhatsApp ve e-posta ile iletilir.',
  },
  '30,000 € – 100,000 € tibbi yardım təminatı': {
    en: '€30,000 – €100,000 emergency medical coverage',
    ru: 'Медицинское покрытие 30 000 € – 100 000 €',
    tr: '30.000 € – 100.000 € acil sağlık teminatı',
  },
  '24/7 beynəlxalq assistans xətti': {
    en: '24/7 international emergency assistance hotline',
    ru: 'Круглосуточная международная линия ассистанса 24/7',
    tr: '7/24 uluslararası acil destek hattı',
  },
  'Xizək və aktiv idman əlavəsi': {
    en: 'Optional ski and active sports add-on',
    ru: 'Дополнительное покрытие для лыж и активного спорта',
    tr: 'Kayak ve aktif spor ek teminatı',
  },
  'Günlük ₼ 2.50-dən başlayaraq': {
    en: 'Starting from ₼ 2.50 per day',
    ru: 'От ₼ 2,50 в день',
    tr: 'Günlük ₼ 2,50’den başlayan fiyatlarla',
  },
  'Korporativ Səyahət & Fərdi Tur Planlaması': {
    en: 'Corporate Travel & Bespoke Tour Planning',
    ru: 'Корпоративный туризм и индивидуальные туры',
    tr: 'Kurumsal Seyahat & Özel Tur Planlaması',
  },
  'Şirkətlər üçün MICE, konfrans, ezamiyyət idarəçiliyi, qruplara 15%-dək endirim və rəsmi müqavilə əsasında xidmət.': {
    en: 'MICE events, conferences, business travel management, up to 15% group discounts, and contract-based corporate service.',
    ru: 'MICE-мероприятия, конференции, деловые командировки, скидки для групп до 15% и обслуживание по официальному договору.',
    tr: 'Şirketler için MICE, konferans, iş seyahati yönetimi, gruplara %15’e varan indirim ve resmi sözleşmeli hizmet.',
  },
  'Şirkət rəhbərləri və komandalar üçün xüsusi menecer, aylıq hesabatlılıq, rəsmi elektron qaimə-faktura və təcili bilet dəyişikliyi zəmanəti.': {
    en: 'Dedicated account manager for executives and teams, monthly reporting, official e-invoicing, and urgent ticket change guarantees.',
    ru: 'Персональный менеджер для руководства и команд, ежемесячная отчётность, официальные электронные счета-фактуры и срочный обмен билетов.',
    tr: 'Şirket yöneticileri ve ekipler için özel hesap yöneticisi, aylık raporlama, resmi e-fatura ve acil bilet değişikliği garantisi.',
  },
  'Fərdi korporativ menecer və 7/24 WhatsApp xətti': {
    en: 'Dedicated corporate manager & 24/7 WhatsApp desk',
    ru: 'Персональный корпоративный менеджер и линия WhatsApp 24/7',
    tr: 'Özel kurumsal yönetici ve 7/24 WhatsApp hattı',
  },
  'Qrup sifarişlərində 15%-dək xüsusi tariflər': {
    en: 'Special corporate tariffs up to 15% off for groups',
    ru: 'Специальные тарифы со скидкой до 15% для групп',
    tr: 'Grup rezervasyonlarında %15’e kadar özel tarifeler',
  },
  'Rəsmi elektron qaimə və müqavilə': {
    en: 'Official e-invoicing and corporate service contract',
    ru: 'Официальный договор и электронные счета-фактуры',
    tr: 'Resmi e-fatura ve kurumsal hizmet sözleşmesi',
  },
  'Korporativ müqavilə əsasında fərdi şərtlər': {
    en: 'Tailored terms under a corporate agreement',
    ru: 'Индивидуальные условия по корпоративному договору',
    tr: 'Kurumsal sözleşme kapsamında özel koşullar',
  },

  // Team roles (82-85)
  'Təsisçi & İcraçı Direktor': {
    en: 'Founder & CEO',
    ru: 'Основатель и генеральный директор',
    tr: 'Kurucu & Genel Müdür',
  },
  'Baş Viza & Avropa Mütəxəssisi': {
    en: 'Head of Visa & Europe Operations',
    ru: 'Ведущий эксперт по визам и Европе',
    tr: 'Kıdemli Vize & Avrupa Uzmanı',
  },
  'Korporativ & MICE Rəhbəri': {
    en: 'Head of Corporate & MICE',
    ru: 'Руководитель корпоративного отдела и MICE',
    tr: 'Kurumsal & MICE Direktörü',
  },
  'Lüks Turlar & Bal Ayı Dizayneri': {
    en: 'Luxury Tours & Honeymoon Designer',
    ru: 'Дизайнер люксовых туров и свадебных путешествий',
    tr: 'Lüks Turlar & Balayı Tasarımcısı',
  },

  // Testimonials (86-89)
  'Şengen vizasından tutmuş Romadakı otelimizin yerləşməsinə qədər hər detal qüsursuz planlanmışdı. Bələdçimiz sayəsində heç bir muzeydə növbə gözləmədik. Növbəti səfərimiz mütləq İsveçrə olacaq!': {
    en: 'Every single detail from our Schengen visa to our central Rome hotel was flawlessly planned. Thanks to our guide, we skipped every museum line. Switzerland is definitely our next trip!',
    ru: 'Каждая деталь — от визы Шенген до расположения отеля в Риме — была спланирована безупречно. Благодаря гиду мы нигде не стояли в очередях. Следующей поездкой точно будет Швейцария!',
    tr: 'Schengen vizesinden Roma’daki otelimizin konumuna kadar her detay kusursuz planlanmıştı. Rehberimiz sayesinde hiçbir müzede sıra beklemedik. Bir sonraki seyahatimiz kesinlikle İsviçre olacak!',
  },
  'Bal ayımızı Tarland Travel-ə etibar etdik və gözləntilərimizdən qat-qat artıq qarşılandı. Ubuddakı özəl hovuzlu villa və 7/24 WhatsApp dəstəyi bizi özümüzü tam təhlükəsiz hiss etdirdi.': {
    en: 'We entrusted our honeymoon to Tarland Travel and it exceeded every expectation. The private pool villa in Ubud and 24/7 WhatsApp support made us feel completely cared for.',
    ru: 'Мы доверили свой медовый месяц Tarland Travel, и поездка превзошла все ожидания. Вилла с частным бассейном в Убуде и поддержка в WhatsApp 24/7 подарили полное спокойствие.',
    tr: 'Balayımızı Tarland Travel’a emanet ettik ve beklentilerimizin çok ötesinde bir deneyim yaşadık. Ubud’daki özel havuzlu villa ve 7/24 WhatsApp desteği kendimizi tamamen güvende hissettirdi.',
  },
  'Şirkətimizin 18 əməkdaşı üçün Dubay konfrans səfərini cəmi 48 saata təşkil etdilər. Rəsmi qaimə, VIP transfer və 5★ otel şərtləri tam peşəkar səviyyədə idi.': {
    en: 'They organized our Dubai conference trip for 18 team members in just 48 hours. Official invoicing, VIP transfers, and 5★ hotel arrangements were handled at a truly professional standard.',
    ru: 'Организовали конференц-поездку в Дубай для 18 сотрудников нашей компании всего за 48 часов. Официальные счета, VIP-трансфер и отель 5★ были на высшем профессиональном уровне.',
    tr: 'Şirketimizin 18 çalışanı için Dubai konferans seyahatini yalnızca 48 saatte organize ettiler. Resmi faturalandırma, VIP transfer ve 5★ otel koşulları son derece profesyoneldi.',
  },
  'Ailəlikcə Şahdağ və Qəbələ turuna qatıldıq. Avtomobil çox rahat idi, otellər əla seçilmişdi və uşaqlarımız Şəkidəki dayanacaqdan hələ də danışırlar.': {
    en: 'Our family joined the Shahdag & Gabala tour. The vehicle was super comfortable, the hotels were handpicked, and our kids still talk about our stop in Sheki.',
    ru: 'Поехали всей семьёй в тур по Шахдагу и Габале. Автомобиль был очень комфортным, отели отлично подобраны, а дети до сих пор вспоминают остановку в Шеки.',
    tr: 'Ailece Şahdağ ve Gebele turuna katıldık. Araç çok konforluydu, oteller harika seçilmişti ve çocuklarımız Şeki durağından hâlâ bahsediyor.',
  },

  // Tour 1: Italy (90-116)
  'Birbaşa AZAL uçuşu, mərkəzi 4★ otellər, Şengen viza dəstəyi və Azərbaycan dilli peşəkar bələdçi ilə 7 günlük İtaliya marşrutu.': {
    en: '7-day Italy itinerary featuring direct AZAL flights, central 4★ hotels, Schengen visa support, and an experienced guide.',
    ru: '7-дневный маршрут по Италии с прямым рейсом AZAL, центральными отелями 4★, визовой поддержкой Шенген и профессиональным гидом.',
    tr: 'Direkt AZAL uçuşu, merkezi 4★ oteller, Schengen vize desteği ve deneyimli rehber eşliğinde 7 günlük İtalya rotası.',
  },
  'Qədim Romanın möhtəşəm Kolizeyindən İntibahın beşiyi Florensiyaya, oradan isə Venesiyanın romantik kanallarına uzanan unudulmaz zəmanətli qrup turu. Bütün sürətli qatar biletləri, şəhərdaxili ekskursiyalar və muzeylərə növbəsiz girişlər proqrama daxildir.': {
    en: 'An unforgettable guaranteed group tour stretching from Rome’s iconic Colosseum to Renaissance Florence and Venice’s romantic canals. High-speed rail tickets, city tours, and skip-the-line museum entries are all included.',
    ru: 'Незабываемый гарантированный групповой тур от величественного Колизея в Риме до колыбели Ренессанса Флоренции и романтических каналов Венеции. Скоростные поезда, экскурсии и вход без очереди включены.',
    tr: 'Antik Roma’nın görkemli Kolezyumu’ndan Rönesans’ın beşiği Floransa’ya ve Venedik’in romantik kanallarına uzanan unutulmaz garantili grup turu. Hızlı tren biletleri, şehir turları ve sırasız müze girişleri programa dahildir.',
  },
  'Birbaşa AZAL uçuşu': {
    en: 'Direct AZAL flight',
    ru: 'Прямой рейс AZAL',
    tr: 'Direkt AZAL uçuşu',
  },
  'Şengen vizası daxil': {
    en: 'Schengen visa support',
    ru: 'Виза Шенген включена',
    tr: 'Schengen vize destekli',
  },
  'Bakıdan Romaya uçuş və axşam gəzintisi': {
    en: 'Flight from Baku to Rome & Evening Walk',
    ru: 'Перелёт Баку — Рим и вечерняя прогулка',
    tr: 'Bakü’den Roma’ya Uçuş ve Akşam Yürüyüşü',
  },
  'Heydər Əliyev Beynəlxalq Aeroportundan birbaşa AZAL reysi ilə Romaya çatma. VIP transferlə mərkəzi 4★ otelə yerləşmə, axşam Trevi fəvvarəsi və İspan pilləkənlərində tanışlıq gəzintisi.': {
    en: 'Direct AZAL arrival in Rome from Heydar Aliyev International Airport. VIP transfer to your central 4★ hotel, followed by an evening stroll past the Trevi Fountain and Spanish Steps.',
    ru: 'Прилёт в Рим прямым рейсом AZAL из Баку. VIP-трансфер в центральный отель 4★, вечерняя прогулка к фонтану Треви и Испанской лестнице.',
    tr: 'Bakü’den direkt AZAL uçuşu ile Roma’ya varış. Merkezi 4★ otele VIP transfer, akşam Trevi Çeşmesi ve İspanyol Merdivenleri keşif yürüyüşü.',
  },
  'Antik Roma: Kolizey, Roma Forumu və Panteon': {
    en: 'Ancient Rome: Colosseum, Roman Forum & Pantheon',
    ru: 'Античный Рим: Колизей, Римский форум и Пантеон',
    tr: 'Antik Roma: Kolezyum, Roma Forumu ve Panteon',
  },
  'Növbəsiz giriş biletləri ilə Kolizey və Roma Forumunda Azərbaycan dilli bələdçi ilə dərin tarixi ekskursiya. Günorta Navona meydanında sərbəst vaxt.': {
    en: 'In-depth guided historical tour of the Colosseum and Roman Forum with skip-the-line tickets, followed by free afternoon time at Piazza Navona.',
    ru: 'Углублённая историческая экскурсия с гидом в Колизей и Римский форум без очереди. Свободное время на площади Навона днём.',
    tr: 'Sırasız giriş biletleriyle Kolezyum ve Roma Forumu’nda rehberli tarih turu. Öğleden sonra Piazza Navona’da serbest zaman.',
  },
  'Vatikan Muzeyləri və Müqəddəs Pyotr Bazilikası': {
    en: 'Vatican Museums & St. Peter’s Basilica',
    ru: 'Музеи Ватикана и собор Святого Петра',
    tr: 'Vatikan Müzeleri ve Aziz Petrus Bazilikası',
  },
  'Sistine Kapellası və Vatikan qalereyalarına ekskursiya. Axşam Trastevere məhəlləsində ənənəvi İtaliya mətbəxi dequstasiyası.': {
    en: 'Guided visit to the Sistine Chapel and Vatican galleries, followed by an authentic Italian dinner tasting in charming Trastevere.',
    ru: 'Экскурсия в Сикстинскую капеллу и галереи Ватикана. Вечером дегустация традиционной итальянской кухни в квартале Трастевере.',
    tr: 'Sistina Şapeli ve Vatikan galerileri turu. Akşam Trastevere mahallesinde geleneksel İtalyan mutfağı tadımı.',
  },
  'Sürətli qatarla Florensiya və Toskana panoraması': {
    en: 'High-Speed Train to Florence & Tuscan Panorama',
    ru: 'Скоростной поезд во Флоренцию и панорама Тосканы',
    tr: 'Hızlı Trenle Floransa ve Toskana Panoraması',
  },
  'Frecciarossa sürətli qatarı ilə 1.5 saata Florensiyaya keçid. Duomo kilsəsi, Ponte Vecchio körpüsü və Mikelancelo meydanında gün batımı.': {
    en: '1.5-hour Frecciarossa bullet train ride to Florence. Explore the Duomo, Ponte Vecchio bridge, and sunset views from Piazzale Michelangelo.',
    ru: 'Переезд во Флоренцию за 1,5 часа на скоростном поезде Frecciarossa. Собор Дуомо, мост Понте-Веккьо и закат на площади Микеланджело.',
    tr: 'Frecciarossa hızlı treniyle 1,5 saatte Floransa’ya geçiş. Duomo Katedrali, Ponte Vecchio köprüsü ve Michelangelo Meydanı’nda gün batımı.',
  },
  'Uffizi Qalereyası və Piza yarım günlük səfər': {
    en: 'Uffizi Gallery & Half-Day Pisa Excursion',
    ru: 'Галерея Уффици и полудневная поездка в Пизу',
    tr: 'Uffizi Galerisi ve Yarım Günlük Pisa Gezisi',
  },
  'İntibah dövrünün şah əsərləri ilə tanışlıq, ardınca Piza qülləsinə komfortlu transferlə ekskursiya.': {
    en: 'Discover Renaissance masterpieces at the Uffizi, followed by a comfortable excursion to the Leaning Tower of Pisa.',
    ru: 'Знакомство с шедеврами эпохи Возрождения, затем комфортный трансфер и экскурсия к Пизанской башне.',
    tr: 'Rönesans başyapıtlarıyla tanışma, ardından konforlu transferle Pisa Kulesi gezisi.',
  },
  'Venesiya kanalları, San Marko və qondola gəzintisi': {
    en: 'Venice Canals, St. Mark’s Square & Gondola Ride',
    ru: 'Каналы Венеции, площадь Сан-Марко и прогулка на гондоле',
    tr: 'Venedik Kanalları, San Marco ve Gondol Gezisi',
  },
  'Venesiyaya keçid, San Marko meydanı, Dojlar sarayı və Rialto körpüsü. Proqrama daxil romantik qondola gəzintisi.': {
    en: 'Arrival in Venice, St. Mark’s Square, Doge’s Palace, and Rialto Bridge — plus an included romantic gondola ride.',
    ru: 'Переезд в Венецию, площадь Сан-Марко, Дворец дожей и мост Риальто. В программу включена романтическая прогулка на гондоле.',
    tr: 'Venedik’e geçiş, San Marco Meydanı, Dükler Sarayı ve Rialto Köprüsü. Programa dahil romantik gondol gezisi.',
  },
  'Suvenir alış-verişi və Bakıya dönüş': {
    en: 'Souvenir Shopping & Return Flight to Baku',
    ru: 'Покупка сувениров и возвращение в Баку',
    tr: 'Hediyelik Alışverişi ve Bakü’ye Dönüş',
  },
  'Səhər yeməyindən sonra sərbəst vaxt, hava limanına transfer və Bakıya birbaşa dönüş uçuşu.': {
    en: 'Free time after breakfast, airport transfer, and direct return flight to Baku.',
    ru: 'Свободное время после завтрака, трансфер в аэропорт и прямой обратный рейс в Баку.',
    tr: 'Kahvaltı sonrası serbest zaman, havalimanı transferi ve Bakü’ye direkt dönüş uçuşu.',
  },
  'Bakı – Roma – Bakı birbaşa AZAL aviabileti (23 kq baqaj daxil)': {
    en: 'Direct Baku–Rome–Baku AZAL round-trip flight (23 kg baggage included)',
    ru: 'Прямой авиабилет AZAL Баку – Рим – Баку (багаж 23 кг включён)',
    tr: 'Bakü – Roma – Bakü direkt AZAL gidiş-dönüş uçak bileti (23 kg bagaj dahil)',
  },
  'Mərkəzi 4★ otellərdə 6 gecə yerləşmə və səhər yeməkləri': {
    en: '6 nights in central 4★ hotels with daily breakfast',
    ru: '6 ночей в центральных отелях 4★ с завтраками',
    tr: 'Merkezi 4★ otellerde 6 gece konaklama ve kahvaltılar',
  },
  'Şəhərlərarası Frecciarossa sürətli qatar biletləri': {
    en: 'Intercity Frecciarossa high-speed train tickets',
    ru: 'Билеты на скоростные поезда Frecciarossa между городами',
    tr: 'Şehirlerarası Frecciarossa hızlı tren biletleri',
  },
  'Bütün hava limanı və şəhərdaxili VIP transferlər': {
    en: 'All airport and intercity VIP transfers',
    ru: 'Все VIP-трансферы в аэропорту и между городами',
    tr: 'Tüm havalimanı ve şehir içi VIP transferler',
  },
  'Azərbaycan dilli peşəkar tur rəhbəri və lisenziyalı bələdçilər': {
    en: 'Dedicated tour leader and licensed local guides',
    ru: 'Профессиональный тур-лидер и лицензированные гиды',
    tr: 'Profesyonel tur lideri ve lisanslı yerel rehberler',
  },
  'Şengen viza sənədləşmə dəstəyi və tam səyahət sığortası': {
    en: 'Schengen visa documentation support & full travel insurance',
    ru: 'Визовая поддержка Шенген и полная туристическая страховка',
    tr: 'Schengen vize evrak desteği ve tam seyahat sigortası',
  },
  'Şengen səfirlik rüsumu (35 €)': {
    en: 'Schengen embassy fee (€35)',
    ru: 'Консульский сбор Шенген (35 €)',
    tr: 'Schengen konsolosluk harcı (35 €)',
  },
  'Şəhər turizm vergiləri (oteldə ödənilir, ~5 €/gecə)': {
    en: 'City tourist taxes (paid at hotel, ~€5/night)',
    ru: 'Городские туристические налоги (оплачиваются в отеле, ~5 €/ночь)',
    tr: 'Şehir turist vergileri (otelde ödenir, ~5 €/gece)',
  },
  'Nahar və şəxsi xərclər': {
    en: 'Lunches and personal expenses',
    ru: 'Обеды и личные расходы',
    tr: 'Öğle yemekleri ve kişisel harcamalar',
  },

  // Tour 2: Switzerland (117-132)
  'Sürix, Lütsern, İnterlaken və Lauterbrunnen vadisi — əfsanəvi panoramik Alp qatarı və 5★ dağ oteli ilə.': {
    en: 'Zurich, Lucerne, Interlaken, and Lauterbrunnen Valley with the panoramic Alpine train and 5★ mountain hotels.',
    ru: 'Цюрих, Люцерн, Интерлакен и долина Лаутербруннен с панорамным альпийским поездом и горными отелями 5★.',
    tr: 'Zürih, Luzern, Interlaken ve Lauterbrunnen Vadisi — panoramik Alp treni ve 5★ dağ otelleriyle.',
  },
  'İsveçrənin mavi buzlaq gölləri, qarlı Alp zirvələri və dünyaca məşhur qatar marşrutları boyunca lüks istirahət. Lütsern gölündə gəmi səyahəti və Yungfrauyox zirvəsinə qalxış proqrama daxildir.': {
    en: 'A luxury escape across Switzerland’s glacial lakes, snowy Alpine peaks, and iconic scenic rail routes — including a Lake Lucerne cruise and Jungfraujoch excursion.',
    ru: 'Роскошный отдых среди ледниковых озёр, снежных вершин Альп и легендарных железнодорожных маршрутов Швейцарии. Включены круиз по озеру Люцерн и подъём на Юнгфрауйох.',
    tr: 'İsviçre’nin mavi buzul gölleri, karlı Alp zirveleri ve dünyaca ünlü tren rotaları boyunca lüks bir tatil. Luzern Gölü tekne turu ve Jungfraujoch zirve çıkışı programa dahildir.',
  },
  'Turkish Airlines (1 rahat keçid)': {
    en: 'Turkish Airlines (1 smooth connection)',
    ru: 'Turkish Airlines (1 удобная пересадка)',
    tr: 'Turkish Airlines (1 konforlu aktarma)',
  },
  'VIP Tur': {
    en: 'VIP Tour',
    ru: 'VIP-тур',
    tr: 'VIP Tur',
  },
  'Sürixə gəliş və köhnə şəhər gəzintisi': {
    en: 'Arrival in Zurich & Old Town Walk',
    ru: 'Прибытие в Цюрих и прогулка по Старому городу',
    tr: 'Zürih’e Varış ve Eski Şehir Yürüyüşü',
  },
  'Sürix hava limanında qarşılanma, Limmat çayı sahili və Bahnhofstrasse gəzintisi.': {
    en: 'Zurich Airport meet & greet, scenic stroll along the Limmat River and Bahnhofstrasse.',
    ru: 'Встреча в аэропорту Цюриха, прогулка вдоль реки Лиммат и по улице Банхофштрассе.',
    tr: 'Zürih Havalimanı’nda karşılama, Limmat Nehri kıyısı ve Bahnhofstrasse gezisi.',
  },
  'Lütsern və Pilatus dağı kanat yolu': {
    en: 'Lucerne & Mount Pilatus Cable Car',
    ru: 'Люцерн и канатная дорога на гору Пилатус',
    tr: 'Luzern ve Pilatus Dağı Teleferiği',
  },
  'Kapellbrücke körpüsü, Lütsern gölündə kruiz və Alp zirvəsinə panoramik qalxış.': {
    en: 'Chapel Bridge, Lake Lucerne boat cruise, and panoramic ascent to the Alpine summit.',
    ru: 'Часовенный мост Капельбрюкке, круиз по Люцернскому озеру и панорамный подъём в Альпы.',
    tr: 'Kapellbrücke köprüsü, Luzern Gölü tekne turu ve Alp zirvesine panoramik çıkış.',
  },
  'İnterlaken və Lauterbrunnen şəlalələri': {
    en: 'Interlaken & Lauterbrunnen Waterfalls',
    ru: 'Интерлакен и водопады Лаутербруннена',
    tr: 'Interlaken ve Lauterbrunnen Şelaleleri',
  },
  'Panoramik GoldenPass qatarı ilə 72 şəlaləli Lauterbrunnen vadisinə səfər.': {
    en: 'Ride the panoramic GoldenPass train into the 72-waterfall Lauterbrunnen Valley.',
    ru: 'Поездка на панорамном поезде GoldenPass в долину Лаутербруннен с 72 водопадами.',
    tr: 'Panoramik GoldenPass treni ile 72 şelaleli Lauterbrunnen Vadisi gezisi.',
  },
  'Gediş-dönüş aviabilet və Swiss Travel Pass qatar kartı': {
    en: 'Round-trip airfare and Swiss Travel Pass rail card',
    ru: 'Авиабилеты туда-обратно и проездной Swiss Travel Pass',
    tr: 'Gidiş-dönüş uçak bileti ve Swiss Travel Pass tren kartı',
  },
  '5★ mərkəzi və Alp mənzərəli otellərdə 5 gecə yerləşmə': {
    en: '5 nights in 5★ central & Alpine-view hotels',
    ru: '5 ночей в отелях 5★ в центре и с видом на Альпы',
    tr: '5★ merkezi ve Alp manzaralı otellerde 5 gece konaklama',
  },
  'Şengen viza dəstəyi və tam tibbi sığorta': {
    en: 'Schengen visa support & full medical insurance',
    ru: 'Визовая поддержка Шенген и полная медицинская страховка',
    tr: 'Schengen vize desteği ve tam sağlık sigortası',
  },
  'Azərbaycan dilli tur rəhbəri': {
    en: 'Experienced dedicated tour leader',
    ru: 'Опытный тур-лидер на протяжении всего маршрута',
    tr: 'Deneyimli tur lideri eşliğinde',
  },
  'Səfirlik rüsumu': {
    en: 'Embassy visa fee',
    ru: 'Консульский сбор',
    tr: 'Konsolosluk harcı',
  },
  'Şəxsi xərclər': {
    en: 'Personal expenses',
    ru: 'Личные расходы',
    tr: 'Kişisel harcamalar',
  },

  // Tour 3: Bali & Singapore (133-147)
  'İndoneziya & Sinqapur': {
    en: 'Indonesia & Singapore',
    ru: 'Индонезия и Сингапур',
    tr: 'Endonezya & Singapur',
  },
  'Ubudun sonsuzluq hovuzlu tropik villaları, Nusa Dua çimərlikləri və futuristik Sinqapur — 10 günlük ekzotik marşrut.': {
    en: 'Infinity-pool jungle villas in Ubud, Nusa Dua beaches, and futuristic Singapore — a 10-day exotic journey.',
    ru: 'Тропические виллы Убуда с инфинити-бассейнами, пляжи Нуса-Дуа и футуристичный Сингапур — 10-дневный экзотический маршрут.',
    tr: 'Ubud’un sonsuzluk havuzlu tropikal villaları, Nusa Dua plajları ve fütüristik Singapur — 10 günlük egzotik rota.',
  },
  'Asiyanın ən cazibədar iki ünvanı bir səyahətdə: Sinqapurun Marina Bay işıqlarından Balinin zümrüd düyü terraslarına və okean sahili 5★ kurortlarına qədər tam təşkil edilmiş lüks tur.': {
    en: 'Two of Asia’s most captivating destinations in one trip: from Singapore’s Marina Bay skyline to Bali’s emerald rice terraces and 5★ oceanfront resorts.',
    ru: 'Два самых притягательных направления Азии в одном путешествии: от огней Marina Bay в Сингапуре до изумрудных рисовых террас Бали и океанских курортов 5★.',
    tr: 'Asya’nın en büyüleyici iki adresi tek seyahatte: Singapur Marina Bay ışıklarından Bali’nin zümrüt pirinç teraslarına ve 5★ okyanus kıyısı tesislere uzanan lüks tur.',
  },
  'Qatar Airways (Bakıdan rahat uçuş)': {
    en: 'Qatar Airways (convenient departure from Baku)',
    ru: 'Qatar Airways (удобный вылет из Баку)',
    tr: 'Qatar Airways (Bakü’den konforlu uçuş)',
  },
  'Erkən rezervasiya -20%': {
    en: 'Early Booking -20%',
    ru: 'Раннее бронирование -20%',
    tr: 'Erken Rezervasyon -%20',
  },
  'Sinqapura gəliş və Marina Bay axşam şousu': {
    en: 'Arrival in Singapore & Marina Bay Evening Show',
    ru: 'Прилёт в Сингапур и вечернее шоу Marina Bay',
    tr: 'Singapur’a Varış ve Marina Bay Akşam Gösterisi',
  },
  'Otelə yerləşmə, Gardens by the Bay işıq şousu və şəhər panoraması.': {
    en: 'Hotel check-in, Gardens by the Bay light show, and skyline panorama.',
    ru: 'Заселение в отель, световое шоу Gardens by the Bay и панорама города.',
    tr: 'Otele yerleşme, Gardens by the Bay ışık gösterisi ve şehir panoraması.',
  },
  'Bali — Ubud tropik villa və düyü terrasları': {
    en: 'Bali — Ubud Jungle Villa & Rice Terraces',
    ru: 'Бали — тропическая вилла в Убуде и рисовые террасы',
    tr: 'Bali — Ubud Tropikal Villa ve Pirinç Terasları',
  },
  'Denpasara uçuş, Ubudda özəl hovuzlu villaya yerləşmə, Tegalalang terrasları və SPA.': {
    en: 'Flight to Denpasar, check-in to a private pool villa in Ubud, Tegalalang terraces, and Balinese SPA.',
    ru: 'Перелёт в Денпасар, размещение на вилле с частным бассейном в Убуде, террасы Тегаллаланг и СПА.',
    tr: 'Denpasar uçuşu, Ubud’da özel havuzlu villaya yerleşme, Tegalalang terasları ve SPA.',
  },
  'Nusa Dua okean sahili və Uluwatu məbədi': {
    en: 'Nusa Dua Oceanfront & Uluwatu Temple',
    ru: 'Побережье Нуса-Дуа и храм Улувату',
    tr: 'Nusa Dua Okyanus Sahili ve Uluwatu Tapınağı',
  },
  'Hind okeanı sahilində istirahət, gün batımında Uluwatu qayalıqları.': {
    en: 'Relaxation by the Indian Ocean and sunset over Uluwatu’s dramatic cliffs.',
    ru: 'Отдых на берегу Индийского океана и закат на утёсах храма Улувату.',
    tr: 'Hint Okyanusu kıyısında dinlenme ve gün batımında Uluwatu kayalıkları.',
  },
  'Beynəlxalq və Sinqapur–Bali daxili uçuş biletləri': {
    en: 'International & Singapore–Bali regional flights',
    ru: 'Международные перелёты и рейс Сингапур – Бали',
    tr: 'Uluslararası ve Singapur–Bali bölgesel uçuş biletleri',
  },
  '5★ şəhər, Ubud villa və okean otellərində 9 gecə qonaqlama': {
    en: '9 nights across 5★ city hotel, Ubud private villa & ocean resort',
    ru: '9 ночей в городском отеле 5★, вилле Убуда и океанском курорте',
    tr: '5★ şehir oteli, Ubud özel villa ve okyanus tesisinde 9 gece konaklama',
  },
  'Sinqapur və İndoneziya elektron viza dəstəyi': {
    en: 'Singapore and Indonesia e-visa support',
    ru: 'Оформление электронных виз Сингапура и Индонезии',
    tr: 'Singapur ve Endonezya e-vize desteği',
  },
  'Bütün özəl transferlər və ekskursiyalar': {
    en: 'All private transfers and guided excursions',
    ru: 'Все индивидуальные трансферы и экскурсии',
    tr: 'Tüm özel transferler ve rehberli geziler',
  },

  // Tour 4: Shahdag & Gabala (148-163)
  'Şahdağ & Qəbələ, Azərbaycan': {
    en: 'Shahdag & Gabala, Azerbaijan',
    ru: 'Шахдаг и Габала, Азербайджан',
    tr: 'Şahdağ & Gebele, Azerbaycan',
  },
  '5★ dağ kurortu, SPA & qızdırılan hovuz, Tufandağ kanat yolu, Şəki xan sarayı ziyarəti və VIP Mercedes transfer.': {
    en: '5★ mountain resort, SPA & heated pool, Tufandag cable car, Sheki Khan’s Palace visit, and VIP Mercedes transfer.',
    ru: 'Горный курорт 5★, СПА и тёплый бассейн, канатная дорога Туфандаг, дворец Шекинских ханов и VIP-трансфер Mercedes.',
    tr: '5★ dağ oteli, SPA & ısıtmalı havuz, Tufandağ teleferiği, Şeki Han Sarayı gezisi ve VIP Mercedes transfer.',
  },
  'Azərbaycanın ən yüksək səviyyəli dağ kurortlarında ailəvi və fərdi istirahət. Şahdağın xizək yolları, Qəbələnin Tufandağ panoraması və Şəkinin qədim mətbəxi bir marşrutda.': {
    en: 'Family and private retreat across Azerbaijan’s premier mountain resorts — combining Shahdag ski runs, Gabala’s Tufandag panorama, and Sheki’s historic cuisine.',
    ru: 'Семейный и индивидуальный отдых на лучших горных курортах Азербайджана: трассы Шахдага, панорама Туфандага в Габале и старинная кухня Шеки в одном маршруте.',
    tr: 'Azerbaycan’ın en seçkin dağ tesislerinde aile ve bireysel tatil. Şahdağ kayak pistleri, Gebele Tufandağ panoraması ve Şeki’nin köklü mutfağı tek rotada.',
  },
  'VIP Mercedes Sprinter transfer (Bakıdan)': {
    en: 'VIP Mercedes Sprinter transfer (from Baku)',
    ru: 'VIP-трансфер Mercedes Sprinter (из Баку)',
    tr: 'VIP Mercedes Sprinter transfer (Bakü’den)',
  },
  'Populyar': {
    en: 'Popular',
    ru: 'Популярный',
    tr: 'Popüler',
  },
  'Bakıdan Şahdağa çıxış və dağ SPA istirahəti': {
    en: 'Departure from Baku to Shahdag & Mountain SPA',
    ru: 'Выезд из Баку в Шахдаг и горный СПА-отдых',
    tr: 'Bakü’den Şahdağ’a Hareket ve Dağ SPA Dinlenmesi',
  },
  'Səhər Bakıdan VIP transfer, Qusar meşə marşrutu, 5★ Pik Palace / Park Chalet otelinə yerləşmə.': {
    en: 'Morning VIP transfer from Baku along the Gusar forest route and check-in at 5★ Pik Palace / Park Chalet.',
    ru: 'Утренний VIP-трансфер из Баку через леса Гусара, заселение в 5★ отель Pik Palace / Park Chalet.',
    tr: 'Sabah Bakü’den VIP transfer, Kusar orman rotası ve 5★ Pik Palace / Park Chalet oteline yerleşme.',
  },
  'Xizək, kanat yolu və Qəbələ — Nohurgöl panoraması': {
    en: 'Skiing, Cable Car & Gabala — Lake Nohur Panorama',
    ru: 'Лыжи, канатная дорога и панорама Габалы — озеро Нохур',
    tr: 'Kayak, Teleferik ve Gebele — Nohur Gölü Panoraması',
  },
  'Şahdağda xizək və qış əyləncələri, günorta Qəbələyə keçid və Tufandağ kanat turu.': {
    en: 'Skiing and winter activities at Shahdag, afternoon scenic transfer to Gabala, and Tufandag cable car ride.',
    ru: 'Катание на лыжах и зимние развлечения в Шахдаге, днём переезд в Габалу и подъём на канатке Туфандаг.',
    tr: 'Şahdağ’da kayak ve kış aktiviteleri, öğleden sonra Gebele’ye geçiş ve Tufandağ teleferik turu.',
  },
  'Şəki piti süfrəsi və Bakıya dönüş': {
    en: 'Sheki Piti Feast & Return to Baku',
    ru: 'Традиционный пити в Шеки и возвращение в Баку',
    tr: 'Şeki Piti Sofrası ve Bakü’ye Dönüş',
  },
  'Şəki Karvansaray və Xan Sarayı ziyarəti, ənənəvi Şəki halvası alış-verişi və Bakıya dönüş.': {
    en: 'Guided visit to Sheki Caravanserai and Khan’s Palace, traditional Sheki halva tasting, and return to Baku.',
    ru: 'Посещение Караван-сарая и Дворца ханов в Шеки, покупка традиционной шекинской халвы и возвращение в Баку.',
    tr: 'Şeki Kervansaray ve Han Sarayı ziyareti, geleneksel Şeki helvası alışverişi ve Bakü’ye dönüş.',
  },
  'Bakıdan VIP Mercedes transfer və təcrübəli bələdçi': {
    en: 'VIP Mercedes transfer from Baku and experienced guide',
    ru: 'VIP-трансфер Mercedes из Баку и опытный гид',
    tr: 'Bakü’den VIP Mercedes transfer ve deneyimli rehber',
  },
  '5★ dağ kurort otellərində 2 gecə yerləşmə': {
    en: '2 nights in 5★ mountain resort hotels',
    ru: '2 ночи в горных курортных отелях 5★',
    tr: '5★ dağ otellerinde 2 gece konaklama',
  },
  'Səhər və şam yeməkləri, SPA mərkəzinə pulsuz giriş': {
    en: 'Breakfast and dinner daily plus complimentary SPA access',
    ru: 'Завтраки и ужины, бесплатный доступ в СПА-центр',
    tr: 'Kahvaltı ve akşam yemekleri, SPA merkezine ücretsiz giriş',
  },
  'Tufandağ kanat bileti': {
    en: 'Tufandag cable car ticket',
    ru: 'Билет на канатную дорогу Туфандаг',
    tr: 'Tufandağ teleferik bileti',
  },
  'Xizək avadanlığı icarəsi (endirim kuponu təqdim olunur)': {
    en: 'Ski equipment rental (discount voucher provided)',
    ru: 'Аренда горнолыжного снаряжения (предоставляется скидочный купон)',
    tr: 'Kayak ekipmanı kiralama (indirim kuponu sunulur)',
  },

  // Tour 5: Cappadocia (164-176)
  'Türkiyə, Kapadokya': {
    en: 'Turkey, Cappadocia',
    ru: 'Турция, Каппадокия',
    tr: 'Türkiye, Kapadokya',
  },
  'Viza tələb olunmur! Göreme qayalıqları, butik mağara otel, sübh tezdən hava şarları izləmə və Qırmızı/Yaşıl vadi ekskursiyaları.': {
    en: 'Visa-free escape! Göreme fairy chimneys, boutique cave hotel, sunrise balloon watching, and Red/Green Valley excursions.',
    ru: 'Без визы! Скалы Гёреме, бутик-отель в пещере, рассвет с воздушными шарами и экскурсии по Красной и Зелёной долинам.',
    tr: 'Vizesiz kaçamak! Göreme peribacaları, butik mağara otel, gün doğumunda balon izleme ve Kırmızı/Yeşil vadi turları.',
  },
  'Nağıllar diyarı Kapadokyada 4 gün / 3 gecə unudulmaz atmosfer. Sübh tezdən yüzlərlə hava şarının səmaya qalxmasını butik otelinizin terrasından izləyin və ya uçuşa qatılın.': {
    en: '4 days / 3 nights in fairytale Cappadocia. Watch hundreds of hot air balloons rise at dawn from your boutique cave terrace — or take flight yourself.',
    ru: '4 дня / 3 ночи в сказочной атмосфере Каппадокии. Наблюдайте на рассвете за сотнями воздушных шаров с террасы пещерного отеля или отправляйтесь в полёт.',
    tr: 'Masallar diyarı Kapadokya’da 4 gün / 3 gece unutulmaz atmosfer. Gün doğumunda yüzlerce balonun yükselişini butik otelinizin terasından izleyin veya uçuşa katılın.',
  },
  'AZAL / Turkish Airlines': {
    en: 'AZAL / Turkish Airlines',
    ru: 'AZAL / Turkish Airlines',
    tr: 'AZAL / Turkish Airlines',
  },
  'Viza tələb olunmur': {
    en: 'Visa-Free',
    ru: 'Без визы',
    tr: 'Vizesiz',
  },
  'Kayseri hava limanında qarşılanma və Göreme': {
    en: 'Kayseri Airport Meet & Greet and Göreme',
    ru: 'Встреча в аэропорту Кайсери и Гёреме',
    tr: 'Kayseri Havalimanı Karşılama ve Göreme',
  },
  'Mağara otelə yerləşmə, Aşk Vadisi və Uçhisar qalasında gün batımı.': {
    en: 'Check-in at your boutique cave hotel, Love Valley, and sunset at Uçhisar Castle.',
    ru: 'Заселение в пещерный отель, Долина любви и закат у крепости Учхисар.',
    tr: 'Mağara otele yerleşme, Aşk Vadisi ve Uçhisar Kalesi’nde gün batımı.',
  },
  'Hava şarları şousu və Qırmızı Tur': {
    en: 'Sunrise Balloons & Red Tour',
    ru: 'Шоу воздушных шаров и Красный тур',
    tr: 'Gün Doğumu Balonları ve Kırmızı Tur',
  },
  'Göreme Açıq Hava Muzeyi, Avanos dulusçuluq emalatxanası və Paşabağ.': {
    en: 'Göreme Open Air Museum, Avanos pottery workshop, and Paşabağ Monks Valley.',
    ru: 'Музей под открытым небом Гёреме, гончарная мастерская Аваноса и Пашабаг.',
    tr: 'Göreme Açık Hava Müzesi, Avanos çömlek atölyesi ve Paşabağ.',
  },
  'Gediş-dönüş aviabilet və hava limanı transferi': {
    en: 'Round-trip airfare and airport transfers',
    ru: 'Авиабилеты туда-обратно и трансфер из аэропорта',
    tr: 'Gidiş-dönüş uçak bileti ve havalimanı transferi',
  },
  'Orijinal mağara butik otelində 3 gecə qonaqlama': {
    en: '3 nights in an authentic boutique cave hotel',
    ru: '3 ночи в аутентичном пещерном бутик-отеле',
    tr: 'Orijinal mağara butik otelinde 3 gece konaklama',
  },
  'Qırmızı və Yaşıl vadi ekskursiyaları + səyahət sığortası': {
    en: 'Red & Green Valley excursions + travel insurance',
    ru: 'Экскурсии по Красной и Зелёной долинам + страховка',
    tr: 'Kırmızı ve Yeşil vadi turları + seyahat sigortası',
  },
  'Hava şarı uçuş bileti (istəyə bağlı rezervasiya)': {
    en: 'Hot air balloon flight ticket (optional booking)',
    ru: 'Билет на полёт на воздушном шаре (по желанию)',
    tr: 'Sıcak hava balonu uçuş bileti (isteğe bağlı rezervasyon)',
  },

  // Tour 6: Dubai (177-190)
  'BƏƏ, Dubay': {
    en: 'UAE, Dubai',
    ru: 'ОАЭ, Дубай',
    tr: 'BAE, Dubai',
  },
  'Birbaşa FlyDubai / AZAL uçuşu, Dubai Marina 5★ otel, yaxta kruizi, səhra safarisi və Əbu-Dabi Luvr ekskursiyası.': {
    en: 'Direct FlyDubai / AZAL flight, 5★ Dubai Marina hotel, yacht cruise, desert safari, and Louvre Abu Dhabi excursion.',
    ru: 'Прямой рейс FlyDubai / AZAL, отель 5★ в Dubai Marina, прогулка на яхте, пустынное сафари и Лувр Абу-Даби.',
    tr: 'Direkt FlyDubai / AZAL uçuşu, Dubai Marina 5★ otel, yat turu, çöl safarisi ve Abu Dabi Louvre gezisi.',
  },
  'Şərqin ən müasir metropolu Dubayda həm çimərlik istirahəti, həm də dünya səviyyəli alış-veriş və əyləncə. Burj Khalifa, Palm Jumeirah və Əbu-Dabi Şeyx Zayed məscidi ziyarəti.': {
    en: 'Beachfront luxury, world-class shopping, and thrilling entertainment in Dubai — including Burj Khalifa, Palm Jumeirah, and Abu Dhabi’s Sheikh Zayed Grand Mosque.',
    ru: 'Пляжный отдых, шопинг мирового уровня и развлечения в Дубае. В программе Бурдж-Халифа, Палм-Джумейра и мечеть шейха Заида в Абу-Даби.',
    tr: 'Dubai’de hem plaj keyfi hem de dünya standartlarında alışveriş ve eğlence. Burj Khalifa, Palm Jumeirah ve Abu Dabi Şeyh Zayed Camii ziyareti.',
  },
  'Birbaşa AZAL / FlyDubai uçuşu': {
    en: 'Direct AZAL / FlyDubai flight',
    ru: 'Прямой рейс AZAL / FlyDubai',
    tr: 'Direkt AZAL / FlyDubai uçuşu',
  },
  'Birbaşa uçuş': {
    en: 'Direct Flight',
    ru: 'Прямой рейс',
    tr: 'Direkt Uçuş',
  },
  'Dubaya gəliş və Dubai Marina yaxta gəzintisi': {
    en: 'Arrival in Dubai & Dubai Marina Yacht Cruise',
    ru: 'Прилёт в Дубай и круиз на яхте по Dubai Marina',
    tr: 'Dubai’ye Varış ve Dubai Marina Yat Turu',
  },
  'Hava limanından VIP qarşılanma, 5★ otelə yerləşmə və axşam yaxta kruizi.': {
    en: 'VIP airport pickup, check-in at your 5★ hotel, and evening yacht cruise.',
    ru: 'VIP-встреча в аэропорту, заселение в отель 5★ и вечерний круиз на яхте.',
    tr: 'Havalimanında VIP karşılama, 5★ otele yerleşme ve akşam yat gezisi.',
  },
  'Şəhər turu, Burj Khalifa və Səhra Safarisi': {
    en: 'City Tour, Burj Khalifa & Desert Safari',
    ru: 'Обзорная экскурсия, Бурдж-Халифа и пустынное сафари',
    tr: 'Şehir Turu, Burj Khalifa ve Çöl Safarisi',
  },
  'Palm Jumeirah, Dubai Mall fəvvarə şousu və 4x4 cip səhra safarisi.': {
    en: 'Palm Jumeirah, Dubai Mall fountain show, and 4x4 desert dune safari.',
    ru: 'Палм-Джумейра, шоу фонтанов у Dubai Mall и сафари по пустыне на джипах 4x4.',
    tr: 'Palm Jumeirah, Dubai Mall fıskiye gösterisi ve 4x4 cip çöl safarisi.',
  },
  'Bakı – Dubay – Bakı birbaşa aviabilet': {
    en: 'Direct Baku–Dubai–Baku round-trip flight',
    ru: 'Прямой авиабилет Баку – Дубай – Баку',
    tr: 'Bakü – Dubai – Bakü direkt uçak bileti',
  },
  '5★ Dubai Marina otelində 4 gecə qonaqlama': {
    en: '4 nights in a 5★ Dubai Marina hotel',
    ru: '4 ночи в отеле 5★ в Dubai Marina',
    tr: '5★ Dubai Marina otelinde 4 gece konaklama',
  },
  'VIP transfer, yaxta turu və səhra safarisi': {
    en: 'VIP transfers, yacht cruise & desert safari',
    ru: 'VIP-трансфер, прогулка на яхте и пустынное сафари',
    tr: 'VIP transfer, yat turu ve çöl safarisi',
  },
  'Səyahət sığortası': {
    en: 'Travel insurance',
    ru: 'Туристическая страховка',
    tr: 'Seyahat sigortası',
  },
  'Turizm dirhəmi (20 AED/gecə)': {
    en: 'Tourism Dirham fee (20 AED/night)',
    ru: 'Туристический сбор (20 AED/ночь)',
    tr: 'Turizm dirhemi (20 AED/gece)',
  },

  // Tour 7: Japan (191-203)
  'Yaponiya': {
    en: 'Japan',
    ru: 'Япония',
    tr: 'Japonya',
  },
  'Shinkansen sürətli qatarı, Kioto Gion küçələri, Fudzi dağı panoraması və tam Yaponiya viza dəstəyi ilə 9 günlük mədəni səyahət.': {
    en: '9-day cultural journey with Shinkansen bullet train, Kyoto’s Gion district, Mt. Fuji views, and full Japan visa support.',
    ru: '9-дневное культурное путешествие: скоростной поезд Shinkansen, квартал Гион в Киото, панорама горы Фудзи и визовая поддержка.',
    tr: 'Shinkansen hızlı treni, Kyoto Gion sokakları, Fuji Dağı panoraması ve tam Japonya vize desteğiyle 9 günlük kültür gezisi.',
  },
  'Ənənə ilə gələcəyin qovuşduğu Yaponiyada albalı çiçəkləri altında möhtəşəm səyahət. Tokio Şibuya, Hakone isti bulaqları, Kioto bambuk meşəsi və Osaka mətbəxi.': {
    en: 'Experience Japan under cherry blossoms where tradition meets the future: Tokyo Shibuya, Hakone hot springs, Kyoto bamboo grove, and Osaka street cuisine.',
    ru: 'Путешествие под цветущей сакурой в стране, где традиции встречаются с будущим: Сибуя в Токио, горячие источники Хаконе, бамбуковый лес Киото и кухня Осаки.',
    tr: 'Gelenekle geleceğin buluştuğu Japonya’da kiraz çiçekleri altında eşsiz bir yolculuk: Tokyo Shibuya, Hakone kaplıcaları, Kyoto bambu ormanı ve Osaka mutfağı.',
  },
  'Qatar Airways / Turkish Airlines': {
    en: 'Qatar Airways / Turkish Airlines',
    ru: 'Qatar Airways / Turkish Airlines',
    tr: 'Qatar Airways / Turkish Airlines',
  },
  'Eksklüziv 2026': {
    en: 'Exclusive 2026',
    ru: 'Эксклюзив 2026',
    tr: 'Özel 2026',
  },
  'Tokioya gəliş və Şincuku axşam panoraması': {
    en: 'Arrival in Tokyo & Shinjuku Evening Skyline',
    ru: 'Прилёт в Токио и вечерняя панорама Синдзюку',
    tr: 'Tokyo’ya Varış ve Shinjuku Akşam Panoraması',
  },
  'Narita/Haneda qarşılanması və mərkəzi 4★ otelə transfer.': {
    en: 'Narita/Haneda airport greeting and transfer to your central 4★ hotel.',
    ru: 'Встреча в аэропорту Нарита/Ханэда и трансфер в центральный отель 4★.',
    tr: 'Narita/Haneda havalimanı karşılama ve merkezi 4★ otele transfer.',
  },
  'Shinkansen ilə Kioto və Gion məhəlləsi': {
    en: 'Shinkansen to Kyoto & Gion District',
    ru: 'На поезде Shinkansen в Киото и квартал Гион',
    tr: 'Shinkansen ile Kyoto ve Gion Mahallesi',
  },
  '300 km/saat sürətli qatarla Kiotoya keçid, Kiyomizu-dera məbədi və ənənəvi çay mərasimi.': {
    en: '300 km/h bullet train ride to Kyoto, Kiyomizu-dera Temple visit, and traditional tea ceremony.',
    ru: 'Переезд в Киото на поезде со скоростью 300 км/ч, храм Киёмидзу-дэра и традиционная чайная церемония.',
    tr: '300 km/s hızlı trenle Kyoto’ya geçiş, Kiyomizu-dera Tapınağı ve geleneksel çay seremonisi.',
  },
  'Gediş-dönüş aviabilet və JR Shinkansen qatar bileti': {
    en: 'Round-trip airfare and JR Shinkansen bullet train pass',
    ru: 'Авиабилеты туда-обратно и билет на поезд JR Shinkansen',
    tr: 'Gidiş-dönüş uçak bileti ve JR Shinkansen tren bileti',
  },
  '4★ mərkəzi otellərdə 8 gecə qonaqlama': {
    en: '8 nights in central 4★ hotels',
    ru: '8 ночей в центральных отелях 4★',
    tr: '4★ merkezi otellerde 8 gece konaklama',
  },
  'Yaponiya viza sənədləşməsi və bələdçi xidməti': {
    en: 'Japan visa documentation & guided services',
    ru: 'Оформление визы в Японию и услуги гида',
    tr: 'Japonya vize evrak hazırlığı ve rehberlik hizmeti',
  },
  'Şəxsi alış-veriş və nahar': {
    en: 'Personal shopping and lunches',
    ru: 'Личный шопинг и обеды',
    tr: 'Kişisel alışveriş ve öğle yemekleri',
  },

  // Tour 8: Sharm El Sheikh (204-216)
  'Misir, Şarm əl-Şeyx': {
    en: 'Egypt, Sharm El Sheikh',
    ru: 'Египет, Шарм-эль-Шейх',
    tr: 'Mısır, Şarm el-Şeyh',
  },
  'Bakıdan birbaşa çarter uçuşu, Qırmızı dəniz mərcan rifləri, 5★ Ultra All Inclusive otel və pulsuz hava limanı transferi.': {
    en: 'Direct charter flight from Baku, Red Sea coral reefs, 5★ Ultra All Inclusive resort, and complimentary airport transfers.',
    ru: 'Прямой чартер из Баку, коралловые рифы Красного моря, отель 5★ Ultra All Inclusive и бесплатный трансфер.',
    tr: 'Bakü’den direkt charter uçuşu, Kızıldeniz mercan resifleri, 5★ Ultra Her Şey Dahil otel ve ücretsiz havalimanı transferi.',
  },
  'İlin 12 ayı günəşli Şarm əl-Şeyxdə ailəvi və gənclər üçün tam daxil istirahət. Rixos və Sunrise şəbəkə otellərində lüks qidalanma, dalğıclıq və Ras Məhəmməd yaxta ekskursiyası.': {
    en: 'Year-round sunshine in Sharm El Sheikh for families and couples — luxury dining at Rixos and Sunrise resorts, diving, and a Ras Mohammed yacht excursion.',
    ru: 'Солнечный отдых круглый год в Шарм-эль-Шейхе для семей и молодёжи. Премиальное питание в отелях Rixos и Sunrise, дайвинг и морская прогулка в заповедник Рас-Мохаммед.',
    tr: 'Yılın 12 ayı güneşli Şarm el-Şeyh’te aileler ve gençler için her şey dahil tatil. Rixos ve Sunrise otellerinde lüks ikramlar, dalış ve Ras Muhammed yat turu.',
  },
  'Birbaşa AZAL çarter uçuşu': {
    en: 'Direct AZAL charter flight',
    ru: 'Прямой чартерный рейс AZAL',
    tr: 'Direkt AZAL charter uçuşu',
  },
  'All Inclusive': {
    en: 'All Inclusive',
    ru: 'Всё включено',
    tr: 'Her Şey Dahil',
  },
  'Bakıdan birbaşa uçuş və 5★ kurorta yerləşmə': {
    en: 'Direct Flight from Baku & 5★ Resort Check-in',
    ru: 'Прямой перелёт из Баку и заселение в курорт 5★',
    tr: 'Bakü’den Direkt Uçuş ve 5★ Otele Yerleşme',
  },
  'Hava limanında qarşılanma, dənizkənarı Ultra All Inclusive otağa yerləşmə.': {
    en: 'Airport greeting and check-in to your beachfront Ultra All Inclusive room.',
    ru: 'Встреча в аэропорту и размещение в пляжном номере Ultra All Inclusive.',
    tr: 'Havalimanında karşılama ve deniz kenarı Ultra Her Şey Dahil odaya yerleşme.',
  },
  'Ras Məhəmməd Milli Parkı və Ağ Ada yaxta turu': {
    en: 'Ras Mohammed National Park & White Island Yacht Tour',
    ru: 'Национальный парк Рас-Мохаммед и яхт-тур на Белый остров',
    tr: 'Ras Muhammed Milli Parkı ve Beyaz Ada Yat Turu',
  },
  'Qırmızı dənizin mərcan riflərində şnorkelinq və yaxtada dəniz məhsulları naharı.': {
    en: 'Snorkeling over Red Sea coral reefs with a fresh seafood lunch onboard.',
    ru: 'Снорклинг у коралловых рифов Красного моря и обед из морепродуктов на яхте.',
    tr: 'Kızıldeniz mercan resiflerinde şnorkelli yüzme ve yatta deniz ürünleri öğle yemeği.',
  },
  'Bakı – Şarm əl-Şeyx – Bakı birbaşa uçuş': {
    en: 'Direct Baku–Sharm El Sheikh–Baku flight',
    ru: 'Прямой перелёт Баку – Шарм-эль-Шейх – Баку',
    tr: 'Bakü – Şarm el-Şeyh – Bakü direkt uçuş',
  },
  '5★ Ultra All Inclusive oteldə 6 gecə': {
    en: '6 nights at a 5★ Ultra All Inclusive resort',
    ru: '6 ночей в отеле 5★ Ultra All Inclusive',
    tr: '5★ Ultra Her Şey Dahil otelde 6 gece konaklama',
  },
  'Qrup transfer və səyahət sığortası': {
    en: 'Group transfers & travel insurance',
    ru: 'Групповой трансфер и туристическая страховка',
    tr: 'Grup transferi ve seyahat sigortası',
  },
  'Əlavə su idmanı fəaliyyətləri': {
    en: 'Optional water sports activities',
    ru: 'Дополнительные водные виды спорта',
    tr: 'İsteğe bağlı su sporları aktiviteleri',
  },

  // Tour 9: Georgia & Azerbaijan (217-227)
  'Gürcüstan & Azərbaycan': {
    en: 'Georgia & Azerbaijan',
    ru: 'Грузия и Азербайджан',
    tr: 'Gürcistan & Azerbaycan',
  },
  'Qonşu Gürcüstanın tarixi küçələri, Qara dəniz bulvarı və Azərbaycanın Şəki–Naxçıvan irsi bir arada — vizasız rahat səyahət.': {
    en: 'Historic streets of Georgia, the Black Sea boulevard, and Azerbaijan’s Sheki–Nakhchivan heritage together — completely visa-free.',
    ru: 'Исторические улочки Грузии, черноморский бульвар и наследие Шеки и Нахчывана в одном безвизовом путешествии.',
    tr: 'Gürcistan’ın tarihi sokakları, Karadeniz bulvarı ve Azerbaycan’ın Şeki–Nahçıvan mirası bir arada — vizesiz konforlu seyahat.',
  },
  'Qısa məzuniyyət və həftəsonu üçün ideal Qafqaz marşrutu. Tiflisin kükürd hamamları, Kaxetiya üzümlükləri, Batum bulvarı və Naxçıvan–Əshabi-Kəhf əlavə seçimi ilə.': {
    en: 'The ideal Caucasus itinerary for a short break: Tbilisi sulfur baths, Kakheti vineyards, Batumi Boulevard, and an optional Nakhchivan–Ashabi-Kahf extension.',
    ru: 'Идеальный кавказский маршрут для короткого отпуска: серные бани Тбилиси, виноградники Кахетии, бульвар Батуми и опция Нахчыван – Асхаби-Кахф.',
    tr: 'Kısa tatil ve hafta sonu için ideal Kafkasya rotası: Tiflis kükürt hamamları, Kaheti bağları, Batum bulvarı ve isteğe bağlı Nahçıvan–Ashab-ı Kehf uzantısı.',
  },
  'Həftəsonu': {
    en: 'Weekend',
    ru: 'Выходные',
    tr: 'Hafta Sonu',
  },
  'Tiflis köhnə şəhər və Narikala qalası': {
    en: 'Tbilisi Old Town & Narikala Fortress',
    ru: 'Старый город Тбилиси и крепость Нарикала',
    tr: 'Tiflis Eski Şehir ve Narikala Kalesi',
  },
  'Tiflisə gəliş, Sülh körpüsü və qədim məhəllələrdə bələdçili gəzinti.': {
    en: 'Arrival in Tbilisi, Bridge of Peace, and guided walk through the historic quarters.',
    ru: 'Прибытие в Тбилиси, Мост Мира и прогулка с гидом по старинным кварталам.',
    tr: 'Tiflis’e varış, Barış Köprüsü ve tarihi mahallelerde rehberli yürüyüş.',
  },
  'Batum bulvarı və Botanika bağı': {
    en: 'Batumi Boulevard & Botanical Garden',
    ru: 'Бульвар Батуми и Ботанический сад',
    tr: 'Batum Bulvarı ve Botanik Bahçesi',
  },
  'Qara dəniz sahilində istirahət və gün batımı.': {
    en: 'Black Sea beachfront leisure and sunset stroll.',
    ru: 'Отдых на побережье Чёрного моря и встреча заката.',
    tr: 'Karadeniz kıyısında dinlenme ve gün batımı.',
  },
  'Gediş-dönüş nəqliyyat / aviabilet': {
    en: 'Round-trip transport / flight ticket',
    ru: 'Транспорт / авиабилет туда-обратно',
    tr: 'Gidiş-dönüş ulaşım / uçak bileti',
  },
  '4★ butik otellərdə 4 gecə və səhər yeməyi': {
    en: '4 nights in 4★ boutique hotels with breakfast',
    ru: '4 ночи в бутик-отелях 4★ с завтраками',
    tr: '4★ butik otellerde 4 gece konaklama ve kahvaltı',
  },
  'Azərbaycan dilli bələdçi və transferlər': {
    en: 'Dedicated guide and all transfers',
    ru: 'Услуги гида и все трансферы',
    tr: 'Rehberlik hizmeti ve tüm transferler',
  },
};

const KNOWN_LABELS_MAP: Record<string, Record<Locale, string>> = {
  // Package & Day meal labels
  'Səhər yeməyi + 2 romantik şam': {
    az: 'Səhər yeməyi + 2 romantik şam',
    en: 'Breakfast + 2 romantic dinners',
    ru: 'Завтрак + 2 романтических ужина',
    tr: 'Kahvaltı + 2 romantik akşam yemeği',
  },
  'Yarım Pansion (HB)': {
    az: 'Yarım Pansion (HB)',
    en: 'Half Board (HB)',
    ru: 'Полупансион (HB)',
    tr: 'Yarım Pansiyon (HB)',
  },
  'Səhər + Şam yeməyi': {
    az: 'Səhər + Şam yeməyi',
    en: 'Breakfast + Dinner',
    ru: 'Завтрак + Ужин',
    tr: 'Kahvaltı + Akşam Yemeği',
  },
  'Axşam qarşılanma şamı': {
    az: 'Axşam qarşılanma şamı',
    en: 'Welcome dinner',
    ru: 'Приветственный ужин',
    tr: 'Karşılama akşam yemeği',
  },
  'Səhər yeməyi': {
    az: 'Səhər yeməyi',
    en: 'Breakfast',
    ru: 'Завтрак',
    tr: 'Kahvaltı',
  },
  'Səhər yeməyi + SPA': {
    az: 'Səhər yeməyi + SPA',
    en: 'Breakfast + SPA',
    ru: 'Завтрак + СПА',
    tr: 'Kahvaltı + SPA',
  },
  'Səhər + Nahar': {
    az: 'Səhər + Nahar',
    en: 'Breakfast + Lunch',
    ru: 'Завтрак + Обед',
    tr: 'Kahvaltı + Öğle Yemeği',
  },
  'Səhər yeməyi + Yaxta şamı': {
    az: 'Səhər yeməyi + Yaxta şamı',
    en: 'Breakfast + Yacht dinner',
    ru: 'Завтрак + Ужин на яхте',
    tr: 'Kahvaltı + Yatta akşam yemeği',
  },
  'Səhər + Safari BBQ': {
    az: 'Səhər + Safari BBQ',
    en: 'Breakfast + Safari BBQ',
    ru: 'Завтрак + Барбекю в пустыне',
    tr: 'Kahvaltı + Safari Barbekü',
  },
  'Səhər yeməyi + Çay mərasimi': {
    az: 'Səhər yeməyi + Çay mərasimi',
    en: 'Breakfast + Tea ceremony',
    ru: 'Завтрак + Чайная церемония',
    tr: 'Kahvaltı + Çay seremonisi',
  },
  'Ultra All Inclusive': {
    az: 'Ultra All Inclusive',
    en: 'Ultra All Inclusive',
    ru: 'Ультра Всё Включено',
    tr: 'Ultra Her Şey Dahil',
  },
  // Blog author roles
  'Baş Viza Eksperti': {
    az: 'Baş Viza Eksperti',
    en: 'Senior Visa Specialist',
    ru: 'Ведущий визовый эксперт',
    tr: 'Kıdemli Vize Uzmanı',
  },
  'Turizm Meneceri': {
    az: 'Turizm Meneceri',
    en: 'Travel Manager',
    ru: 'Менеджер по туризму',
    tr: 'Turizm Yöneticisi',
  },
  'Lüks Turizm Mütəxəssisi': {
    az: 'Lüks Turizm Mütəxəssisi',
    en: 'Luxury Travel Specialist',
    ru: 'Эксперт по люксовому туризму',
    tr: 'Lüks Turizm Uzmanı',
  },
  'Daxili Turlar Rəhbəri': {
    az: 'Daxili Turlar Rəhbəri',
    en: 'Head of Domestic Tours',
    ru: 'Руководитель внутренних туров',
    tr: 'Yurt İçi Turlar Direktörü',
  },
  // Partner names
  'Dövlət Turizm Agentliyi': {
    az: 'Dövlət Turizm Agentliyi',
    en: 'State Tourism Agency',
    ru: 'Госагентство по туризму',
    tr: 'Devlet Turizm Ajansı',
  },
  // Testimonial tour labels
  'Klassik İtaliya: Roma, Florensiya və Venesiya': {
    az: 'Klassik İtaliya: Roma, Florensiya və Venesiya',
    en: 'Classic Italy: Rome, Florence & Venice',
    ru: 'Классическая Италия: Рим, Флоренция и Венеция',
    tr: 'Klasik İtalya: Roma, Floransa ve Venedik',
  },
  'Möhtəşəm Bali & Sinqapur Tropik Səyahəti': {
    az: 'Möhtəşəm Bali & Sinqapur Tropik Səyahəti',
    en: 'Exotic Bali & Singapore Tropical Escape',
    ru: 'Тропическое путешествие: Бали и Сингапур',
    tr: 'Egzotik Bali & Singapur Tropikal Tatili',
  },
  'Korporativ Dubay Səfəri (18 nəfər)': {
    az: 'Korporativ Dubay Səfəri (18 nəfər)',
    en: 'Corporate Dubai Trip (18 guests)',
    ru: 'Корпоративная поездка в Дубай (18 чел.)',
    tr: 'Kurumsal Dubai Seyahati (18 kişi)',
  },
  'Qış Nağılı: Şahdağ & Qəbələ VIP': {
    az: 'Qış Nağılı: Şahdağ & Qəbələ VIP',
    en: 'Winter Fairytale: Shahdag & Gabala VIP',
    ru: 'Зимняя сказка: Шахдаг и Габала VIP',
    tr: 'Kış Masalı: Şahdağ & Gebele VIP',
  },
  // Default office address & working hours
  'Bakı şəhəri, Nəsimi rayonu, Nizami küçəsi 142': {
    az: 'Bakı şəhəri, Nəsimi rayonu, Nizami küçəsi 142',
    en: '142 Nizami Street, Nasimi District, Baku',
    ru: 'г. Баку, Насиминский район, ул. Низами 142',
    tr: 'Bakü, Nesimi ilçesi, Nizami Caddesi 142',
  },
  'B.e. – Şənbə: 09:00 – 19:00': {
    az: 'B.e. – Şənbə: 09:00 – 19:00',
    en: 'Mon – Sat: 09:00 – 19:00',
    ru: 'Пн – Сб: 09:00 – 19:00',
    tr: 'Pzt – Cmt: 09:00 – 19:00',
  },
  // Blog tags
  'Şengen vizası': {
    az: 'Şengen vizası',
    en: 'Schengen Visa',
    ru: 'Шенгенская виза',
    tr: 'Schengen Vizesi',
  },
  Avropa: {
    az: 'Avropa',
    en: 'Europe',
    ru: 'Европа',
    tr: 'Avrupa',
  },
  Sənədlər: {
    az: 'Sənədlər',
    en: 'Documents',
    ru: 'Документы',
    tr: 'Belgeler',
  },
  Məsləhət: {
    az: 'Məsləhət',
    en: 'Travel Tips',
    ru: 'Советы',
    tr: 'Tavsiyeler',
  },
  Türkiyə: {
    az: 'Türkiyə',
    en: 'Turkey',
    ru: 'Турция',
    tr: 'Türkiye',
  },
  Kapadokya: {
    az: 'Kapadokya',
    en: 'Cappadocia',
    ru: 'Каппадокия',
    tr: 'Kapadokya',
  },
  'Hava şarları': {
    az: 'Hava şarları',
    en: 'Hot Air Balloons',
    ru: 'Воздушные шары',
    tr: 'Sıcak Hava Balonları',
  },
  Dubay: {
    az: 'Dubay',
    en: 'Dubai',
    ru: 'Дубай',
    tr: 'Dubai',
  },
  BƏƏ: {
    az: 'BƏƏ',
    en: 'UAE',
    ru: 'ОАЭ',
    tr: 'BAE',
  },
  'Ailəvi istirahət': {
    az: 'Ailəvi istirahət',
    en: 'Family Holidays',
    ru: 'Семейный отдых',
    tr: 'Aile Tatili',
  },
  Şahdağ: {
    az: 'Şahdağ',
    en: 'Shahdag',
    ru: 'Шахдаг',
    tr: 'Şahdağ',
  },
  Qəbələ: {
    az: 'Qəbələ',
    en: 'Gabala',
    ru: 'Габала',
    tr: 'Gebele',
  },
  'Daxili turlar': {
    az: 'Daxili turlar',
    en: 'Domestic Tours',
    ru: 'Внутренние туры',
    tr: 'Yurt İçi Turlar',
  },
  Qış: {
    az: 'Qış',
    en: 'Winter',
    ru: 'Зима',
    tr: 'Kış',
  },
  Yaponiya: {
    az: 'Yaponiya',
    en: 'Japan',
    ru: 'Япония',
    tr: 'Japonya',
  },
  Sakura: {
    az: 'Sakura',
    en: 'Sakura',
    ru: 'Сакура',
    tr: 'Sakura',
  },
  Asiya: {
    az: 'Asiya',
    en: 'Asia',
    ru: 'Азия',
    tr: 'Asya',
  },
  İtaliya: {
    az: 'İtaliya',
    en: 'Italy',
    ru: 'Италия',
    tr: 'İtalya',
  },
  İsveçrə: {
    az: 'İsveçrə',
    en: 'Switzerland',
    ru: 'Швейцария',
    tr: 'İsviçre',
  },
  İndoneziya: {
    az: 'İndoneziya',
    en: 'Indonesia',
    ru: 'Индонезия',
    tr: 'Endonezya',
  },
  Azərbaycan: {
    az: 'Azərbaycan',
    en: 'Azerbaijan',
    ru: 'Азербайджан',
    tr: 'Azerbaycan',
  },
  Misir: {
    az: 'Misir',
    en: 'Egypt',
    ru: 'Египет',
    tr: 'Mısır',
  },
  Gürcüstan: {
    az: 'Gürcüstan',
    en: 'Georgia',
    ru: 'Грузия',
    tr: 'Gürcistan',
  },
  // Tour route map coordinate labels
  'Roma · Florensiya · Venesiya': {
    az: 'Roma · Florensiya · Venesiya',
    en: 'Rome · Florence · Venice',
    ru: 'Рим · Флоренция · Венеция',
    tr: 'Roma · Floransa · Venedik',
  },
  'Sürix · Lütsern · İnterlaken': {
    az: 'Sürix · Lütsern · İnterlaken',
    en: 'Zurich · Lucerne · Interlaken',
    ru: 'Цюрих · Люцерн · Интерлакен',
    tr: 'Zürih · Luzern · Interlaken',
  },
  'Sinqapur · Ubud · Nusa Dua': {
    az: 'Sinqapur · Ubud · Nusa Dua',
    en: 'Singapore · Ubud · Nusa Dua',
    ru: 'Сингапур · Убуд · Нуса-Дуа',
    tr: 'Singapur · Ubud · Nusa Dua',
  },
  'Şahdağ · Qəbələ · Şəki': {
    az: 'Şahdağ · Qəbələ · Şəki',
    en: 'Shahdag · Gabala · Sheki',
    ru: 'Шахдаг · Габала · Шеки',
    tr: 'Şahdağ · Gebele · Şeki',
  },
  'Göreme · Ürgüp · Avanos': {
    az: 'Göreme · Ürgüp · Avanos',
    en: 'Göreme · Ürgüp · Avanos',
    ru: 'Гёреме · Ургюп · Аванос',
    tr: 'Göreme · Ürgüp · Avanos',
  },
  'Dubay · Əbu-Dabi': {
    az: 'Dubay · Əbu-Dabi',
    en: 'Dubai · Abu Dhabi',
    ru: 'Дубай · Абу-Даби',
    tr: 'Dubai · Abu Dabi',
  },
  'Tokio · Fudzi · Kioto': {
    az: 'Tokio · Fudzi · Kioto',
    en: 'Tokyo · Mt. Fuji · Kyoto',
    ru: 'Токио · Фудзи · Киото',
    tr: 'Tokyo · Fuji · Kyoto',
  },
  'Şarm əl-Şeyx, Qırmızı dəniz': {
    az: 'Şarm əl-Şeyx, Qırmızı dəniz',
    en: 'Sharm El Sheikh, Red Sea',
    ru: 'Шарм-эль-Шейх, Красное море',
    tr: 'Şarm el-Şeyh, Kızıldeniz',
  },
  'Tiflis · Batum · Şəki': {
    az: 'Tiflis · Batum · Şəki',
    en: 'Tbilisi · Batumi · Sheki',
    ru: 'Тбилиси · Батуми · Шеки',
    tr: 'Tiflis · Batum · Şeki',
  },
};

export function translateKnownLabel(raw: string, locale: Locale): string {
  if (!raw) return raw;
  const hit = KNOWN_LABELS_MAP[raw];
  return hit ? hit[locale] || raw : raw;
}

function isLocalizedTextRecord(value: unknown): value is {
  az: string;
  en?: string;
  ru?: string;
  tr?: string;
} {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (typeof record.az !== 'string') return false;
  const keys = Object.keys(record);
  return keys.length > 0 && keys.every((k) => k === 'az' || k === 'en' || k === 'ru' || k === 'tr');
}

/**
 * Recursively fills ONLY missing/empty en, ru, tr fields on LocalizedText nodes
 * using SEED_TRANSLATION_MAP without mutating existing translations or object structure.
 */
export function localizeSeedTree<T>(input: T): T {
  if (!input || typeof input !== 'object') return input;

  if (Array.isArray(input)) {
    return input.map((item) => localizeSeedTree(item)) as unknown as T;
  }

  if (isLocalizedTextRecord(input)) {
    const entry = SEED_TRANSLATION_MAP[input.az];
    if (!entry) return { ...input } as unknown as T;
    return {
      az: input.az,
      en: input.en && input.en.trim() ? input.en : entry.en || input.en,
      ru: input.ru && input.ru.trim() ? input.ru : entry.ru || input.ru,
      tr: input.tr && input.tr.trim() ? input.tr : entry.tr || input.tr,
    } as unknown as T;
  }

  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
    out[key] = localizeSeedTree(val);
  }
  return out as T;
}
