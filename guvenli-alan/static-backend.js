/* GüvenliAlan — Static GitHub Pages Backend v3 (81 Provinces + EXIF-Safe Pictures + Reactions, Zero IP) */
(function () {
  "use strict";

  const STORAGE_KEY = "guvenli_alan_static_demo_v3";
  const SESSION_KEY = "guvenli_alan_static_session_v1";
  const META = {
  "ROOMS": [
    {
      "slug": "genel",
      "name": "k/GenelAkis",
      "title": "Genel Akış",
      "short": "Gündelik hayat, dertleşme, görsel paylaşım, fikir alma ve sohbet.",
      "description": "Belirli bir odaya sıkışmadan her konuda özgürce yazabileceğin ve güvenli görsel ekleyebileceğin ana topluluk akışı.",
      "default_topic": "duygusal_yalnizlik"
    },
    {
      "slug": "icini-dok",
      "name": "k/IciniDok",
      "title": "İçini Dök",
      "short": "Yargılanmadan, akıl verme baskısı olmadan sadece anlatmak için.",
      "description": "Günün yükünü, kırgınlıklarını veya aklından geçenleri anonim paylaş.",
      "default_topic": "duygusal_yalnizlik"
    },
    {
      "slug": "hukuki-haklar",
      "name": "k/HukukiHaklar",
      "title": "Hukuki Haklar",
      "short": "6284, uzaklaştırma, baro adli yardım, boşanma ve yasal yollar.",
      "description": "Hangi kuruma nasıl başvurulur, haklarımız neler? Bilgi, görsel şema ve deneyim alanı.",
      "default_topic": "hukuki_destek"
    },
    {
      "slug": "aile-ici-siddet",
      "name": "k/EvIciDayanisma",
      "title": "Ev İçi Dayanışma",
      "short": "Evdeki psikolojik/fiziksel şiddet veya baskıya karşı güvenli çıkış ve destek.",
      "description": "Ev içinde yaşanan şiddete, tehdide ve baskıya karşı birlik ve yönlendirme odası.",
      "default_topic": "siddet_guvenlik"
    },
    {
      "slug": "psikolojik-dayanisma",
      "name": "k/ZihinVeKaygi",
      "title": "Zihin & Kaygı",
      "short": "Anksiyete, tükenmişlik, uyku sorunları ve psikolojik rahatlama deneyimleri.",
      "description": "Kaygı, stres ve depresif dönemlerle baş etme pratikleri ve karşılıklı destek.",
      "default_topic": "psikolojik_destek"
    },
    {
      "slug": "ekonomik-bagimsizlik",
      "name": "k/EkonomiVeIs",
      "title": "Ekonomi & Yeni Başlangıç",
      "short": "İş bulma, maddi bağımsızlık, barınma ve sosyal destek deneyimleri.",
      "description": "Kendi ayakları üzerinde durmak, iş/kurs imkanları ve barınma çözümleri.",
      "default_topic": "ekonomik_barinma"
    }
  ],
  "MOOD_TAGS": [
    {
      "key": "sohbet",
      "label": "Sadece Sohbet / Fikir Alışverişi"
    },
    {
      "key": "yalniz",
      "label": "Yalnız & Anlaşılmamış"
    },
    {
      "key": "bunaltida",
      "label": "Kaygılı / Bunaldım"
    },
    {
      "key": "guvensiz",
      "label": "Tedirgin / Güvensiz"
    },
    {
      "key": "kararli",
      "label": "Çözüm & Hak Arıyorum"
    },
    {
      "key": "dinleyici",
      "label": "Dinlemeye & Destek Olmaya Hazırım"
    }
  ],
  "NEED_TAGS": [
    {
      "key": "duygusal_yalnizlik",
      "label": "Sohbet & Akran Dayanışması"
    },
    {
      "key": "psikolojik_destek",
      "label": "Psikolojik Destek & Kaygı"
    },
    {
      "key": "hukuki_destek",
      "label": "Hukuki Yol & Başvuru"
    },
    {
      "key": "siddet_guvenlik",
      "label": "Şiddet & Güvenlik"
    },
    {
      "key": "ekonomik_barinma",
      "label": "Ekonomik Güçlenme & Barınma"
    }
  ],
  "REACTION_TYPES": [
    {
      "key": "strength",
      "label": "Güç Diliyorum",
      "icon": "✦"
    },
    {
      "key": "same",
      "label": "Yalnız Değilsin",
      "icon": "◈"
    },
    {
      "key": "useful",
      "label": "Faydalı Bilgi",
      "icon": "✓"
    }
  ],
  "PROBLEM_CATALOG": [
    {
      "key": "psikolojik_destek",
      "label": "Psikolojik Destek & Kaygı",
      "short": "Anksiyete, tükenmişlik, uyku sorunları ve yoğun stres yükü.",
      "color": "#3ec6ad",
      "description": "Sürekli alarm hâlinde hissetme, panik belirtileri, değersizlik düşünceleri ve uyku düzensizlikleri üzerine anonim deneyim ve psikolojik ilk yardım başlıkları.",
      "examples": [
        "Gece uyuyamama ve susmayan zihin",
        "Panik atak ve nefes darlığı anları",
        "Aile baskısı kaynaklı tükenmişlik ve özgüven kaybı"
      ],
      "first_steps": [
        "Kısa 4-4-6 nefes ve 5-4-3-2-1 topraklama pratiğiyle bedeni sakinleştir.",
        "Sürekli destek için MHRS üzerinden kamu psikoloğu veya psikiyatri randevusu değerlendir.",
        "Toplulukta 'Zihin & Kaygı' odasında yargısız deneyim paylaşımlarına göz at."
      ],
      "channels": [
        "Alo 183",
        "MHRS (182)",
        "Belediye Kadın Dayanışma Merkezleri"
      ]
    },
    {
      "key": "hukuki_destek",
      "label": "Hukuki Yol & Başvuru",
      "short": "6284 korunma kararları, uzaklaştırma, adli yardım ve delil rehberi.",
      "color": "#6ea8fe",
      "description": "Yasal haklara erişim, ücretsiz avukat görevlendirmesi, gizlilik talebi ve mahkeme süreçleri hakkında pratik bilgi ve dayanışma.",
      "examples": [
        "6284 uzaklaştırma başvurusu nasıl yapılır?",
        "Baro Adli Yardım için hangi belgeler istenir?",
        "Adres ve kimlik gizliliği talebi dilekçesi"
      ],
      "first_steps": [
        "Acil 6284 tedbir kararında belge veya tanık şartı aranmadığını unutma.",
        "Gelirin yoksa bulunduğun ilin Baro Adli Yardım Bürosuna ücretsiz avukat için başvur.",
        "Tehdit mesajlarını tarih ve numara görünecek şekilde güvenli bir yedekte sakla."
      ],
      "channels": [
        "İl Barosu Adli Yardım",
        "Aile Mahkemesi",
        "Cumhuriyet Başsavcılığı"
      ]
    },
    {
      "key": "siddet_guvenlik",
      "label": "Şiddet & Güvenlik",
      "short": "Ev içi fiziksel, psikolojik veya dijital şiddet ve güvenli çıkış planı.",
      "color": "#ef6b6b",
      "description": "Tehdit, hakaret, ısrarlı takip, izolasyon ve güvenli ayrılma planlamasına dair acil yönlendirme ve dayanışma kayıtları.",
      "examples": [
        "Sürekli bağırma, tehdit ve korkutma",
        "Telefon veya konum üzerinden dijital takip",
        "Acil çıkış çantası ve güvenli geçiş planı"
      ],
      "first_steps": [
        "Anlık tehlikede 112 veya KADES ile doğrudan kolluk ekibi çağır.",
        "Ortak kullanılan cihazlarda konum ve hesap senkronizasyonunu kontrol et.",
        "Üstteki 'Gizlen (ESC)' butonuyla ekranı saniyede tarif sayfasına çevir."
      ],
      "channels": [
        "112 Acil",
        "KADES",
        "Alo 183",
        "ŞÖNİM"
      ]
    },
    {
      "key": "ekonomik_barinma",
      "label": "Ekonomik Güçlenme & Barınma",
      "short": "Konukevi, geçici barınma, maddi destek ve yeni düzen kurma.",
      "color": "#e9b949",
      "description": "Çalışma hakkının engellenmesi, birikim yokluğu, barınma ihtiyacı ve yeniden başlama süreçlerine ilişkin kaynaklar.",
      "examples": [
        "Gizli adresli kadın konukevine başvuru",
        "Çocuklarla birlikte güvenli barınma planı",
        "Mesleki kurs ve uzaktan gelir deneyimleri"
      ],
      "first_steps": [
        "Barınma ihtiyacı için Alo 183 veya en yakın ŞÖNİM ile iletişime geç.",
        "Acil nakdi destekler hakkında kaymakamlık SYDV biriminden bilgi al.",
        "Toplulukta 'Ekonomi & Yeni Başlangıç' odasında pratik tecrübeleri incele."
      ],
      "channels": [
        "ŞÖNİM",
        "SYDV",
        "Alo 183",
        "İŞKUR Kursları"
      ]
    },
    {
      "key": "duygusal_yalnizlik",
      "label": "Sohbet & Akran Dayanışması",
      "short": "Anlaşılmamış hissetme, yalnızlık ve yargısız sohbet ihtiyacı.",
      "color": "#a78bfa",
      "description": "Büyük bir kriz olmasa da kendini görünmez veya yalnız hissedenler için sessiz, küfürsüz ve takipsiz akran paylaşımı.",
      "examples": [
        "Çevrede kimseye anlatamama ve içe kapanma hâli",
        "Gece uykusuzluğunda sakin bir sohbet arayışı",
        "Ortak hislerle güvenli arkadaşlık kurma"
      ],
      "first_steps": [
        "Takipçi baskısı olmadan 'Konular' sekmesindeki sakin başlıklara katıl.",
        "Karşılıklı rıza olmadan kimsenin sana özel mesaj atamadığını bil.",
        "Kendi modunu güncelleyip uyumlu dinleyicilerle anonim eşleş."
      ],
      "channels": [
        "k/GenelAkis",
        "k/IciniDok",
        "Karşılıklı Mesajlar"
      ]
    }
  ],
  "REGIONS": [
    {
      "key": "marmara",
      "name": "Marmara Bölgesi"
    },
    {
      "key": "ic_anadolu",
      "name": "İç Anadolu Bölgesi"
    },
    {
      "key": "ege",
      "name": "Ege Bölgesi"
    },
    {
      "key": "akdeniz",
      "name": "Akdeniz Bölgesi"
    },
    {
      "key": "karadeniz",
      "name": "Karadeniz Bölgesi"
    },
    {
      "key": "dogu_anadolu",
      "name": "Doğu Anadolu Bölgesi"
    },
    {
      "key": "guneydogu_anadolu",
      "name": "Güneydoğu Anadolu Bölgesi"
    }
  ],
  "PROVINCES_BY_REGION": {
    "marmara": [
      "İstanbul",
      "Bursa",
      "Kocaeli",
      "Tekirdağ",
      "Balıkesir",
      "Sakarya",
      "Çanakkale",
      "Edirne",
      "Kırklareli",
      "Yalova",
      "Bilecik"
    ],
    "ic_anadolu": [
      "Ankara",
      "Konya",
      "Kayseri",
      "Eskişehir",
      "Sivas",
      "Kırıkkale",
      "Aksaray",
      "Karaman",
      "Kırşehir",
      "Niğde",
      "Nevşehir",
      "Yozgat",
      "Çankırı"
    ],
    "ege": [
      "İzmir",
      "Manisa",
      "Aydın",
      "Denizli",
      "Muğla",
      "Afyonkarahisar",
      "Kütahya",
      "Uşak"
    ],
    "akdeniz": [
      "Antalya",
      "Adana",
      "Mersin",
      "Hatay",
      "Kahramanmaraş",
      "Isparta",
      "Osmaniye",
      "Burdur"
    ],
    "karadeniz": [
      "Samsun",
      "Trabzon",
      "Ordu",
      "Zonguldak",
      "Tokat",
      "Çorum",
      "Amasya",
      "Giresun",
      "Rize",
      "Kastamonu",
      "Düzce",
      "Bolu",
      "Karabük",
      "Sinop",
      "Bartın",
      "Artvin",
      "Gümüşhane",
      "Bayburt"
    ],
    "dogu_anadolu": [
      "Erzurum",
      "Malatya",
      "Van",
      "Elazığ",
      "Ağrı",
      "Kars",
      "Erzincan",
      "Muş",
      "Bitlis",
      "Hakkâri",
      "Iğdır",
      "Bingöl",
      "Tunceli",
      "Ardahan"
    ],
    "guneydogu_anadolu": [
      "Gaziantep",
      "Şanlıurfa",
      "Diyarbakır",
      "Mardin",
      "Batman",
      "Adıyaman",
      "Siirt",
      "Şırnak",
      "Kilis"
    ]
  },
  "EMERGENCY_CONTACTS": [
    {
      "name": "112 Acil Çağrı Merkezi",
      "contact": "112",
      "scope": "Anlık fiziksel tehlike, yaralanma, acil polis/jandarma/ambulans",
      "note": "7/24 ücretsiz. Konuşamıyorsanız çağrıyı açık bırakın veya mesaj/KADES kullanın."
    },
    {
      "name": "KADES (Kadın Acil Destek Uygulaması)",
      "contact": "Mobil Uygulama (T.C. İçişleri Bakanlığı)",
      "scope": "Tek dokunuşla en yakın kolluk ekibini konuma yönlendirme",
      "note": "Telefonunuzda konum açıkken tek tuşla resmi acil müdahale ekibi çağırır."
    },
    {
      "name": "Alo 183 Sosyal Destek Hattı",
      "contact": "183",
      "scope": "Aile ve Sosyal Hizmetler Bakanlığı 7/24 şiddet, kadın, çocuk ve psikososyal destek",
      "note": "Ücretsizdir; ŞÖNİM ve sığınma evi süreçleri için doğrudan yönlendirme yapar."
    },
    {
      "name": "ŞÖNİM (Şiddet Önleme ve İzleme Merkezi)",
      "contact": "81 İl Müdürlükleri / Alo 183 üzerinden",
      "scope": "Geçici barınma (konukevi), psikolojik destek, hukuki rehberlik, maddi yardım koordinasyonu",
      "note": "Gizlilik esaslıdır; kimlik bilgileriniz koruma altına alınabilir."
    },
    {
      "name": "Baro Kadın Hakları Merkezleri & Adli Yardım",
      "contact": "Bulunduğunuz ilin Barosu",
      "scope": "Maddi imkanı olmayanlar için ücretsiz avukat görevlendirmesi",
      "note": "6284 tedbir kararları ve boşanma/velayet davaları için adli yardım talep edebilirsiniz."
    }
  ],
  "LEGAL_PATHWAYS": [
    {
      "id": "kanun-6284",
      "title": "6284 Sayılı Kanun Kapsamında Korunma & Uzaklaştırma",
      "who": "Ev içi şiddete, tehdide, ısrarlı takibe veya psikolojik/ekonomik baskıya maruz kalan her kadın",
      "steps": [
        "Şiddete uğradığınızda veya tehdit altındayken en yakın Polis Merkezi, Jandarma Karakolu, Cumhuriyet Başsavcılığı, ŞÖNİM veya doğrudan Aile Mahkemesine başvurabilirsiniz.",
        "6284 kapsamında acil tedbir kararları için BELGE VEYA TANIK ZORUNLULUĞU YOKTUR; beyanınız esas alınarak gecikmeksizin koruyucu karar verilebilir.",
        "Aile Mahkemesinden failin ortak konuttan uzaklaştırılması, size ve çocuklarınıza yaklaşmaması, iletişim araçlarıyla rahatsız etmemesi (önleyici tedbir) talep edilebilir.",
        "Başvurular ücretsizdir ve kimlik/adres bilgilerinizin gizlenmesini talep edebilirsiniz."
      ]
    },
    {
      "id": "delil-guvenligi",
      "title": "Darp Raporu ve Dijital Delil Güvenliği",
      "who": "Gelecekteki hukuki süreçler için kendini güvenceye almak isteyenler",
      "steps": [
        "Fiziksel şiddet sonrası en yakın devlet hastanesi acil servisine giderek adli/darp raporu alabilirsiniz (hastane polisi durumu kaydeder).",
        "Tehdit, hakaret veya ısrarlı takip içeren mesajların ekran görüntülerini tarih/saat ve gönderen numarası görünecek şekilde saklayın; güvenli bir yedek e-postaya veya güvendiğiniz bir yakına iletin.",
        "Telefonunuzun izlendiğinden şüpheleniyorsanız ortak kullanılan cihazlarda konum paylaşımını ve ortak hesap senkronizasyonunu kontrol edin; platformumuzda üstteki 'Hızlı Gizlen (ESC)' butonunu kullanabilirsiniz."
      ]
    },
    {
      "id": "siginma-ve-maddi",
      "title": "Barınma (Konukevi), Çocuklar ve Ekonomik Destek",
      "who": "Evden güvenli ayrılma planı yapan veya maddi desteği olmayan kadınlar",
      "steps": [
        "Alo 183 veya doğrudan ilinizdeki ŞÖNİM üzerinden gizli adresli Kadın Konukevlerine yerleştirme talep edebilirsiniz.",
        "Çocuklarınızla birlikte başvurduğunuzda yaş sınırları dahilinde çocuklarınız da sizinle konukevinde kalabilir.",
        "Kaymakamlık Sosyal Yardımlaşma ve Dayanışma Vakıfları (SYDV) ile Aile ve Sosyal Hizmetler İl Müdürlüklerinden acil nakdi yardım ve geçici maddi destek yolları hakkında bilgi alabilirsiniz.",
        "Geliriniz yoksa il barosunun Adli Yardım Bürosundan ücretsiz avukat talep ederek nafaka, velayet veya boşanma sürecini başlatabilirsiniz."
      ]
    }
  ],
  "CONSENT_TEXT": "1. TAKMA AD VE GİZLİLİK KURALI: Kayıt olurken KESİNLİKLE gerçek adınızı, soyadınızı, telefon numaranızı veya e-posta adresinizi yazmayın. Tamamen hayali bir takma ad seçin.\n2. SIFIR KONUM / SIFIR IP & EXIF TEMİZLİĞİ: Sunucuda IP adresiniz ve konumunuz tutulmaz. Eklediğiniz görseller tarayıcınızda otomatik yeniden işlenerek EXIF/GPS kamera izlerinden arındırılır. İsteğe bağlı seçeceğiniz il/bölge bilgisi profilinizde veya gönderinizde saklanmaz; yalnızca anonim ihtiyaç analizinde toplu sayaç olarak kullanılır.\n3. TIBBİ VE HUKUKİ SINIR: Bu platform ve içindeki yapay zekâ asistanı bir psikolog, doktor veya avukat değildir; tıbbi tanı ya da tedavi sunmaz. Acil tehlike anında 112, Alo 183 veya KADES üzerinden resmi birimlere ulaşın.\n4. KARŞILIKLI RIZA KURALI: Platformda takipçi sistemi yoktur. Özel mesajlaşma (DM) yalnızca iki kullanıcının birbirini karşılıklı arkadaş olarak onaylaması hâlinde açılır.\n5. GÖNÜLLÜ KATILIM (18+): 18 yaş ve üzeri olduğumu, küfür ve aşağılayıcı dil kullanmayacağımı ve anonim toplu istatistiklerin bilimsel çalışmada değerlendirilmesini kabul ediyorum."
};
  const DEMO_CARDS = {
  "night_window": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3MjAgMzgwIj4KICAgICAgICAgIDxkZWZzPgogICAgICAgICAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImJnMSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICAgICAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMwYjEzMjQiLz4KICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzEzMjIzOCIvPgogICAgICAgICAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzFiMmU0NCIvPgogICAgICAgICAgICA8L2xpbmVhckdyYWRpZW50PgogICAgICAgICAgICA8cmFkaWFsR3JhZGllbnQgaWQ9Im1vb24iIGN4PSI3OCUiIGN5PSIyNCUiIHI9IjMyJSI+CiAgICAgICAgICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2ZlZjNjNyIgc3RvcC1vcGFjaXR5PSIwLjk1Ii8+CiAgICAgICAgICAgICAgPHN0b3Agb2Zmc2V0PSIzNSUiIHN0b3AtY29sb3I9IiM2ZWE4ZmUiIHN0b3Atb3BhY2l0eT0iMC4yOCIvPgogICAgICAgICAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzBiMTMyNCIgc3RvcC1vcGFjaXR5PSIwIi8+CiAgICAgICAgICAgIDwvcmFkaWFsR3JhZGllbnQ+CiAgICAgICAgICA8L2RlZnM+CiAgICAgICAgICA8cmVjdCB3aWR0aD0iNzIwIiBoZWlnaHQ9IjM4MCIgcng9IjE4IiBmaWxsPSJ1cmwoI2JnMSkiLz4KICAgICAgICAgIDxyZWN0IHdpZHRoPSI3MjAiIGhlaWdodD0iMzgwIiByeD0iMTgiIGZpbGw9InVybCgjbW9vbikiLz4KICAgICAgICAgIDxjaXJjbGUgY3g9IjU2MCIgY3k9IjkyIiByPSIyOCIgZmlsbD0iI2ZlZjNjNyIgb3BhY2l0eT0iMC45MiIvPgogICAgICAgICAgPGNpcmNsZSBjeD0iMTQwIiBjeT0iNzAiIHI9IjIiIGZpbGw9IiNlMmU4ZjAiIG9wYWNpdHk9IjAuNyIvPgogICAgICAgICAgPGNpcmNsZSBjeD0iMjQwIiBjeT0iNDgiIHI9IjEuNiIgZmlsbD0iI2UyZThmMCIgb3BhY2l0eT0iMC41Ii8+CiAgICAgICAgICA8Y2lyY2xlIGN4PSIzODAiIGN5PSI4NCIgcj0iMi4xIiBmaWxsPSIjM2VjNmFkIiBvcGFjaXR5PSIwLjgiLz4KICAgICAgICAgIDxjaXJjbGUgY3g9IjQ2NSIgY3k9IjUyIiByPSIxLjUiIGZpbGw9IiNlMmU4ZjAiIG9wYWNpdHk9IjAuNiIvPgogICAgICAgICAgPHBhdGggZD0iTTAgMjk1IFExNjAgMjUwIDMzMCAyODUgVDcyMCAyNzAgTDcyMCAzODAgTDAgMzgwIFoiIGZpbGw9IiMwOTEwMWQiLz4KICAgICAgICAgIDxyZWN0IHg9Ijc2IiB5PSIyMTgiIHdpZHRoPSIxMTIiIGhlaWdodD0iODQiIHJ4PSIxNCIgZmlsbD0iIzE2MjMzNiIgc3Ryb2tlPSIjM2VjNmFkIiBzdHJva2Utb3BhY2l0eT0iMC4zOCIvPgogICAgICAgICAgPHBhdGggZD0iTTE4OCAyNDIgQzIwOCAyNDIgMjA4IDI3OCAxODggMjc4IiBmaWxsPSJub25lIiBzdHJva2U9IiMzZWM2YWQiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLW9wYWNpdHk9IjAuNSIvPgogICAgICAgICAgPHBhdGggZD0iTTExNCAyMDIgUTEyMiAxODQgMTE0IDE2OCBNMTM2IDIwMCBRMTQ0IDE4MCAxMzYgMTYyIE0xNTYgMjA0IFExNjQgMTg2IDE1NiAxNzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzk5ZjZlNCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIG9wYWNpdHk9IjAuNjUiLz4KICAgICAgICAgIDx0ZXh0IHg9IjIzNiIgeT0iMjQ2IiBmaWxsPSIjZWVmMmY3IiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCAtYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjIyIiBmb250LXdlaWdodD0iNzAwIj5HZWNlIE7DtmJldGkgJmFtcDsgU2Vzc2l6IE1vbGE8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSIyMzYiIHk9IjI3NiIgZmlsbD0iIzlmYjBjNyIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNSI+WWFsbsSxeiBkZcSfaWxzaW4g4oCUIGJpciBiYXJkYWsgc8SxY2FrIMOnYXkgYWwsIGnDp2luZGVuIGdlw6dlbmkgYsSxcmFrLjwvdGV4dD4KICAgICAgICAgIDxyZWN0IHg9IjIzNiIgeT0iMjk2IiB3aWR0aD0iMTg4IiBoZWlnaHQ9IjI4IiByeD0iMTQiIGZpbGw9IiMzZWM2YWQiIGZpbGwtb3BhY2l0eT0iMC4xNiIvPgogICAgICAgICAgPHRleHQgeD0iMjUyIiB5PSIzMTUiIGZpbGw9IiM1ZWVhZDQiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTIiIGZvbnQtd2VpZ2h0PSI2MDAiPkVYSUYgJmFtcDsgS29udW0gxLB6aW5kZW4gQXLEsW5kxLFyxLFsbcSxxZ8gR8O2cnNlbDwvdGV4dD4KICAgICAgICA8L3N2Zz4=",
  "legal_6284": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3MjAgMzgwIj4KICAgICAgICAgIDxkZWZzPgogICAgICAgICAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImJnMiIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICAgICAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMwZDE2MjgiLz4KICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMxNjI1NDQiLz4KICAgICAgICAgICAgPC9saW5lYXJHcmFkaWVudD4KICAgICAgICAgIDwvZGVmcz4KICAgICAgICAgIDxyZWN0IHdpZHRoPSI3MjAiIGhlaWdodD0iMzgwIiByeD0iMTgiIGZpbGw9InVybCgjYmcyKSIvPgogICAgICAgICAgPHJlY3QgeD0iMzQiIHk9IjMyIiB3aWR0aD0iNjUyIiBoZWlnaHQ9IjMxNiIgcng9IjE0IiBmaWxsPSIjMGYxYTJlIiBzdHJva2U9IiM2ZWE4ZmUiIHN0cm9rZS1vcGFjaXR5PSIwLjM1Ii8+CiAgICAgICAgICA8dGV4dCB4PSI2NCIgeT0iNzgiIGZpbGw9IiM2ZWE4ZmUiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtd2VpZ2h0PSI3MDAiIGxldHRlci1zcGFjaW5nPSIxIj5IVUtVS8SwIFlPTCBIQVLEsFRBU0kgw5ZaRVTEsDwvdGV4dD4KICAgICAgICAgIDx0ZXh0IHg9IjY0IiB5PSIxMTIiIGZpbGw9IiNlZWYyZjciIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZvbnQtd2VpZ2h0PSI3MDAiPjYyODQgU2F5xLFsxLEgS2FudW46IDMgVGVtZWwgR8O8dmVuY2U8L3RleHQ+CiAgICAgICAgICA8cmVjdCB4PSI2NCIgeT0iMTQwIiB3aWR0aD0iMTg2IiBoZWlnaHQ9IjE2NCIgcng9IjEyIiBmaWxsPSIjMTUyMzNkIiBzdHJva2U9IiMzZWM2YWQiIHN0cm9rZS1vcGFjaXR5PSIwLjM1Ii8+CiAgICAgICAgICA8dGV4dCB4PSI4MiIgeT0iMTc0IiBmaWxsPSIjM2VjNmFkIiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCAtYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE1LjUiIGZvbnQtd2VpZ2h0PSI3MDAiPjEuIEJlbGdlIMWeYXJ0xLEgWW9rPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iODIiIHk9IjIwNCIgZmlsbD0iI2NiZDVlMSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyI+QWNpbCBrb3J1eXVjdS/Dtm5sZXlpY2k8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSI4MiIgeT0iMjI0IiBmaWxsPSIjY2JkNWUxIiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCAtYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEzIj50ZWRiaXIgacOnaW4gZGFycCByYXBvcnU8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSI4MiIgeT0iMjQ0IiBmaWxsPSIjY2JkNWUxIiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCAtYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEzIj52ZXlhIHRhbsSxayBhcmFubWF6OzwvdGV4dD4KICAgICAgICAgIDx0ZXh0IHg9IjgyIiB5PSIyNjQiIGZpbGw9IiNlZWYyZjciIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiIGZvbnQtd2VpZ2h0PSI3MDAiPmJleWFuIGVzYXMgYWzEsW7EsXIuPC90ZXh0PgogICAgICAgICAgPHJlY3QgeD0iMjY3IiB5PSIxNDAiIHdpZHRoPSIxODYiIGhlaWdodD0iMTY0IiByeD0iMTIiIGZpbGw9IiMxNTIzM2QiIHN0cm9rZT0iIzZlYThmZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMzUiLz4KICAgICAgICAgIDx0ZXh0IHg9IjI4NSIgeT0iMTc0IiBmaWxsPSIjNmVhOGZlIiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCAtYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE1LjUiIGZvbnQtd2VpZ2h0PSI3MDAiPjIuIEFkcmVzIEdpemxpbGnEn2k8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSIyODUiIHk9IjIwNCIgZmlsbD0iI2NiZDVlMSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyI+RGlsZWvDp2VkZSBraW1saWsgdmU8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSIyODUiIHk9IjIyNCIgZmlsbD0iI2NiZDVlMSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyI+aWxldGnFn2ltIGJpbGdpbGVyaW5pemluPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMjg1IiB5PSIyNDQiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiPnTDvG0ga2F5xLF0bGFyZGEgZ2l6bGk8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSIyODUiIHk9IjI2NCIgZmlsbD0iI2VlZjJmNyIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyIgZm9udC13ZWlnaHQ9IjcwMCI+dHV0dWxtYXPEsW7EsSBpc3RleWluLjwvdGV4dD4KICAgICAgICAgIDxyZWN0IHg9IjQ3MCIgeT0iMTQwIiB3aWR0aD0iMTg2IiBoZWlnaHQ9IjE2NCIgcng9IjEyIiBmaWxsPSIjMTUyMzNkIiBzdHJva2U9IiNhNzhiZmEiIHN0cm9rZS1vcGFjaXR5PSIwLjM1Ii8+CiAgICAgICAgICA8dGV4dCB4PSI0ODgiIHk9IjE3NCIgZmlsbD0iI2E3OGJmYSIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNS41IiBmb250LXdlaWdodD0iNzAwIj4zLiDDnGNyZXRzaXogQXZ1a2F0PC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iNDg4IiB5PSIyMDQiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiPkhhcsOnIHZlIG1hc3JhZiB5b2t0dXIuPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iNDg4IiB5PSIyMjQiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiPsSwbCBCYXJvc3UgQWRsaSBZYXJkxLFtPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iNDg4IiB5PSIyNDQiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiPnZlIMWew5ZOxLBNIMO8Y3JldHNpejwvdGV4dD4KICAgICAgICAgIDx0ZXh0IHg9IjQ4OCIgeT0iMjY0IiBmaWxsPSIjZWVmMmY3IiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCAtYXBwbGUtc3lzdGVtLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEzIiBmb250LXdlaWdodD0iNzAwIj5kZXN0ZWsgc2HEn2xhci48L3RleHQ+CiAgICAgICAgPC9zdmc+",
  "breathing_card": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3MjAgMzgwIj4KICAgICAgICAgIDxkZWZzPgogICAgICAgICAgICA8bGluZWFyR3JhZGllbnQgaWQ9ImJnMyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICAgICAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMwOTE5MWYiLz4KICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMxMzJiMzEiLz4KICAgICAgICAgICAgPC9saW5lYXJHcmFkaWVudD4KICAgICAgICAgIDwvZGVmcz4KICAgICAgICAgIDxyZWN0IHdpZHRoPSI3MjAiIGhlaWdodD0iMzgwIiByeD0iMTgiIGZpbGw9InVybCgjYmczKSIvPgogICAgICAgICAgPGNpcmNsZSBjeD0iMTcwIiBjeT0iMTkwIiByPSIxMDIiIGZpbGw9IiMzZWM2YWQiIGZpbGwtb3BhY2l0eT0iMC4xIiBzdHJva2U9IiMzZWM2YWQiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLW9wYWNpdHk9IjAuNDUiLz4KICAgICAgICAgIDxjaXJjbGUgY3g9IjE3MCIgY3k9IjE5MCIgcj0iNjgiIGZpbGw9IiMzZWM2YWQiIGZpbGwtb3BhY2l0eT0iMC4xNiIgc3Ryb2tlPSIjNWVlYWQ0IiBzdHJva2Utd2lkdGg9IjEuNSIgc3Ryb2tlLW9wYWNpdHk9IjAuNiIvPgogICAgICAgICAgPHRleHQgeD0iMTcwIiB5PSIxODYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNlZWYyZjciIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZvbnQtd2VpZ2h0PSI3MDAiPjQgwrcgNCDCtyA2PC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMTcwIiB5PSIyMTIiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OWY2ZTQiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiIGZvbnQtd2VpZ2h0PSI2MDAiPk5lZmVzIFJpdG1pPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMzE4IiB5PSIxMTQiIGZpbGw9IiM1ZWVhZDQiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiIGZvbnQtd2VpZ2h0PSI3MDAiIGxldHRlci1zcGFjaW5nPSIxIj5TxLBOxLBSIFPEsFNURU3EsE7EsCBTQUvEsE5MRcWeVMSwUk1FPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMzE4IiB5PSIxNDgiIGZpbGw9IiNlZWYyZjciIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjMiIGZvbnQtd2VpZ2h0PSI3MDAiPlBhbmlrIEFuxLFuZGEgNjAgU2FuaXllbGlrIMOHYXBhPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMzE4IiB5PSIxODgiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTUiPuKAoiBCdXJudW5kYW4gNCBzYW5peWUgeWF2YcWfw6dhIG5lZmVzIGFsPC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMzE4IiB5PSIyMTgiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTUiPuKAoiBPbXV6bGFyxLFuxLEgZMO8xZ/DvHLDvHAgNCBzYW5peWUgdHV0PC90ZXh0PgogICAgICAgICAgPHRleHQgeD0iMzE4IiB5PSIyNDgiIGZpbGw9IiNjYmQ1ZTEiIGZvbnQtZmFtaWx5PSJzeXN0ZW0tdWksIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTUiPuKAoiBBxJ96xLFuZGFuIDYgc2FuaXllZGUgdXp1biB2ZSB5dW11xZ9hayB2ZXI8L3RleHQ+CiAgICAgICAgICA8dGV4dCB4PSIzMTgiIHk9IjI4NCIgZmlsbD0iIzhhOTdhYiIgZm9udC1mYW1pbHk9InN5c3RlbS11aSwgLWFwcGxlLXN5c3RlbSwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyI+RXRyYWbEsW5kYSBnw7ZyZMO8xJ/DvG4gNSBuZXNuZXlpIGnDp2luZGVuIHNlc3NpemNlIHNheS48L3RleHQ+CiAgICAgICAgPC9zdmc+"
};
  const SEED_REGIONAL_STATS = [{"id": 1, "region_key": "marmara", "province_name": "İstanbul", "topic_key": "psikolojik_destek", "entry_count": 28}, {"id": 2, "region_key": "marmara", "province_name": "İstanbul", "topic_key": "hukuki_destek", "entry_count": 22}, {"id": 3, "region_key": "marmara", "province_name": "İstanbul", "topic_key": "siddet_guvenlik", "entry_count": 16}, {"id": 4, "region_key": "marmara", "province_name": "İstanbul", "topic_key": "ekonomik_barinma", "entry_count": 14}, {"id": 5, "region_key": "marmara", "province_name": "İstanbul", "topic_key": "duygusal_yalnizlik", "entry_count": 19}, {"id": 6, "region_key": "marmara", "province_name": "Bursa", "topic_key": "psikolojik_destek", "entry_count": 11}, {"id": 7, "region_key": "marmara", "province_name": "Bursa", "topic_key": "hukuki_destek", "entry_count": 9}, {"id": 8, "region_key": "marmara", "province_name": "Bursa", "topic_key": "siddet_guvenlik", "entry_count": 12}, {"id": 9, "region_key": "marmara", "province_name": "Bursa", "topic_key": "ekonomik_barinma", "entry_count": 8}, {"id": 10, "region_key": "marmara", "province_name": "Bursa", "topic_key": "duygusal_yalnizlik", "entry_count": 7}, {"id": 11, "region_key": "marmara", "province_name": "Kocaeli", "topic_key": "psikolojik_destek", "entry_count": 9}, {"id": 12, "region_key": "marmara", "province_name": "Kocaeli", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 13, "region_key": "marmara", "province_name": "Kocaeli", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 14, "region_key": "marmara", "province_name": "Kocaeli", "topic_key": "ekonomik_barinma", "entry_count": 11}, {"id": 15, "region_key": "marmara", "province_name": "Kocaeli", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 16, "region_key": "marmara", "province_name": "Tekirdağ", "topic_key": "psikolojik_destek", "entry_count": 8}, {"id": 17, "region_key": "marmara", "province_name": "Tekirdağ", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 18, "region_key": "marmara", "province_name": "Tekirdağ", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 19, "region_key": "marmara", "province_name": "Tekirdağ", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 20, "region_key": "marmara", "province_name": "Tekirdağ", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 21, "region_key": "marmara", "province_name": "Balıkesir", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 22, "region_key": "marmara", "province_name": "Balıkesir", "topic_key": "hukuki_destek", "entry_count": 6}, {"id": 23, "region_key": "marmara", "province_name": "Balıkesir", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 24, "region_key": "marmara", "province_name": "Balıkesir", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 25, "region_key": "marmara", "province_name": "Balıkesir", "topic_key": "duygusal_yalnizlik", "entry_count": 9}, {"id": 26, "region_key": "marmara", "province_name": "Sakarya", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 27, "region_key": "marmara", "province_name": "Sakarya", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 28, "region_key": "marmara", "province_name": "Sakarya", "topic_key": "siddet_guvenlik", "entry_count": 8}, {"id": 29, "region_key": "marmara", "province_name": "Sakarya", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 30, "region_key": "marmara", "province_name": "Sakarya", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 31, "region_key": "marmara", "province_name": "Çanakkale", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 32, "region_key": "marmara", "province_name": "Çanakkale", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 33, "region_key": "marmara", "province_name": "Çanakkale", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 34, "region_key": "marmara", "province_name": "Çanakkale", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 35, "region_key": "marmara", "province_name": "Çanakkale", "topic_key": "duygusal_yalnizlik", "entry_count": 8}, {"id": 36, "region_key": "marmara", "province_name": "Edirne", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 37, "region_key": "marmara", "province_name": "Edirne", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 38, "region_key": "marmara", "province_name": "Edirne", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 39, "region_key": "marmara", "province_name": "Edirne", "topic_key": "ekonomik_barinma", "entry_count": 3}, {"id": 40, "region_key": "marmara", "province_name": "Edirne", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 41, "region_key": "marmara", "province_name": "Kırklareli", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 42, "region_key": "marmara", "province_name": "Kırklareli", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 43, "region_key": "marmara", "province_name": "Kırklareli", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 44, "region_key": "marmara", "province_name": "Kırklareli", "topic_key": "ekonomik_barinma", "entry_count": 3}, {"id": 45, "region_key": "marmara", "province_name": "Kırklareli", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 46, "region_key": "marmara", "province_name": "Yalova", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 47, "region_key": "marmara", "province_name": "Yalova", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 48, "region_key": "marmara", "province_name": "Yalova", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 49, "region_key": "marmara", "province_name": "Yalova", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 50, "region_key": "marmara", "province_name": "Yalova", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 51, "region_key": "marmara", "province_name": "Bilecik", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 52, "region_key": "marmara", "province_name": "Bilecik", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 53, "region_key": "marmara", "province_name": "Bilecik", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 54, "region_key": "marmara", "province_name": "Bilecik", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 55, "region_key": "marmara", "province_name": "Bilecik", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 56, "region_key": "ic_anadolu", "province_name": "Ankara", "topic_key": "psikolojik_destek", "entry_count": 19}, {"id": 57, "region_key": "ic_anadolu", "province_name": "Ankara", "topic_key": "hukuki_destek", "entry_count": 23}, {"id": 58, "region_key": "ic_anadolu", "province_name": "Ankara", "topic_key": "siddet_guvenlik", "entry_count": 11}, {"id": 59, "region_key": "ic_anadolu", "province_name": "Ankara", "topic_key": "ekonomik_barinma", "entry_count": 10}, {"id": 60, "region_key": "ic_anadolu", "province_name": "Ankara", "topic_key": "duygusal_yalnizlik", "entry_count": 14}, {"id": 61, "region_key": "ic_anadolu", "province_name": "Konya", "topic_key": "psikolojik_destek", "entry_count": 9}, {"id": 62, "region_key": "ic_anadolu", "province_name": "Konya", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 63, "region_key": "ic_anadolu", "province_name": "Konya", "topic_key": "siddet_guvenlik", "entry_count": 9}, {"id": 64, "region_key": "ic_anadolu", "province_name": "Konya", "topic_key": "ekonomik_barinma", "entry_count": 14}, {"id": 65, "region_key": "ic_anadolu", "province_name": "Konya", "topic_key": "duygusal_yalnizlik", "entry_count": 7}, {"id": 66, "region_key": "ic_anadolu", "province_name": "Kayseri", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 67, "region_key": "ic_anadolu", "province_name": "Kayseri", "topic_key": "hukuki_destek", "entry_count": 10}, {"id": 68, "region_key": "ic_anadolu", "province_name": "Kayseri", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 69, "region_key": "ic_anadolu", "province_name": "Kayseri", "topic_key": "ekonomik_barinma", "entry_count": 8}, {"id": 70, "region_key": "ic_anadolu", "province_name": "Kayseri", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 71, "region_key": "ic_anadolu", "province_name": "Eskişehir", "topic_key": "psikolojik_destek", "entry_count": 14}, {"id": 72, "region_key": "ic_anadolu", "province_name": "Eskişehir", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 73, "region_key": "ic_anadolu", "province_name": "Eskişehir", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 74, "region_key": "ic_anadolu", "province_name": "Eskişehir", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 75, "region_key": "ic_anadolu", "province_name": "Eskişehir", "topic_key": "duygusal_yalnizlik", "entry_count": 12}, {"id": 76, "region_key": "ic_anadolu", "province_name": "Sivas", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 77, "region_key": "ic_anadolu", "province_name": "Sivas", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 78, "region_key": "ic_anadolu", "province_name": "Sivas", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 79, "region_key": "ic_anadolu", "province_name": "Sivas", "topic_key": "ekonomik_barinma", "entry_count": 8}, {"id": 80, "region_key": "ic_anadolu", "province_name": "Sivas", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 81, "region_key": "ic_anadolu", "province_name": "Kırıkkale", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 82, "region_key": "ic_anadolu", "province_name": "Kırıkkale", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 83, "region_key": "ic_anadolu", "province_name": "Kırıkkale", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 84, "region_key": "ic_anadolu", "province_name": "Kırıkkale", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 85, "region_key": "ic_anadolu", "province_name": "Kırıkkale", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 86, "region_key": "ic_anadolu", "province_name": "Aksaray", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 87, "region_key": "ic_anadolu", "province_name": "Aksaray", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 88, "region_key": "ic_anadolu", "province_name": "Aksaray", "topic_key": "siddet_guvenlik", "entry_count": 7}, {"id": 89, "region_key": "ic_anadolu", "province_name": "Aksaray", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 90, "region_key": "ic_anadolu", "province_name": "Aksaray", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 91, "region_key": "ic_anadolu", "province_name": "Karaman", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 92, "region_key": "ic_anadolu", "province_name": "Karaman", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 93, "region_key": "ic_anadolu", "province_name": "Karaman", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 94, "region_key": "ic_anadolu", "province_name": "Karaman", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 95, "region_key": "ic_anadolu", "province_name": "Karaman", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 96, "region_key": "ic_anadolu", "province_name": "Kırşehir", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 97, "region_key": "ic_anadolu", "province_name": "Kırşehir", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 98, "region_key": "ic_anadolu", "province_name": "Kırşehir", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 99, "region_key": "ic_anadolu", "province_name": "Kırşehir", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 100, "region_key": "ic_anadolu", "province_name": "Kırşehir", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 101, "region_key": "ic_anadolu", "province_name": "Niğde", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 102, "region_key": "ic_anadolu", "province_name": "Niğde", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 103, "region_key": "ic_anadolu", "province_name": "Niğde", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 104, "region_key": "ic_anadolu", "province_name": "Niğde", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 105, "region_key": "ic_anadolu", "province_name": "Niğde", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 106, "region_key": "ic_anadolu", "province_name": "Nevşehir", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 107, "region_key": "ic_anadolu", "province_name": "Nevşehir", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 108, "region_key": "ic_anadolu", "province_name": "Nevşehir", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 109, "region_key": "ic_anadolu", "province_name": "Nevşehir", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 110, "region_key": "ic_anadolu", "province_name": "Nevşehir", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 111, "region_key": "ic_anadolu", "province_name": "Yozgat", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 112, "region_key": "ic_anadolu", "province_name": "Yozgat", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 113, "region_key": "ic_anadolu", "province_name": "Yozgat", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 114, "region_key": "ic_anadolu", "province_name": "Yozgat", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 115, "region_key": "ic_anadolu", "province_name": "Yozgat", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 116, "region_key": "ic_anadolu", "province_name": "Çankırı", "topic_key": "psikolojik_destek", "entry_count": 3}, {"id": 117, "region_key": "ic_anadolu", "province_name": "Çankırı", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 118, "region_key": "ic_anadolu", "province_name": "Çankırı", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 119, "region_key": "ic_anadolu", "province_name": "Çankırı", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 120, "region_key": "ic_anadolu", "province_name": "Çankırı", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 121, "region_key": "ege", "province_name": "İzmir", "topic_key": "psikolojik_destek", "entry_count": 22}, {"id": 122, "region_key": "ege", "province_name": "İzmir", "topic_key": "hukuki_destek", "entry_count": 14}, {"id": 123, "region_key": "ege", "province_name": "İzmir", "topic_key": "siddet_guvenlik", "entry_count": 10}, {"id": 124, "region_key": "ege", "province_name": "İzmir", "topic_key": "ekonomik_barinma", "entry_count": 9}, {"id": 125, "region_key": "ege", "province_name": "İzmir", "topic_key": "duygusal_yalnizlik", "entry_count": 16}, {"id": 126, "region_key": "ege", "province_name": "Manisa", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 127, "region_key": "ege", "province_name": "Manisa", "topic_key": "hukuki_destek", "entry_count": 6}, {"id": 128, "region_key": "ege", "province_name": "Manisa", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 129, "region_key": "ege", "province_name": "Manisa", "topic_key": "ekonomik_barinma", "entry_count": 9}, {"id": 130, "region_key": "ege", "province_name": "Manisa", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 131, "region_key": "ege", "province_name": "Aydın", "topic_key": "psikolojik_destek", "entry_count": 8}, {"id": 132, "region_key": "ege", "province_name": "Aydın", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 133, "region_key": "ege", "province_name": "Aydın", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 134, "region_key": "ege", "province_name": "Aydın", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 135, "region_key": "ege", "province_name": "Aydın", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 136, "region_key": "ege", "province_name": "Denizli", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 137, "region_key": "ege", "province_name": "Denizli", "topic_key": "hukuki_destek", "entry_count": 9}, {"id": 138, "region_key": "ege", "province_name": "Denizli", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 139, "region_key": "ege", "province_name": "Denizli", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 140, "region_key": "ege", "province_name": "Denizli", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 141, "region_key": "ege", "province_name": "Muğla", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 142, "region_key": "ege", "province_name": "Muğla", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 143, "region_key": "ege", "province_name": "Muğla", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 144, "region_key": "ege", "province_name": "Muğla", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 145, "region_key": "ege", "province_name": "Muğla", "topic_key": "duygusal_yalnizlik", "entry_count": 9}, {"id": 146, "region_key": "ege", "province_name": "Afyonkarahisar", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 147, "region_key": "ege", "province_name": "Afyonkarahisar", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 148, "region_key": "ege", "province_name": "Afyonkarahisar", "topic_key": "siddet_guvenlik", "entry_count": 7}, {"id": 149, "region_key": "ege", "province_name": "Afyonkarahisar", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 150, "region_key": "ege", "province_name": "Afyonkarahisar", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 151, "region_key": "ege", "province_name": "Kütahya", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 152, "region_key": "ege", "province_name": "Kütahya", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 153, "region_key": "ege", "province_name": "Kütahya", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 154, "region_key": "ege", "province_name": "Kütahya", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 155, "region_key": "ege", "province_name": "Kütahya", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 156, "region_key": "ege", "province_name": "Uşak", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 157, "region_key": "ege", "province_name": "Uşak", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 158, "region_key": "ege", "province_name": "Uşak", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 159, "region_key": "ege", "province_name": "Uşak", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 160, "region_key": "ege", "province_name": "Uşak", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 161, "region_key": "akdeniz", "province_name": "Antalya", "topic_key": "psikolojik_destek", "entry_count": 14}, {"id": 162, "region_key": "akdeniz", "province_name": "Antalya", "topic_key": "hukuki_destek", "entry_count": 10}, {"id": 163, "region_key": "akdeniz", "province_name": "Antalya", "topic_key": "siddet_guvenlik", "entry_count": 8}, {"id": 164, "region_key": "akdeniz", "province_name": "Antalya", "topic_key": "ekonomik_barinma", "entry_count": 12}, {"id": 165, "region_key": "akdeniz", "province_name": "Antalya", "topic_key": "duygusal_yalnizlik", "entry_count": 10}, {"id": 166, "region_key": "akdeniz", "province_name": "Adana", "topic_key": "psikolojik_destek", "entry_count": 10}, {"id": 167, "region_key": "akdeniz", "province_name": "Adana", "topic_key": "hukuki_destek", "entry_count": 11}, {"id": 168, "region_key": "akdeniz", "province_name": "Adana", "topic_key": "siddet_guvenlik", "entry_count": 15}, {"id": 169, "region_key": "akdeniz", "province_name": "Adana", "topic_key": "ekonomik_barinma", "entry_count": 10}, {"id": 170, "region_key": "akdeniz", "province_name": "Adana", "topic_key": "duygusal_yalnizlik", "entry_count": 7}, {"id": 171, "region_key": "akdeniz", "province_name": "Mersin", "topic_key": "psikolojik_destek", "entry_count": 9}, {"id": 172, "region_key": "akdeniz", "province_name": "Mersin", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 173, "region_key": "akdeniz", "province_name": "Mersin", "topic_key": "siddet_guvenlik", "entry_count": 7}, {"id": 174, "region_key": "akdeniz", "province_name": "Mersin", "topic_key": "ekonomik_barinma", "entry_count": 11}, {"id": 175, "region_key": "akdeniz", "province_name": "Mersin", "topic_key": "duygusal_yalnizlik", "entry_count": 8}, {"id": 176, "region_key": "akdeniz", "province_name": "Hatay", "topic_key": "psikolojik_destek", "entry_count": 15}, {"id": 177, "region_key": "akdeniz", "province_name": "Hatay", "topic_key": "hukuki_destek", "entry_count": 9}, {"id": 178, "region_key": "akdeniz", "province_name": "Hatay", "topic_key": "siddet_guvenlik", "entry_count": 7}, {"id": 179, "region_key": "akdeniz", "province_name": "Hatay", "topic_key": "ekonomik_barinma", "entry_count": 13}, {"id": 180, "region_key": "akdeniz", "province_name": "Hatay", "topic_key": "duygusal_yalnizlik", "entry_count": 8}, {"id": 181, "region_key": "akdeniz", "province_name": "Kahramanmaraş", "topic_key": "psikolojik_destek", "entry_count": 12}, {"id": 182, "region_key": "akdeniz", "province_name": "Kahramanmaraş", "topic_key": "hukuki_destek", "entry_count": 7}, {"id": 183, "region_key": "akdeniz", "province_name": "Kahramanmaraş", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 184, "region_key": "akdeniz", "province_name": "Kahramanmaraş", "topic_key": "ekonomik_barinma", "entry_count": 10}, {"id": 185, "region_key": "akdeniz", "province_name": "Kahramanmaraş", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 186, "region_key": "akdeniz", "province_name": "Isparta", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 187, "region_key": "akdeniz", "province_name": "Isparta", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 188, "region_key": "akdeniz", "province_name": "Isparta", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 189, "region_key": "akdeniz", "province_name": "Isparta", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 190, "region_key": "akdeniz", "province_name": "Isparta", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 191, "region_key": "akdeniz", "province_name": "Osmaniye", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 192, "region_key": "akdeniz", "province_name": "Osmaniye", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 193, "region_key": "akdeniz", "province_name": "Osmaniye", "topic_key": "siddet_guvenlik", "entry_count": 7}, {"id": 194, "region_key": "akdeniz", "province_name": "Osmaniye", "topic_key": "ekonomik_barinma", "entry_count": 8}, {"id": 195, "region_key": "akdeniz", "province_name": "Osmaniye", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 196, "region_key": "akdeniz", "province_name": "Burdur", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 197, "region_key": "akdeniz", "province_name": "Burdur", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 198, "region_key": "akdeniz", "province_name": "Burdur", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 199, "region_key": "akdeniz", "province_name": "Burdur", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 200, "region_key": "akdeniz", "province_name": "Burdur", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 201, "region_key": "karadeniz", "province_name": "Samsun", "topic_key": "psikolojik_destek", "entry_count": 9}, {"id": 202, "region_key": "karadeniz", "province_name": "Samsun", "topic_key": "hukuki_destek", "entry_count": 11}, {"id": 203, "region_key": "karadeniz", "province_name": "Samsun", "topic_key": "siddet_guvenlik", "entry_count": 7}, {"id": 204, "region_key": "karadeniz", "province_name": "Samsun", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 205, "region_key": "karadeniz", "province_name": "Samsun", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 206, "region_key": "karadeniz", "province_name": "Trabzon", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 207, "region_key": "karadeniz", "province_name": "Trabzon", "topic_key": "hukuki_destek", "entry_count": 6}, {"id": 208, "region_key": "karadeniz", "province_name": "Trabzon", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 209, "region_key": "karadeniz", "province_name": "Trabzon", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 210, "region_key": "karadeniz", "province_name": "Trabzon", "topic_key": "duygusal_yalnizlik", "entry_count": 9}, {"id": 211, "region_key": "karadeniz", "province_name": "Ordu", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 212, "region_key": "karadeniz", "province_name": "Ordu", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 213, "region_key": "karadeniz", "province_name": "Ordu", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 214, "region_key": "karadeniz", "province_name": "Ordu", "topic_key": "ekonomik_barinma", "entry_count": 8}, {"id": 215, "region_key": "karadeniz", "province_name": "Ordu", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 216, "region_key": "karadeniz", "province_name": "Zonguldak", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 217, "region_key": "karadeniz", "province_name": "Zonguldak", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 218, "region_key": "karadeniz", "province_name": "Zonguldak", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 219, "region_key": "karadeniz", "province_name": "Zonguldak", "topic_key": "ekonomik_barinma", "entry_count": 9}, {"id": 220, "region_key": "karadeniz", "province_name": "Zonguldak", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 221, "region_key": "karadeniz", "province_name": "Tokat", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 222, "region_key": "karadeniz", "province_name": "Tokat", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 223, "region_key": "karadeniz", "province_name": "Tokat", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 224, "region_key": "karadeniz", "province_name": "Tokat", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 225, "region_key": "karadeniz", "province_name": "Tokat", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 226, "region_key": "karadeniz", "province_name": "Çorum", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 227, "region_key": "karadeniz", "province_name": "Çorum", "topic_key": "hukuki_destek", "entry_count": 7}, {"id": 228, "region_key": "karadeniz", "province_name": "Çorum", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 229, "region_key": "karadeniz", "province_name": "Çorum", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 230, "region_key": "karadeniz", "province_name": "Çorum", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 231, "region_key": "karadeniz", "province_name": "Amasya", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 232, "region_key": "karadeniz", "province_name": "Amasya", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 233, "region_key": "karadeniz", "province_name": "Amasya", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 234, "region_key": "karadeniz", "province_name": "Amasya", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 235, "region_key": "karadeniz", "province_name": "Amasya", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 236, "region_key": "karadeniz", "province_name": "Giresun", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 237, "region_key": "karadeniz", "province_name": "Giresun", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 238, "region_key": "karadeniz", "province_name": "Giresun", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 239, "region_key": "karadeniz", "province_name": "Giresun", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 240, "region_key": "karadeniz", "province_name": "Giresun", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 241, "region_key": "karadeniz", "province_name": "Rize", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 242, "region_key": "karadeniz", "province_name": "Rize", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 243, "region_key": "karadeniz", "province_name": "Rize", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 244, "region_key": "karadeniz", "province_name": "Rize", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 245, "region_key": "karadeniz", "province_name": "Rize", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 246, "region_key": "karadeniz", "province_name": "Kastamonu", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 247, "region_key": "karadeniz", "province_name": "Kastamonu", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 248, "region_key": "karadeniz", "province_name": "Kastamonu", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 249, "region_key": "karadeniz", "province_name": "Kastamonu", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 250, "region_key": "karadeniz", "province_name": "Kastamonu", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 251, "region_key": "karadeniz", "province_name": "Düzce", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 252, "region_key": "karadeniz", "province_name": "Düzce", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 253, "region_key": "karadeniz", "province_name": "Düzce", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 254, "region_key": "karadeniz", "province_name": "Düzce", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 255, "region_key": "karadeniz", "province_name": "Düzce", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 256, "region_key": "karadeniz", "province_name": "Bolu", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 257, "region_key": "karadeniz", "province_name": "Bolu", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 258, "region_key": "karadeniz", "province_name": "Bolu", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 259, "region_key": "karadeniz", "province_name": "Bolu", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 260, "region_key": "karadeniz", "province_name": "Bolu", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 261, "region_key": "karadeniz", "province_name": "Karabük", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 262, "region_key": "karadeniz", "province_name": "Karabük", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 263, "region_key": "karadeniz", "province_name": "Karabük", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 264, "region_key": "karadeniz", "province_name": "Karabük", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 265, "region_key": "karadeniz", "province_name": "Karabük", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 266, "region_key": "karadeniz", "province_name": "Sinop", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 267, "region_key": "karadeniz", "province_name": "Sinop", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 268, "region_key": "karadeniz", "province_name": "Sinop", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 269, "region_key": "karadeniz", "province_name": "Sinop", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 270, "region_key": "karadeniz", "province_name": "Sinop", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 271, "region_key": "karadeniz", "province_name": "Bartın", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 272, "region_key": "karadeniz", "province_name": "Bartın", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 273, "region_key": "karadeniz", "province_name": "Bartın", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 274, "region_key": "karadeniz", "province_name": "Bartın", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 275, "region_key": "karadeniz", "province_name": "Bartın", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 276, "region_key": "karadeniz", "province_name": "Artvin", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 277, "region_key": "karadeniz", "province_name": "Artvin", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 278, "region_key": "karadeniz", "province_name": "Artvin", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 279, "region_key": "karadeniz", "province_name": "Artvin", "topic_key": "ekonomik_barinma", "entry_count": 3}, {"id": 280, "region_key": "karadeniz", "province_name": "Artvin", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 281, "region_key": "karadeniz", "province_name": "Gümüşhane", "topic_key": "psikolojik_destek", "entry_count": 3}, {"id": 282, "region_key": "karadeniz", "province_name": "Gümüşhane", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 283, "region_key": "karadeniz", "province_name": "Gümüşhane", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 284, "region_key": "karadeniz", "province_name": "Gümüşhane", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 285, "region_key": "karadeniz", "province_name": "Gümüşhane", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 286, "region_key": "karadeniz", "province_name": "Bayburt", "topic_key": "psikolojik_destek", "entry_count": 3}, {"id": 287, "region_key": "karadeniz", "province_name": "Bayburt", "topic_key": "hukuki_destek", "entry_count": 2}, {"id": 288, "region_key": "karadeniz", "province_name": "Bayburt", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 289, "region_key": "karadeniz", "province_name": "Bayburt", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 290, "region_key": "karadeniz", "province_name": "Bayburt", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 291, "region_key": "dogu_anadolu", "province_name": "Erzurum", "topic_key": "psikolojik_destek", "entry_count": 7}, {"id": 292, "region_key": "dogu_anadolu", "province_name": "Erzurum", "topic_key": "hukuki_destek", "entry_count": 7}, {"id": 293, "region_key": "dogu_anadolu", "province_name": "Erzurum", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 294, "region_key": "dogu_anadolu", "province_name": "Erzurum", "topic_key": "ekonomik_barinma", "entry_count": 11}, {"id": 295, "region_key": "dogu_anadolu", "province_name": "Erzurum", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 296, "region_key": "dogu_anadolu", "province_name": "Malatya", "topic_key": "psikolojik_destek", "entry_count": 11}, {"id": 297, "region_key": "dogu_anadolu", "province_name": "Malatya", "topic_key": "hukuki_destek", "entry_count": 7}, {"id": 298, "region_key": "dogu_anadolu", "province_name": "Malatya", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 299, "region_key": "dogu_anadolu", "province_name": "Malatya", "topic_key": "ekonomik_barinma", "entry_count": 10}, {"id": 300, "region_key": "dogu_anadolu", "province_name": "Malatya", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 301, "region_key": "dogu_anadolu", "province_name": "Van", "topic_key": "psikolojik_destek", "entry_count": 8}, {"id": 302, "region_key": "dogu_anadolu", "province_name": "Van", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 303, "region_key": "dogu_anadolu", "province_name": "Van", "topic_key": "siddet_guvenlik", "entry_count": 11}, {"id": 304, "region_key": "dogu_anadolu", "province_name": "Van", "topic_key": "ekonomik_barinma", "entry_count": 9}, {"id": 305, "region_key": "dogu_anadolu", "province_name": "Van", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 306, "region_key": "dogu_anadolu", "province_name": "Elazığ", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 307, "region_key": "dogu_anadolu", "province_name": "Elazığ", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 308, "region_key": "dogu_anadolu", "province_name": "Elazığ", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 309, "region_key": "dogu_anadolu", "province_name": "Elazığ", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 310, "region_key": "dogu_anadolu", "province_name": "Elazığ", "topic_key": "duygusal_yalnizlik", "entry_count": 7}, {"id": 311, "region_key": "dogu_anadolu", "province_name": "Ağrı", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 312, "region_key": "dogu_anadolu", "province_name": "Ağrı", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 313, "region_key": "dogu_anadolu", "province_name": "Ağrı", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 314, "region_key": "dogu_anadolu", "province_name": "Ağrı", "topic_key": "ekonomik_barinma", "entry_count": 8}, {"id": 315, "region_key": "dogu_anadolu", "province_name": "Ağrı", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 316, "region_key": "dogu_anadolu", "province_name": "Kars", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 317, "region_key": "dogu_anadolu", "province_name": "Kars", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 318, "region_key": "dogu_anadolu", "province_name": "Kars", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 319, "region_key": "dogu_anadolu", "province_name": "Kars", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 320, "region_key": "dogu_anadolu", "province_name": "Kars", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 321, "region_key": "dogu_anadolu", "province_name": "Erzincan", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 322, "region_key": "dogu_anadolu", "province_name": "Erzincan", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 323, "region_key": "dogu_anadolu", "province_name": "Erzincan", "topic_key": "siddet_guvenlik", "entry_count": 3}, {"id": 324, "region_key": "dogu_anadolu", "province_name": "Erzincan", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 325, "region_key": "dogu_anadolu", "province_name": "Erzincan", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 326, "region_key": "dogu_anadolu", "province_name": "Muş", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 327, "region_key": "dogu_anadolu", "province_name": "Muş", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 328, "region_key": "dogu_anadolu", "province_name": "Muş", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 329, "region_key": "dogu_anadolu", "province_name": "Muş", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 330, "region_key": "dogu_anadolu", "province_name": "Muş", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 331, "region_key": "dogu_anadolu", "province_name": "Bitlis", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 332, "region_key": "dogu_anadolu", "province_name": "Bitlis", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 333, "region_key": "dogu_anadolu", "province_name": "Bitlis", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 334, "region_key": "dogu_anadolu", "province_name": "Bitlis", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 335, "region_key": "dogu_anadolu", "province_name": "Bitlis", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 336, "region_key": "dogu_anadolu", "province_name": "Hakkâri", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 337, "region_key": "dogu_anadolu", "province_name": "Hakkâri", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 338, "region_key": "dogu_anadolu", "province_name": "Hakkâri", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 339, "region_key": "dogu_anadolu", "province_name": "Hakkâri", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 340, "region_key": "dogu_anadolu", "province_name": "Hakkâri", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 341, "region_key": "dogu_anadolu", "province_name": "Iğdır", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 342, "region_key": "dogu_anadolu", "province_name": "Iğdır", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 343, "region_key": "dogu_anadolu", "province_name": "Iğdır", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 344, "region_key": "dogu_anadolu", "province_name": "Iğdır", "topic_key": "ekonomik_barinma", "entry_count": 5}, {"id": 345, "region_key": "dogu_anadolu", "province_name": "Iğdır", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 346, "region_key": "dogu_anadolu", "province_name": "Bingöl", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 347, "region_key": "dogu_anadolu", "province_name": "Bingöl", "topic_key": "hukuki_destek", "entry_count": 3}, {"id": 348, "region_key": "dogu_anadolu", "province_name": "Bingöl", "topic_key": "siddet_guvenlik", "entry_count": 4}, {"id": 349, "region_key": "dogu_anadolu", "province_name": "Bingöl", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 350, "region_key": "dogu_anadolu", "province_name": "Bingöl", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 351, "region_key": "dogu_anadolu", "province_name": "Tunceli", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 352, "region_key": "dogu_anadolu", "province_name": "Tunceli", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 353, "region_key": "dogu_anadolu", "province_name": "Tunceli", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 354, "region_key": "dogu_anadolu", "province_name": "Tunceli", "topic_key": "ekonomik_barinma", "entry_count": 3}, {"id": 355, "region_key": "dogu_anadolu", "province_name": "Tunceli", "topic_key": "duygusal_yalnizlik", "entry_count": 6}, {"id": 356, "region_key": "dogu_anadolu", "province_name": "Ardahan", "topic_key": "psikolojik_destek", "entry_count": 3}, {"id": 357, "region_key": "dogu_anadolu", "province_name": "Ardahan", "topic_key": "hukuki_destek", "entry_count": 2}, {"id": 358, "region_key": "dogu_anadolu", "province_name": "Ardahan", "topic_key": "siddet_guvenlik", "entry_count": 2}, {"id": 359, "region_key": "dogu_anadolu", "province_name": "Ardahan", "topic_key": "ekonomik_barinma", "entry_count": 4}, {"id": 360, "region_key": "dogu_anadolu", "province_name": "Ardahan", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 361, "region_key": "guneydogu_anadolu", "province_name": "Gaziantep", "topic_key": "psikolojik_destek", "entry_count": 10}, {"id": 362, "region_key": "guneydogu_anadolu", "province_name": "Gaziantep", "topic_key": "hukuki_destek", "entry_count": 10}, {"id": 363, "region_key": "guneydogu_anadolu", "province_name": "Gaziantep", "topic_key": "siddet_guvenlik", "entry_count": 16}, {"id": 364, "region_key": "guneydogu_anadolu", "province_name": "Gaziantep", "topic_key": "ekonomik_barinma", "entry_count": 12}, {"id": 365, "region_key": "guneydogu_anadolu", "province_name": "Gaziantep", "topic_key": "duygusal_yalnizlik", "entry_count": 7}, {"id": 366, "region_key": "guneydogu_anadolu", "province_name": "Şanlıurfa", "topic_key": "psikolojik_destek", "entry_count": 8}, {"id": 367, "region_key": "guneydogu_anadolu", "province_name": "Şanlıurfa", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 368, "region_key": "guneydogu_anadolu", "province_name": "Şanlıurfa", "topic_key": "siddet_guvenlik", "entry_count": 11}, {"id": 369, "region_key": "guneydogu_anadolu", "province_name": "Şanlıurfa", "topic_key": "ekonomik_barinma", "entry_count": 13}, {"id": 370, "region_key": "guneydogu_anadolu", "province_name": "Şanlıurfa", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 371, "region_key": "guneydogu_anadolu", "province_name": "Diyarbakır", "topic_key": "psikolojik_destek", "entry_count": 11}, {"id": 372, "region_key": "guneydogu_anadolu", "province_name": "Diyarbakır", "topic_key": "hukuki_destek", "entry_count": 14}, {"id": 373, "region_key": "guneydogu_anadolu", "province_name": "Diyarbakır", "topic_key": "siddet_guvenlik", "entry_count": 9}, {"id": 374, "region_key": "guneydogu_anadolu", "province_name": "Diyarbakır", "topic_key": "ekonomik_barinma", "entry_count": 10}, {"id": 375, "region_key": "guneydogu_anadolu", "province_name": "Diyarbakır", "topic_key": "duygusal_yalnizlik", "entry_count": 7}, {"id": 376, "region_key": "guneydogu_anadolu", "province_name": "Mardin", "topic_key": "psikolojik_destek", "entry_count": 6}, {"id": 377, "region_key": "guneydogu_anadolu", "province_name": "Mardin", "topic_key": "hukuki_destek", "entry_count": 8}, {"id": 378, "region_key": "guneydogu_anadolu", "province_name": "Mardin", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 379, "region_key": "guneydogu_anadolu", "province_name": "Mardin", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 380, "region_key": "guneydogu_anadolu", "province_name": "Mardin", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 381, "region_key": "guneydogu_anadolu", "province_name": "Batman", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 382, "region_key": "guneydogu_anadolu", "province_name": "Batman", "topic_key": "hukuki_destek", "entry_count": 6}, {"id": 383, "region_key": "guneydogu_anadolu", "province_name": "Batman", "topic_key": "siddet_guvenlik", "entry_count": 8}, {"id": 384, "region_key": "guneydogu_anadolu", "province_name": "Batman", "topic_key": "ekonomik_barinma", "entry_count": 6}, {"id": 385, "region_key": "guneydogu_anadolu", "province_name": "Batman", "topic_key": "duygusal_yalnizlik", "entry_count": 4}, {"id": 386, "region_key": "guneydogu_anadolu", "province_name": "Adıyaman", "topic_key": "psikolojik_destek", "entry_count": 10}, {"id": 387, "region_key": "guneydogu_anadolu", "province_name": "Adıyaman", "topic_key": "hukuki_destek", "entry_count": 6}, {"id": 388, "region_key": "guneydogu_anadolu", "province_name": "Adıyaman", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 389, "region_key": "guneydogu_anadolu", "province_name": "Adıyaman", "topic_key": "ekonomik_barinma", "entry_count": 9}, {"id": 390, "region_key": "guneydogu_anadolu", "province_name": "Adıyaman", "topic_key": "duygusal_yalnizlik", "entry_count": 5}, {"id": 391, "region_key": "guneydogu_anadolu", "province_name": "Siirt", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 392, "region_key": "guneydogu_anadolu", "province_name": "Siirt", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 393, "region_key": "guneydogu_anadolu", "province_name": "Siirt", "topic_key": "siddet_guvenlik", "entry_count": 6}, {"id": 394, "region_key": "guneydogu_anadolu", "province_name": "Siirt", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 395, "region_key": "guneydogu_anadolu", "province_name": "Siirt", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 396, "region_key": "guneydogu_anadolu", "province_name": "Şırnak", "topic_key": "psikolojik_destek", "entry_count": 4}, {"id": 397, "region_key": "guneydogu_anadolu", "province_name": "Şırnak", "topic_key": "hukuki_destek", "entry_count": 5}, {"id": 398, "region_key": "guneydogu_anadolu", "province_name": "Şırnak", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 399, "region_key": "guneydogu_anadolu", "province_name": "Şırnak", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 400, "region_key": "guneydogu_anadolu", "province_name": "Şırnak", "topic_key": "duygusal_yalnizlik", "entry_count": 3}, {"id": 401, "region_key": "guneydogu_anadolu", "province_name": "Kilis", "topic_key": "psikolojik_destek", "entry_count": 5}, {"id": 402, "region_key": "guneydogu_anadolu", "province_name": "Kilis", "topic_key": "hukuki_destek", "entry_count": 4}, {"id": 403, "region_key": "guneydogu_anadolu", "province_name": "Kilis", "topic_key": "siddet_guvenlik", "entry_count": 5}, {"id": 404, "region_key": "guneydogu_anadolu", "province_name": "Kilis", "topic_key": "ekonomik_barinma", "entry_count": 7}, {"id": 405, "region_key": "guneydogu_anadolu", "province_name": "Kilis", "topic_key": "duygusal_yalnizlik", "entry_count": 3}];

  const VALID_MOODS = new Set(META.MOOD_TAGS.map((m) => m.key));
  const VALID_NEEDS = new Set(META.NEED_TAGS.map((n) => n.key));
  const VALID_POST_TYPES = new Set(["post", "forum", "poll", "qa"]);
  const VALID_REGIONS = new Set(META.REGIONS.map((r) => r.key));
  const VALID_REACTIONS = new Set(META.REACTION_TYPES.map((r) => r.key));
  const SAFE_DATA_IMG_RE = /^data:image\/(?:jpeg|jpg|png|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/;

  function sanitizeSingleImage(raw) {
    if (typeof raw !== "string") return "";
    const v = raw.trim();
    if (!v) return "";
    if (v.length > 950000) throw new Error("Görsel boyutu çok büyük (maksimum ~700 KB).");
    if (!SAFE_DATA_IMG_RE.test(v)) throw new Error("Gizlilik koruması nedeniyle yalnızca cihazda temizlenmiş güvenli görseller (data:image) kabul edilir.");
    return v.replace(/\s+/g, "");
  }

  function sanitizeImagesList(rawList, maxCount = 3) {
    if (!rawList) return [];
    if (!Array.isArray(rawList)) throw new Error("Görsel listesi geçersiz.");
    if (rawList.length > maxCount) throw new Error("En fazla " + maxCount + " görsel eklenebilir.");
    return rawList.map(sanitizeSingleImage).filter(Boolean);
  }

  const TR_FOLD_MAP = {
    "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "I": "i", "ö": "o", "ş": "s", "ü": "u",
    "Ç": "c", "Ğ": "g", "Ö": "o", "Ş": "s", "Ü": "u",
    "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s",
  };

  const PROFANITY_PATTERNS = [
    /\bamk\b/, /\baq\b/, /\bmq\b/, /\bsik(?:tir|im|eyim|er|ik|is|me)\b/,
    /\byarrak\b/, /\byarak\b/, /\borospu\b/, /\bkaltak\b/, /\bsurtuk\b/,
    /\bkahpe\b/, /\bpezevenk\b/, /\bpic(?:lik)?\b/, /\bgavat\b/,
    /\bgot(?:veren|un|u|e)\b/, /\baptal\b/, /\bgerizekali\b/, /\bmal\s+misin\b/,
    /\bsalak\b/, /\bembesil\b/, /\bdefol\b/, /\bgebersin\b/, /\bgeber\b/,
  ];

  const VICTIM_BLAMING_PATTERNS = [
    /sen\s+hak\s*ettin/, /hak\s*etmissin/, /kendi\s+dusen\s+aglamaz/,
    /kocandir\s+dover/, /kocan(?:dir)?\s+ne\s+yapsa/, /kadin\s+dedigin\s+sus/,
    /yuvani\s+yikma/, /abartiyorsun/, /suc\s+sende/, /kiskirtmissin/,
    /yalanci(?:sin)?/, /erkekler\s+boyledir\s+katlan/, /disari\s+cikmasaydin/,
  ];

  const URGENT_DANGER_PATTERNS = [
    /su\s*an\s+(?:vuruyor|dovuyor|bagiriyor|tehdit\s+ediyor)/,
    /kapiyi\s+(?:kiriyor|zorluyor)/, /beni\s+oldur(?:ecek|ur)/, /oldurecek/,
    /(?:bicak|silah|tufek)\s*(?:cekti|almis|var|la)/, /kaniyor/, /kilitledi/,
    /kacamiyorum/, /intihar/, /kendime\s+zarar/, /yasamak\s+istemiyorum/,
    /canima\s+kiy/, /olmek\s+istiyorum/,
  ];

  const ELEVATED_RISK_PATTERNS = [
    /siddet\s+(?:goruyorum|uyguluyor|var)/, /tehdit\s+ediyor/, /dovuyor/,
    /vurdu/, /korkuyorum/, /guvende\s+degilim/, /takip\s+ediyor/,
    /israrli\s+takip/, /uzaklastirma/, /darp/, /siginma/, /konukevi/,
    /evden\s+(?:cikmak|kacmak)/,
  ];

  const TOPIC_KEYWORDS = {
    siddet_guvenlik: ["siddet", "darp", "vurdu", "dov", "tehdit", "kilit", "bicak", "korkuyorum", "guvensiz", "takip", "taciz", "kades", "kapida", "zorluyor", "cikis plani"],
    hukuki_destek: ["6284", "mahkeme", "uzaklastirma", "avukat", "baro", "adli yardim", "dava", "bosanma", "velayet", "nafaka", "sikayet", "savcilik", "karakol", "rapor", "delil", "yasal", "kanun", "haklar"],
    ekonomik_barinma: ["para", "ekonomik", "maddi", "is", "calisma", "maas", "kira", "siginma", "konukevi", "barinma", "kalacak yer", "sonim", "yardim vakfi", "cocuklarla"],
    psikolojik_destek: ["anksiyete", "kaygi", "panik", "nefes", "depresyon", "uyuyamiyorum", "aglamak", "tukenmislik", "travma", "stres", "titriyorum", "kalbim", "psikolojik", "korku"],
    duygusal_yalnizlik: ["yalniz", "dinle", "icimi dokmek", "kimsem yok", "anlasilmak", "sohbet", "dertles", "destek", "sarilmak", "yorgunum"],
  };

  function nowIso() {
    return new Date().toISOString().replace(/\.\d{3}Z$/, "+00:00");
  }

  function normalizeTurkish(text) {
    const folded = String(text || "").replace(/[çğıİIöşüÇĞÖŞÜ013457@$]/g, (ch) => TR_FOLD_MAP[ch] || ch).toLowerCase();
    const deob = folded.replace(/(?<=\w)[.*_\-/\\]+(?=\w)/g, "");
    return deob.replace(/\s+/g, " ").trim();
  }

  function detectCrisis(text) {
    const norm = normalizeTurkish(text);
    for (const pat of URGENT_DANGER_PATTERNS) if (pat.test(norm)) return "urgent_danger";
    for (const pat of ELEVATED_RISK_PATTERNS) if (pat.test(norm)) return "elevated_risk";
    return "normal";
  }

  function classifyTopic(text, fallback = "psikolojik_destek") {
    const norm = normalizeTurkish(text);
    let bestTopic = fallback;
    let bestScore = 0;
    for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
      let score = 0;
      for (const w of words) if (norm.includes(w)) score += 1;
      if (score > bestScore) { bestScore = score; bestTopic = topic; }
    }
    return bestTopic;
  }

  function moderateText(text, context = "comment") {
    const norm = normalizeTurkish(text);
    const crisis_level = detectCrisis(text);
    const detected_topic = classifyTopic(text);
    if (!norm) return { allowed: false, reason: "Boş içerik gönderilemez.", category: "empty", crisis_level, detected_topic };
    for (const pat of PROFANITY_PATTERNS) {
      if (pat.test(norm)) {
        return {
          allowed: false,
          reason: "Platformumuzda küfür, hakaret ve aşağılayıcı ifadeler kesinlikle engellenir. Lütfen saygılı ve güvenli bir dil kullan.",
          category: "profanity_or_abuse",
          crisis_level,
          detected_topic,
        };
      }
    }
    if (["comment", "dm", "request", "alias"].includes(context)) {
      for (const pat of VICTIM_BLAMING_PATTERNS) {
        if (pat.test(norm)) {
          return {
            allowed: false,
            reason: "Kurbanı suçlayan, küçümseyen veya baskıyı normalleştiren ifadeler bu güvenli alanda paylaşılamaz.",
            category: "victim_blaming",
            crisis_level,
            detected_topic,
          };
        }
      }
    }
    return { allowed: true, reason: "ok", category: "clean", crisis_level, detected_topic };
  }

  function slugifyRoom(name) {
    return String(name || "")
      .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => TR_FOLD_MAP[ch] || ch)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
  }

  function demoHash(passcode) {
    let h = 2166136261;
    const s = "guvenlialan-demo:" + String(passcode);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function urgentBannerText() {
    return (
      "ACİL GÜVENLİK ÖNCELİĞİ: Şu an anlık fiziksel tehlike, şiddet veya kendine zarar verme riski altında olabilirsin. Ben bir yapay zekâ rehberiyim ve profesyonel müdahale yerine geçemem; güvenliğin her şeyden önemli:\n" +
      "• Acil tehlike için hemen **112**'yi ara (konuşamıyorsan çağrıyı açık bırakabilir veya KADES kullanabilirsin).\n" +
      "• **KADES** uygulamasıyla tek tuşla konumuna en yakın polis/jandarma ekibini çağırabilirsin.\n" +
      "• **Alo 183** (7/24 ücretsiz Sosyal Destek Hattı) üzerinden hemen ŞÖNİM ve sığınma yönlendirmesi alabilirsin.\n" +
      "• Gerekirse sağ üstteki **Hızlı Gizlen (ESC)** butonuna basarak ekranı gizleyebilirsin."
    );
  }

  function generateAssistantReply(userMessage) {
    const crisis_level = detectCrisis(userMessage);
    const detected_topic = classifyTopic(userMessage);
    const norm = normalizeTurkish(userMessage);
    const parts = [];

    if (crisis_level === "urgent_danger") {
      parts.push(urgentBannerText());
      parts.push("Eğer şu an kapıyı kilitleyip güvenli bir odaya geçebiliyorsan önce fiziksel alanını güvenliğe al, telefonunu ve mümkünse kimliğini yanında tut. Hazır olduğunda buradayım; ama lütfen önce 112 veya KADES'e dokun.");
      return { reply: parts.join("\n\n"), triage_level: crisis_level, detected_topic, engine: "pfa_guidance_engine", emergency_contacts: META.EMERGENCY_CONTACTS };
    }
    if (crisis_level === "elevated_risk") {
      parts.push("Anlattıkların çok ağır ve korkutucu olabilir; ama yaşadığın hiçbir baskı ya da şiddet senin suçun değil ve yalnız değilsin.");
    }
    if (detected_topic === "hukuki_destek" || ["6284", "uzaklastirma", "avukat", "sikayet", "rapor", "hak"].some((w) => norm.includes(w))) {
      const s = META.LEGAL_PATHWAYS[0].steps;
      parts.push(`**Hukuki Yol Haritası (6284 Sayılı Kanun & Ücretsiz Destek):**\n1. ${s[0]}\n2. ${s[1]}\n3. ${s[2]}\n• Ücretsiz avukat için bulunduğun ilin **Baro Adli Yardım Bürosu**na, barınma ve psikososyal destek için **Alo 183 / ŞÖNİM**'e başvurabilirsin.`);
    } else if (detected_topic === "ekonomik_barinma" || ["para", "siginma", "konukevi", "ev", "kalacak", "maddi"].some((w) => norm.includes(w))) {
      const s = META.LEGAL_PATHWAYS[2].steps;
      parts.push(`**Barınma ve Ekonomik Güvence Adımları:**\n• ${s[0]}\n• ${s[1]}\n• ${s[2]}\n• İstersen ayrıca odalardaki kadınların paylaştığı deneyimlere göz atabilir, benzer süreçten geçmiş biriyle karşılıklı rızayla arkadaş olup konuşabilirsin.`);
    } else if (detected_topic === "siddet_guvenlik") {
      const s = META.LEGAL_PATHWAYS[1].steps;
      parts.push(`**Güvenli Çıkış ve Hazırlık Önerileri:**\n• ${s[0]}\n• ${s[1]}\n• Acil bir durumda evden çıkman gerekirse kimlik, temel ilaçlar, biraz nakit ve varsa çocukların belgelerini küçük bir çantada ayrı tutmak elini güçlendirir.\n• Her zaman **Alo 183**, **KADES** ve **112**'ye ücretsiz ulaşabilirsin.`);
    } else if (detected_topic === "psikolojik_destek" || ["kaygi", "panik", "nefes", "uyuyamiyorum", "stres", "titriyorum", "bunald"].some((w) => norm.includes(w))) {
      parts.push("Şu an bedeninin alarm modunda olması çok anlaşılır. Beraber sinir sistemini biraz yatıştırmak ister misin? (Bu bir psikolojik ilk yardım egzersizidir, tıbbi tedavi yerine geçmez.)\n\n**60 Saniyelik Topraklama (5-4-3-2-1 Tekniği):**\n• Burnundan **4 saniye** nefes al, **4 saniye** tut, ağzından yavaşça **6 saniye** ver.\n• Çevrende görebildiğin **5 nesneyi**, dokunabildiğin **4 yüzeyi**, duyabildiğin **3 sesi** sessizce isimlendir. Şu an buradasın ve bu an geçici.");
    } else {
      parts.push("Seni yargılamadan dinliyorum. Bazen her şeyi tek başına sırtlamak insanı çok tüketir; burada duygularını saklamak ya da güçlü görünmek zorunda değilsin.");
      parts.push("İstersen şu an seni en çok yoran şeyin **duygusal yükü** mü, **ev içi güvenlik** mi, yoksa **hukuki/maddi hakların** mı olduğunu söyle; adım adım birlikte düzenleyelim.");
    }
    parts.push("_Not: Ben bir psikolog veya avukat değilim; psikolojik ilk yardım ve resmi başvuru kanalları konusunda rehberlik sunan bir yapay zekâ asistanıyım._");
    return { reply: parts.join("\n\n"), triage_level: crisis_level, detected_topic, engine: "pfa_guidance_engine", emergency_contacts: crisis_level !== "normal" ? META.EMERGENCY_CONTACTS : [] };
  }

  function createSeedState() {
    const t = "2026-12-11T05:15:47+00:00";
    const h = demoHash("1234");
    return {
      seq: { user: 4, post: 6, comment: 4, opt: 4, fr: 1, dm: 2, rep: 0, ai: 0, survey: 6, reg: SEED_REGIONAL_STATS.length },
      rooms: META.ROOMS.map((r) => ({ ...r, created_by: null, created_at: t })),
      users: [
        { id: 1, alias: "GeceMavisi", passcode_hash: h, mood_tag: "kararli", need_tag: "hukuki_destek", bio_note: "6284 konusunda kendi yaşadıklarımı paylaşabilirim.", consent_accepted: 1, is_adult_confirmed: 1, created_at: t },
        { id: 2, alias: "KahveKokusu", passcode_hash: h, mood_tag: "dinleyici", need_tag: "duygusal_yalnizlik", bio_note: "Gündelik sohbet ve yargısız dinleme için buradayım.", consent_accepted: 1, is_adult_confirmed: 1, created_at: t },
        { id: 3, alias: "EkimRuzgari", passcode_hash: h, mood_tag: "bunaltida", need_tag: "ekonomik_barinma", bio_note: "Yeni bir iş ve düzen kurma sürecindeyim.", consent_accepted: 1, is_adult_confirmed: 1, created_at: t },
        { id: 4, alias: "DefneDalim", passcode_hash: h, mood_tag: "guvensiz", need_tag: "siddet_guvenlik", bio_note: "Yalnız olmadığımı bilmeye ihtiyacım var.", consent_accepted: 1, is_adult_confirmed: 1, created_at: t },
      ],
      posts: [
        { id: 1, author_id: 2, room_slug: "genel", post_type: "forum", title: "Gece uyuyamayanlar ve kafası dolu olanlar burada buluşsun", content: "Bazen insanın tek istediği uzun uzun anlatmak değil, uyanık olan başka birilerinin de orada olduğunu bilip altta iki satır sohbet etmek. Çayımı demledim, pencere kenarından küçük bir gece kartı bıraktım. Bugün aklından ne geçiyor?", images: [DEMO_CARDS.night_window], images_sensitive: false, mood_tag: "sohbet", need_tag: "duygusal_yalnizlik", crisis_flag: 0, support_count: 16, created_at: "2026-12-29T18:10:00+03:00" },
        { id: 2, author_id: 1, room_slug: "hukuki-haklar", post_type: "qa", title: "6284 uzaklaştırma başvurusu düşündüğümden daha hızlı ilerledi — sorusu olan?", content: "Uzun süre 'elimde belge yok, beni dinlemezler' diye korkmuştum. Aile mahkemesine gittiğimde beyanımın esas alındığını ve gizlilik talebinde bulunabileceğimi öğrendim. En çok sorulan 3 güvenceyi görsel kart olarak ekledim; merak edenler aşağıya yazabilir.", images: [DEMO_CARDS.legal_6284], images_sensitive: false, mood_tag: "kararli", need_tag: "hukuki_destek", crisis_flag: 0, support_count: 24, created_at: "2026-12-29T19:45:00+03:00" },
        { id: 3, author_id: 2, room_slug: "psikolojik-dayanisma", post_type: "post", title: "Panik yükseldiğinde işime yarayan 60 saniyelik 4-4-6 nefes kartı", content: "Kalbim hızlandığında uzun yazıları okuyamıyorum; bu yüzden tek bakışta uygulayabildiğim koyu renkli sade bir görsel hazırladım. Galerinize kaydedip ihtiyaç anında açabilirsiniz, EXIF izi yoktur.", images: [DEMO_CARDS.breathing_card], images_sensitive: false, mood_tag: "dinleyici", need_tag: "psikolojik_destek", crisis_flag: 0, support_count: 19, created_at: "2026-12-29T19:20:00+03:00" },
        { id: 4, author_id: 3, room_slug: "genel", post_type: "poll", title: "Zihnin çok dolduğunda seni en hızlı ne biraz olsun sakinleştiriyor?", content: "Herkesin yöntemi farklı oluyor; fikir olsun diye küçük bir oylama açtım, başka fikri olan aşağıya yazsın.", images: [], images_sensitive: false, mood_tag: "sohbet", need_tag: "psikolojik_destek", crisis_flag: 0, support_count: 11, created_at: "2026-12-29T17:15:00+03:00" },
        { id: 5, author_id: 4, room_slug: "aile-ici-siddet", post_type: "post", title: "Evdeki sürekli bağırma ve tehdit yüzünden uyuyamıyorum", content: "Fiziksel bir şey olmasa da kapı çarpma, hakaret ve 'nereye gidebilirsin ki' baskısı yüzünden kalbim sürekli hızlı atıyor. Çıkış planı yaparken nereden başlamalıyım, küçük çanta hazırlayan oldu mu?", images: [], images_sensitive: false, mood_tag: "guvensiz", need_tag: "siddet_guvenlik", crisis_flag: 0, support_count: 15, created_at: "2026-12-29T18:50:00+03:00" },
        { id: 6, author_id: 3, room_slug: "ekonomik-bagimsizlik", post_type: "qa", title: "Sıfırdan maddi düzen kuran kadınlar ilk adımı nasıl attı?", content: "Çalışmama izin verilmediği için birikimim yok ama baro adli yardım ve ŞÖNİM destekleriyle başlayan kadınların hikayelerini okumak umut veriyor. Uzaktan iş veya kurs deneyimi olanlar yazabilir mi?", images: [], images_sensitive: false, mood_tag: "bunaltida", need_tag: "ekonomik_barinma", crisis_flag: 0, support_count: 9, created_at: "2026-12-29T15:30:00+03:00" },
      ],
      poll_options: [
        { id: 1, post_id: 4, label: "Kulaklık takıp yürüyüş yapmak", vote_count: 11 },
        { id: 2, post_id: 4, label: "Burada anonim yazıp içimi dökmek", vote_count: 14 },
        { id: 3, post_id: 4, label: "Sıcak duş ve sessiz karanlık oda", vote_count: 8 },
        { id: 4, post_id: 4, label: "Nefes egzersizi / müzik dinlemek", vote_count: 6 },
      ],
      poll_votes: [],
      post_supports: [],
      post_reactions: [
        { post_id: 2, user_id: 2, reaction_key: "useful" },
        { post_id: 2, user_id: 3, reaction_key: "useful" },
        { post_id: 2, user_id: 4, reaction_key: "strength" },
        { post_id: 3, user_id: 1, reaction_key: "useful" },
        { post_id: 5, user_id: 1, reaction_key: "strength" },
        { post_id: 5, user_id: 3, reaction_key: "same" },
      ],
      comments: [
        { id: 1, post_id: 1, author_id: 3, parent_id: null, content: "Ben de hâlâ uyanığım, çay demledim sessizce oturuyorum.", image_url: "", helpful_count: 2, created_at: t },
        { id: 2, post_id: 1, author_id: 2, parent_id: 1, content: "Hoş geldin, benim de kafam susmuyor bugün ama yalnız olmamak iyi geldi.", image_url: "", helpful_count: 1, created_at: t },
        { id: 3, post_id: 1, author_id: 4, parent_id: null, content: "Buradaki sakinlik o kadar iyi ki, kimse bağırmıyor.", image_url: "", helpful_count: 0, created_at: t },
        { id: 4, post_id: 2, author_id: 2, parent_id: null, content: "Aile mahkemesi kalemine dilekçe verirken adres gizliliği talep etmek özellikle çok önemliymiş, paylaşımın için teşekkürler.", image_url: "", helpful_count: 5, created_at: t },
      ],
      comment_helpful: [],
      friend_requests: [
        { id: 1, sender_id: 1, receiver_id: 2, intro_note: "Yazdıkların çok iyi geldi, istersen konuşabiliriz.", status: "accepted", created_at: t },
      ],
      friendships: [{ user_a: 1, user_b: 2, created_at: t }],
      direct_messages: [
        { id: 1, sender_id: 1, receiver_id: 2, content: "Merhaba, kabul ettiğin için teşekkürler. Bugün nasıl gidiyor?", created_at: t },
        { id: 2, sender_id: 2, receiver_id: 1, content: "Selam! Burada takma adla bile gerçek bir nefes alanı olması çok iyi hissettiriyor.", created_at: t },
      ],
      blocks: [],
      reports: [],
      ai_messages: [],
      regional_stats: SEED_REGIONAL_STATS.map((r) => ({ ...r })),
      effectiveness_surveys: [
        { id: 1, anonymous_code: "KAT-101", phase: "pre", safety_score: 2, help_seeking_score: 2, legal_awareness_score: 2, emotional_relief_score: 2, feedback_note: "Korkuyordum, nereye yazacağımı bilmiyordum.", created_at: t },
        { id: 2, anonymous_code: "KAT-101", phase: "post", safety_score: 5, help_seeking_score: 4, legal_awareness_score: 5, emotional_relief_score: 4, feedback_note: "6284 bilgisini ve yargısız ortamı görünce rahatladım.", created_at: t },
        { id: 3, anonymous_code: "KAT-102", phase: "pre", safety_score: 3, help_seeking_score: 2, legal_awareness_score: 1, emotional_relief_score: 2, feedback_note: "", created_at: t },
        { id: 4, anonymous_code: "KAT-102", phase: "post", safety_score: 4, help_seeking_score: 5, legal_awareness_score: 4, emotional_relief_score: 4, feedback_note: "Karşılıklı arkadaşlık olmadan DM gelmemesi güvende hissettirdi.", created_at: t },
        { id: 5, anonymous_code: "KAT-103", phase: "pre", safety_score: 2, help_seeking_score: 3, legal_awareness_score: 2, emotional_relief_score: 2, feedback_note: "", created_at: t },
        { id: 6, anonymous_code: "KAT-103", phase: "post", safety_score: 4, help_seeking_score: 4, legal_awareness_score: 4, emotional_relief_score: 5, feedback_note: "Hızlı gizlen butonu evde içimi rahatlattı.", created_at: t },
      ],
    };
  }

  let memoryDb = null;
  let memorySessionUid = null;

  function loadDb() {
    if (typeof localStorage !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed.post_reactions)) parsed.post_reactions = [];
          return parsed;
        }
      } catch {}
      const seeded = createSeedState();
      saveDb(seeded);
      return seeded;
    }
    if (!memoryDb) memoryDb = createSeedState();
    return memoryDb;
  }

  function saveDb(db) {
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      } catch (e) {
        throw new Error("Tarayıcı depolama kotası doldu; lütfen daha küçük görsel seçin veya demoyu sıfırlayın.");
      }
    } else {
      memoryDb = db;
    }
  }

  function getSessionUid() {
    if (typeof localStorage !== "undefined") {
      const v = localStorage.getItem(SESSION_KEY);
      return v ? Number(v) : null;
    }
    return memorySessionUid;
  }

  function setSessionUid(uid) {
    if (typeof localStorage !== "undefined") {
      if (uid == null) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, String(uid));
    } else {
      memorySessionUid = uid == null ? null : Number(uid);
    }
  }

  function publicUser(u) {
    if (!u) return null;
    return { id: u.id, alias: u.alias, mood_tag: u.mood_tag, need_tag: u.need_tag, bio_note: u.bio_note, created_at: u.created_at };
  }

  function currentUser(db) {
    const uid = getSessionUid();
    if (!uid) return null;
    return db.users.find((u) => u.id === uid) || null;
  }

  function requireUser(db) {
    const u = currentUser(db);
    if (!u) throw new Error("Devam etmek için anonim giriş yapmalısın.");
    return u;
  }

  function isBlocked(db, a, b) {
    return db.blocks.some((bl) => (bl.blocker_id === a && bl.blocked_id === b) || (bl.blocker_id === b && bl.blocked_id === a));
  }

  function areFriends(db, a, b) {
    const low = a < b ? a : b;
    const high = a < b ? b : a;
    return db.friendships.some((f) => f.user_a === low && f.user_b === high);
  }

  function incrementRegionalStat(db, regionKey, topicKey, provinceName = "") {
    if (!VALID_REGIONS.has(regionKey)) return false;
    const topic = VALID_NEEDS.has(topicKey) ? topicKey : "psikolojik_destek";
    const allowedProvs = META.PROVINCES_BY_REGION[regionKey] || [];
    const prov = allowedProvs.includes(provinceName) ? provinceName : "";
    const existing = db.regional_stats.find((r) => r.region_key === regionKey && r.province_name === prov && r.topic_key === topic);
    if (existing) existing.entry_count += 1;
    else {
      db.seq.reg += 1;
      db.regional_stats.push({ id: db.seq.reg, region_key: regionKey, province_name: prov, topic_key: topic, entry_count: 1 });
    }
    return true;
  }

  function enrichPost(db, p, me) {
    const author = db.users.find((u) => u.id === p.author_id);
    const room = db.rooms.find((r) => r.slug === p.room_slug);
    const opts = db.poll_options.filter((o) => o.post_id === p.id).map((o) => ({ ...o }));
    const userVote = me ? db.poll_votes.find((v) => v.post_id === p.id && v.user_id === me.id) : null;
    const iSupported = me ? db.post_supports.some((s) => s.post_id === p.id && s.user_id === me.id) : false;
    const pReacts = (db.post_reactions || []).filter((r) => r.post_id === p.id);
    const reactions = {};
    for (const rk of VALID_REACTIONS) reactions[rk] = pReacts.filter((r) => r.reaction_key === rk).length;
    const my_reactions = me ? pReacts.filter((r) => r.user_id === me.id).map((r) => r.reaction_key) : [];
    let score = 0;
    if (me) {
      if (p.need_tag === me.need_tag) score += 3;
      if (p.mood_tag === me.mood_tag) score += 2;
      if (me.mood_tag === "dinleyici" && ["guvensiz", "bunaltida", "yalniz"].includes(p.mood_tag)) score += 3;
      if (["guvensiz", "bunaltida", "yalniz"].includes(me.mood_tag) && p.mood_tag === "dinleyici") score += 2;
    }
    return {
      ...p,
      images: Array.isArray(p.images) ? p.images : [],
      images_sensitive: Boolean(p.images_sensitive),
      author_alias: author ? author.alias : "Anonim",
      author_mood: author ? author.mood_tag : "sohbet",
      room_name: room ? room.name : p.room_slug,
      room_title: room ? room.title : p.room_slug,
      comment_count: db.comments.filter((c) => c.post_id === p.id).length,
      i_supported: iSupported,
      reactions,
      my_reactions,
      poll_options: opts,
      poll_total_votes: opts.reduce((s, o) => s + o.vote_count, 0),
      user_vote_option_id: userVote ? userVote.option_id : null,
      match_score: score,
    };
  }

  function fetchComments(db, postId, me) {
    const rows = db.comments
      .filter((c) => c.post_id === postId && (!me || !isBlocked(db, me.id, c.author_id)))
      .sort((a, b) => a.id - b.id);
    return rows.map((c, idx) => {
      const author = db.users.find((u) => u.id === c.author_id);
      const parent = c.parent_id ? db.comments.find((pc) => pc.id === c.parent_id) : null;
      const pAuthor = parent ? db.users.find((u) => u.id === parent.author_id) : null;
      return {
        ...c,
        image_url: c.image_url || "",
        author_alias: author ? author.alias : "Anonim",
        author_mood: author ? author.mood_tag : "sohbet",
        parent_alias: pAuthor ? pAuthor.alias : null,
        parent_excerpt: parent ? parent.content.slice(0, 80) : null,
        entry_no: idx + 1,
        i_helpful: me ? db.comment_helpful.some((h) => h.comment_id === c.id && h.user_id === me.id) : false,
      };
    });
  }

  function buildRegionalAnalytics(db) {
    const regionLabels = Object.fromEntries(META.REGIONS.map((r) => [r.key, r.name]));
    const topicLabels = Object.fromEntries(META.NEED_TAGS.map((n) => [n.key, n.label]));
    const regTotals = {};
    const topicColors = Object.fromEntries(META.PROBLEM_CATALOG.map((c) => [c.key, c.color]));
    const topicByReg = {};
    const provTotals = {};
    const provTopics = {};
    const topicTotals = {};
    let grandTotal = 0;

    for (const r of db.regional_stats) {
      grandTotal += r.entry_count;
      regTotals[r.region_key] = (regTotals[r.region_key] || 0) + r.entry_count;
      topicByReg[r.region_key] = topicByReg[r.region_key] || {};
      topicByReg[r.region_key][r.topic_key] = (topicByReg[r.region_key][r.topic_key] || 0) + r.entry_count;
      topicTotals[r.topic_key] = (topicTotals[r.topic_key] || 0) + r.entry_count;
      if (r.province_name) {
        const pk = `${r.region_key}||${r.province_name}`;
        provTotals[pk] = (provTotals[pk] || 0) + r.entry_count;
        provTopics[r.province_name] = provTopics[r.province_name] || {};
        provTopics[r.province_name][r.topic_key] = (provTopics[r.province_name][r.topic_key] || 0) + r.entry_count;
      }
    }

    const regions = Object.entries(regTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([rk, total], idx) => {
        const topics = Object.entries(topicByReg[rk] || {})
          .sort((a, b) => b[1] - a[1])
          .map(([tk, t]) => ({ topic_key: tk, topic_label: topicLabels[tk] || tk, color: topicColors[tk] || "#3ec6ad", total: t }));
        return {
          rank: idx + 1,
          region_key: rk,
          region_name: regionLabels[rk] || rk,
          total,
          share_pct: grandTotal ? Math.round((total / grandTotal) * 1000) / 10 : 0,
          top_topic: topics[0] || null,
          topics,
        };
      });

    const by_province = {};
    const provinces = Object.entries(provTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([pk, total]) => {
        const [rk, prov] = pk.split("||");
        const tMap = provTopics[prov] || {};
        const sortedT = Object.entries(tMap).sort((a, b) => b[1] - a[1]);
        const domKey = sortedT.length ? sortedT[0][0] : "";
        const entry = {
          region_key: rk,
          region_name: regionLabels[rk] || rk,
          province_name: prov,
          total,
          share_pct: grandTotal ? Math.round((total / grandTotal) * 1000) / 10 : 0,
          dominant_topic: domKey,
          dominant_label: topicLabels[domKey] || domKey,
          dominant_color: topicColors[domKey] || "#3ec6ad",
          topics: tMap,
        };
        by_province[prov] = entry;
        return entry;
      });

    const topicList = Object.entries(topicTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([tk, total]) => ({
        topic_key: tk,
        topic_label: topicLabels[tk] || tk,
        color: topicColors[tk] || "#3ec6ad",
        total,
        share_pct: grandTotal ? Math.round((total / grandTotal) * 1000) / 10 : 0,
      }));

    return {
      grand_total: grandTotal,
      active_provinces: provinces.length,
      total_provinces: 81,
      is_demo_seed: true,
      regions,
      provinces,
      by_province,
      problem_catalog: META.PROBLEM_CATALOG,
      topic_totals: topicList,
    };
  }

  function buildResearchSummary(db) {
    const rows = [...db.effectiveness_surveys].sort((a, b) => b.id - a.id);
    const pre = rows.filter((r) => r.phase === "pre");
    const post = rows.filter((r) => r.phase === "post");
    const avg = (items, key) => (items.length ? Math.round((items.reduce((s, i) => s + i[key], 0) / items.length) * 100) / 100 : 0);
    const metrics = [
      ["safety_score", "Dijital Güvenlik Algısı"],
      ["help_seeking_score", "Yardım Arama Niyeti"],
      ["legal_awareness_score", "Hukuki Hak Farkındalığı"],
      ["emotional_relief_score", "Duygusal Rahatlama"],
    ];
    const comparisons = metrics.map(([k, label]) => {
      const pre_m = avg(pre, k);
      const post_m = avg(post, k);
      return { metric: k, label, pre_mean: pre_m, post_mean: post_m, delta: pre.length && post.length ? Math.round((post_m - pre_m) * 100) / 100 : 0 };
    });
    const preCodes = new Set(pre.map((r) => r.anonymous_code));
    const paired_count = new Set(post.map((r) => r.anonymous_code).filter((c) => preCodes.has(c))).size;
    return {
      pre_count: pre.length,
      post_count: post.length,
      paired_count,
      comparisons,
      recent_notes: rows.filter((r) => r.feedback_note).slice(0, 8).map((r) => ({ phase: r.phase, note: r.feedback_note })),
    };
  }

  function csvEscape(v) {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function downloadCsv(kind) {
    const db = loadDb();
    let filename = "veri.csv";
    let lines = [];
    if (kind === "analytics") {
      filename = "bolgesel_ihtiyac_analizi.csv";
      lines.push(["region_key", "province_name", "topic_key", "entry_count"].join(","));
      const sorted = [...db.regional_stats].sort((a, b) => b.entry_count - a.entry_count);
      for (const r of sorted) lines.push([r.region_key, r.province_name, r.topic_key, r.entry_count].map(csvEscape).join(","));
    } else {
      filename = "etkililik_olcum_verileri.csv";
      lines.push(["anonymous_code", "phase", "safety_score", "help_seeking_score", "legal_awareness_score", "emotional_relief_score", "feedback_note"].join(","));
      const sorted = [...db.effectiveness_surveys].sort((a, b) => a.id - b.id);
      for (const r of sorted) lines.push([r.anonymous_code, r.phase, r.safety_score, r.help_seeking_score, r.legal_awareness_score, r.emotional_relief_score, r.feedback_note].map(csvEscape).join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function staticApi(rawUrl, options = {}) {
    const db = loadDb();
    const method = String(options.method || "GET").toUpperCase();
    const u = new URL(rawUrl, "https://basihamam.github.io");
    const path = u.pathname;
    const data = options.body ? (typeof options.body === "string" ? JSON.parse(options.body) : options.body) : {};

    if (method === "GET" && path === "/api/health") return { status: "ok", mode: "static_demo" };

    if (method === "GET" && path === "/api/bootstrap") {
      return {
        user: publicUser(currentUser(db)),
        rooms: db.rooms.map(({ slug, name, title, short, description, default_topic }) => ({ slug, name, title, short, description, default_topic })),
        mood_tags: META.MOOD_TAGS,
        need_tags: META.NEED_TAGS,
        reaction_types: META.REACTION_TYPES,
        problem_catalog: META.PROBLEM_CATALOG,
        regions: META.REGIONS,
        provinces_by_region: META.PROVINCES_BY_REGION,
        emergency_contacts: META.EMERGENCY_CONTACTS,
        legal_pathways: META.LEGAL_PATHWAYS,
        consent_text: META.CONSENT_TEXT,
      };
    }

    if (method === "POST" && path === "/api/rooms") {
      const me = requireUser(db);
      const title = String(data.title || "").trim();
      const short = String(data.short || "").trim();
      const defaultTopic = String(data.default_topic || "duygusal_yalnizlik").trim();
      if (title.length < 3 || title.length > 36) throw new Error("Oda adı 3 ile 36 karakter arasında olmalıdır.");
      if (short.length < 5 || short.length > 140) throw new Error("Kısa açıklama 5 ile 140 karakter arasında olmalıdır.");
      const mod = moderateText(`${title} ${short}`, "alias");
      if (!mod.allowed) throw new Error(mod.reason);
      const slug = slugifyRoom(title);
      if (slug.length < 2) throw new Error("Geçerli bir oda adı gir.");
      if (db.rooms.some((r) => r.slug === slug)) throw new Error("Bu isimde bir oda zaten mevcut.");
      const cleanK = title.replace(/\s+/g, "").slice(0, 24);
      const room = { slug, name: `k/${cleanK}`, title, short, description: short, default_topic: VALID_NEEDS.has(defaultTopic) ? defaultTopic : "duygusal_yalnizlik", created_by: me.id, created_at: nowIso() };
      db.rooms.push(room);
      saveDb(db);
      return { room };
    }

    if (method === "POST" && path === "/api/auth/register") {
      const alias = String(data.alias || "").trim();
      const passcode = String(data.passcode || "").trim();
      if (!data.consent_accepted || !data.is_adult_confirmed) throw new Error("Kullanıcı sözleşmesini ve 18 yaş üzeri gönüllü katılım beyanını onaylamalısın.");
      if (alias.length < 3 || alias.length > 24) throw new Error("Takma ad 3 ile 24 karakter arasında olmalıdır.");
      if (alias.includes("@") || /\d{7,}/.test(alias)) throw new Error("Güvenliğin için takma adında e-posta veya telefon numarası kullanma.");
      if (passcode.length < 4 || passcode.length > 64) throw new Error("Kurtarma şifresi en az 4 karakter olmalıdır.");
      const ma = moderateText(alias, "alias");
      if (!ma.allowed) throw new Error(`Takma ad uygun değil: ${ma.reason}`);
      const bio = String(data.bio_note || "").trim();
      if (bio) {
        const mb = moderateText(bio, "comment");
        if (!mb.allowed) throw new Error(mb.reason);
      }
      if (db.users.some((x) => x.alias.toLowerCase() === alias.toLowerCase())) throw new Error("Bu takma ad zaten alınmış, farklı bir ad seçebilirsin.");
      const mood = VALID_MOODS.has(data.mood_tag) ? data.mood_tag : "yalniz";
      const need = VALID_NEEDS.has(data.need_tag) ? data.need_tag : "psikolojik_destek";
      db.seq.user += 1;
      const user = { id: db.seq.user, alias, passcode_hash: demoHash(passcode), mood_tag: mood, need_tag: need, bio_note: bio.slice(0, 160), consent_accepted: 1, is_adult_confirmed: 1, created_at: nowIso() };
      db.users.push(user);
      if (data.region_key) incrementRegionalStat(db, String(data.region_key), need, String(data.province_name || ""));
      setSessionUid(user.id);
      saveDb(db);
      return { user: publicUser(user) };
    }

    if (method === "POST" && path === "/api/auth/login") {
      const alias = String(data.alias || "").trim();
      const passcode = String(data.passcode || "").trim();
      const user = db.users.find((x) => x.alias.toLowerCase() === alias.toLowerCase() && x.passcode_hash === demoHash(passcode));
      if (!user) throw new Error("Takma ad veya kurtarma şifresi hatalı.");
      setSessionUid(user.id);
      return { user: publicUser(user) };
    }

    if (method === "POST" && path === "/api/auth/logout") {
      setSessionUid(null);
      return { ok: true };
    }

    if (method === "PATCH" && path === "/api/me/mood") {
      const me = requireUser(db);
      const bio = String(data.bio_note ?? me.bio_note).trim();
      if (bio) {
        const mod = moderateText(bio, "comment");
        if (!mod.allowed) throw new Error(mod.reason);
      }
      if (VALID_MOODS.has(data.mood_tag)) me.mood_tag = data.mood_tag;
      if (VALID_NEEDS.has(data.need_tag)) me.need_tag = data.need_tag;
      me.bio_note = bio.slice(0, 160);
      saveDb(db);
      return { user: publicUser(me) };
    }

    if (method === "GET" && path === "/api/posts") {
      const me = currentUser(db);
      const room = (u.searchParams.get("room") || "").trim();
      const need = (u.searchParams.get("need") || "").trim();
      const ptype = (u.searchParams.get("type") || "").trim();
      const sort = (u.searchParams.get("sort") || "recent").trim();
      const q = (u.searchParams.get("q") || "").trim().toLowerCase();
      const hasMedia = u.searchParams.get("has_media") === "1";
      let rows = db.posts.filter((p) => {
        if (hasMedia && (!Array.isArray(p.images) || !p.images.length)) return false;
        if (room && p.room_slug !== room) return false;
        if (need && p.need_tag !== need) return false;
        if (ptype && p.post_type !== ptype) return false;
        if (q && !`${p.title} ${p.content}`.toLowerCase().includes(q)) return false;
        if (me && isBlocked(db, me.id, p.author_id)) return false;
        return true;
      }).sort((a, b) => Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0) || b.id - a.id).slice(0, 100).map((p) => enrichPost(db, p, me));
      if (sort === "top") rows.sort((a, b) => (b.support_count + b.comment_count) - (a.support_count + a.comment_count) || b.id - a.id);
      else if (sort === "active") {
        const latestAt = (post) => {
          let maxT = Date.parse(post.created_at || 0) || 0;
          for (const c of db.comments) {
            if (c.post_id === post.id) maxT = Math.max(maxT, Date.parse(c.created_at || 0) || 0);
          }
          return maxT;
        };
        rows.sort((a, b) => latestAt(b) - latestAt(a) || (b.comment_count - a.comment_count) || b.id - a.id);
      } else if (sort === "match" && me) rows.sort((a, b) => b.match_score - a.match_score || b.id - a.id);
      return { posts: rows };
    }

    let m;
    if (method === "GET" && (m = path.match(/^\/api\/posts\/(\d+)$/))) {
      const pid = Number(m[1]);
      const me = currentUser(db);
      const p = db.posts.find((x) => x.id === pid);
      if (!p) throw new Error("Konu bulunamadı.");
      if (me && isBlocked(db, me.id, p.author_id)) throw new Error("Bu konuya erişilemiyor.");
      return { post: enrichPost(db, p, me), comments: fetchComments(db, pid, me) };
    }

    if (method === "POST" && path === "/api/posts") {
      const me = requireUser(db);
      const roomSlug = String(data.room_slug || "genel").trim() || "genel";
      const postType = VALID_POST_TYPES.has(data.post_type) ? data.post_type : "post";
      const title = String(data.title || "").trim();
      const content = String(data.content || "").trim();
      const roomObj = db.rooms.find((r) => r.slug === roomSlug);
      if (!roomObj) throw new Error("Geçersiz topluluk/oda seçimi.");
      if (title.length < 4 || title.length > 120) throw new Error("Başlık 4 ile 120 karakter arasında olmalıdır.");
      if (content.length < 5 || content.length > 4000) throw new Error("İçerik 5 ile 4000 karakter arasında olmalıdır.");
      let cleanOpts = [];
      if (postType === "poll") {
        cleanOpts = (Array.isArray(data.poll_options) ? data.poll_options : []).map((o) => String(o || "").trim().slice(0, 80)).filter(Boolean);
        if (cleanOpts.length < 2 || cleanOpts.length > 5) throw new Error("Anket için 2 ile 5 arası seçenek yazmalısın.");
        for (const opt of cleanOpts) {
          const mo = moderateText(opt, "comment");
          if (!mo.allowed) throw new Error(mo.reason);
        }
      }
      const mod = moderateText(`${title}\n${content}`, "post");
      if (!mod.allowed) throw new Error(mod.reason);
      const need = VALID_NEEDS.has(data.need_tag) ? data.need_tag : (mod.detected_topic || roomObj.default_topic);
      const mood = VALID_MOODS.has(data.mood_tag) ? data.mood_tag : me.mood_tag;
      const cleanImages = sanitizeImagesList(data.images || [], 3);
      const imagesSensitive = Boolean(data.images_sensitive);
      const crisisFlag = mod.crisis_level !== "normal" ? 1 : 0;
      db.seq.post += 1;
      const p = { id: db.seq.post, author_id: me.id, room_slug: roomSlug, post_type: postType, title, content, images: cleanImages, images_sensitive: imagesSensitive, mood_tag: mood, need_tag: need, crisis_flag: crisisFlag, support_count: 0, created_at: nowIso() };
      db.posts.push(p);
      for (const lbl of cleanOpts) {
        db.seq.opt += 1;
        db.poll_options.push({ id: db.seq.opt, post_id: p.id, label: lbl, vote_count: 0 });
      }
      const regional_recorded = data.region_key ? incrementRegionalStat(db, String(data.region_key), need, String(data.province_name || "")) : false;
      saveDb(db);
      return { post: enrichPost(db, p, me), triage_level: mod.crisis_level, regional_recorded, emergency_contacts: crisisFlag ? META.EMERGENCY_CONTACTS : [] };
    }

    if (method === "POST" && (m = path.match(/^\/api\/posts\/(\d+)\/vote$/))) {
      const me = requireUser(db);
      const pid = Number(m[1]);
      const optId = Number(data.option_id);
      const opt = db.poll_options.find((o) => o.id === optId && o.post_id === pid);
      if (!opt) throw new Error("Geçersiz anket seçeneği.");
      const prev = db.poll_votes.find((v) => v.post_id === pid && v.user_id === me.id);
      if (prev) {
        if (prev.option_id !== optId) {
          const oldOpt = db.poll_options.find((o) => o.id === prev.option_id);
          if (oldOpt) oldOpt.vote_count = Math.max(0, oldOpt.vote_count - 1);
          opt.vote_count += 1;
          prev.option_id = optId;
        }
      } else {
        db.poll_votes.push({ post_id: pid, user_id: me.id, option_id: optId });
        opt.vote_count += 1;
      }
      saveDb(db);
      const opts = db.poll_options.filter((o) => o.post_id === pid).map((o) => ({ ...o }));
      return { poll_options: opts, user_vote_option_id: optId, poll_total_votes: opts.reduce((s, o) => s + o.vote_count, 0) };
    }

    if (method === "GET" && (m = path.match(/^\/api\/posts\/(\d+)\/comments$/))) {
      return { comments: fetchComments(db, Number(m[1]), currentUser(db)) };
    }

    if (method === "POST" && (m = path.match(/^\/api\/posts\/(\d+)\/comments$/))) {
      const me = requireUser(db);
      const pid = Number(m[1]);
      const p = db.posts.find((x) => x.id === pid);
      if (!p) throw new Error("Paylaşım bulunamadı.");
      if (isBlocked(db, me.id, p.author_id)) throw new Error("Bu paylaşıma yanıt veremezsin.");
      const imageUrl = sanitizeSingleImage(data.image_url || "");
      let content = String(data.content || "").trim();
      if (!content && imageUrl) content = "Görsel paylaşıldı.";
      if (content.length < 2 || content.length > 2000) throw new Error("Yanıt 2 ile 2000 karakter arasında olmalıdır.");
      const mod = moderateText(content, "comment");
      if (!mod.allowed) throw new Error(mod.reason);
      let parentId = null;
      if (data.parent_id != null && db.comments.some((c) => c.id === Number(data.parent_id) && c.post_id === pid)) parentId = Number(data.parent_id);
      db.seq.comment += 1;
      const cid = db.seq.comment;
      db.comments.push({ id: cid, post_id: pid, author_id: me.id, parent_id: parentId, content, image_url: imageUrl, helpful_count: 0, created_at: nowIso() });
      saveDb(db);
      const comments = fetchComments(db, pid, me);
      return { comment: comments.find((c) => c.id === cid) || null, comments };
    }

    if (method === "POST" && (m = path.match(/^\/api\/comments\/(\d+)\/helpful$/))) {
      const me = requireUser(db);
      const cid = Number(m[1]);
      const c = db.comments.find((x) => x.id === cid);
      if (!c) throw new Error("Yanıt bulunamadı.");
      const idx = db.comment_helpful.findIndex((h) => h.comment_id === cid && h.user_id === me.id);
      let i_helpful = false;
      if (idx >= 0) { db.comment_helpful.splice(idx, 1); c.helpful_count = Math.max(0, c.helpful_count - 1); }
      else { db.comment_helpful.push({ comment_id: cid, user_id: me.id }); c.helpful_count += 1; i_helpful = true; }
      saveDb(db);
      return { helpful_count: c.helpful_count, i_helpful };
    }

    if (method === "POST" && (m = path.match(/^\/api\/posts\/(\d+)\/react$/))) {
      const me = requireUser(db);
      const pid = Number(m[1]);
      const rKey = String(data.reaction || "").trim();
      if (!VALID_REACTIONS.has(rKey)) throw new Error("Geçersiz dayanışma tepkisi.");
      const p = db.posts.find((x) => x.id === pid);
      if (!p) throw new Error("Paylaşım bulunamadı.");
      db.post_reactions = db.post_reactions || [];
      const idx = db.post_reactions.findIndex((r) => r.post_id === pid && r.user_id === me.id && r.reaction_key === rKey);
      if (idx >= 0) db.post_reactions.splice(idx, 1);
      else db.post_reactions.push({ post_id: pid, user_id: me.id, reaction_key: rKey });
      saveDb(db);
      const pReacts = db.post_reactions.filter((r) => r.post_id === pid);
      const reactions = {};
      for (const rk of VALID_REACTIONS) reactions[rk] = pReacts.filter((r) => r.reaction_key === rk).length;
      const my_reactions = pReacts.filter((r) => r.user_id === me.id).map((r) => r.reaction_key);
      return { reactions, my_reactions };
    }

    if (method === "POST" && (m = path.match(/^\/api\/posts\/(\d+)\/support$/))) {
      const me = requireUser(db);
      const pid = Number(m[1]);
      const p = db.posts.find((x) => x.id === pid);
      if (!p) throw new Error("Paylaşım bulunamadı.");
      const idx = db.post_supports.findIndex((s) => s.post_id === pid && s.user_id === me.id);
      let i_supported = false;
      if (idx >= 0) { db.post_supports.splice(idx, 1); p.support_count = Math.max(0, p.support_count - 1); }
      else { db.post_supports.push({ post_id: pid, user_id: me.id }); p.support_count += 1; i_supported = true; }
      saveDb(db);
      return { support_count: p.support_count, i_supported };
    }

    if (method === "GET" && path === "/api/friends/overview") {
      const me = requireUser(db);
      const friends = db.friendships
        .filter((f) => f.user_a === me.id || f.user_b === me.id)
        .map((f) => db.users.find((x) => x.id === (f.user_a === me.id ? f.user_b : f.user_a)))
        .filter((u) => u && !isBlocked(db, me.id, u.id))
        .map((u) => ({ id: u.id, alias: u.alias, mood_tag: u.mood_tag, need_tag: u.need_tag, bio_note: u.bio_note }))
        .sort((a, b) => a.alias.localeCompare(b.alias));
      const incoming = db.friend_requests
        .filter((fr) => fr.receiver_id === me.id && fr.status === "pending" && !isBlocked(db, me.id, fr.sender_id))
        .map((fr) => {
          const s = db.users.find((x) => x.id === fr.sender_id);
          return { id: fr.id, sender_id: fr.sender_id, sender_alias: s ? s.alias : "Anonim", sender_mood: s ? s.mood_tag : "", sender_need: s ? s.need_tag : "", intro_note: fr.intro_note, created_at: fr.created_at };
        });
      const outgoing = db.friend_requests
        .filter((fr) => fr.sender_id === me.id && fr.status === "pending")
        .map((fr) => {
          const r = db.users.find((x) => x.id === fr.receiver_id);
          return { id: fr.id, receiver_id: fr.receiver_id, receiver_alias: r ? r.alias : "Anonim", intro_note: fr.intro_note, status: fr.status, created_at: fr.created_at };
        });
      const suggestions = db.users
        .filter((x) => x.id !== me.id && !areFriends(db, me.id, x.id) && !isBlocked(db, me.id, x.id) && !db.friend_requests.some((fr) => fr.status === "pending" && ((fr.sender_id === me.id && fr.receiver_id === x.id) || (fr.sender_id === x.id && fr.receiver_id === me.id))))
        .map((s) => {
          let resonance_score = 0;
          if (s.need_tag === me.need_tag) resonance_score += 3;
          if (s.mood_tag === me.mood_tag) resonance_score += 2;
          if (me.mood_tag === "dinleyici" && ["guvensiz", "bunaltida", "yalniz"].includes(s.mood_tag)) resonance_score += 3;
          if (s.mood_tag === "dinleyici" && ["guvensiz", "bunaltida", "yalniz"].includes(me.mood_tag)) resonance_score += 3;
          return { id: s.id, alias: s.alias, mood_tag: s.mood_tag, need_tag: s.need_tag, bio_note: s.bio_note, resonance_score };
        })
        .sort((a, b) => b.resonance_score - a.resonance_score)
        .slice(0, 8);
      return { friends, incoming, outgoing, suggestions };
    }

    if (method === "POST" && path === "/api/friends/request") {
      const me = requireUser(db);
      const intro = String(data.intro_note || "").trim();
      if (intro) {
        const mod = moderateText(intro, "request");
        if (!mod.allowed) throw new Error(mod.reason);
      }
      const target = data.target_id != null
        ? db.users.find((x) => x.id === Number(data.target_id))
        : db.users.find((x) => x.alias === String(data.target_alias || "").trim());
      if (!target) throw new Error("Bu takma ada sahip bir kullanıcı bulunamadı.");
      if (target.id === me.id) throw new Error("Kendine arkadaşlık isteği gönderemezsin.");
      if (isBlocked(db, me.id, target.id)) throw new Error("Bu kullanıcıyla iletişim kurulamıyor.");
      if (areFriends(db, me.id, target.id)) throw new Error("Zaten karşılıklı arkadaşsınız.");
      const reverse = db.friend_requests.find((fr) => fr.sender_id === target.id && fr.receiver_id === me.id && fr.status === "pending");
      if (reverse) {
        reverse.status = "accepted";
        const [low, high] = me.id < target.id ? [me.id, target.id] : [target.id, me.id];
        db.friendships.push({ user_a: low, user_b: high, created_at: nowIso() });
        saveDb(db);
        return { status: "accepted", message: `${target.alias} ile karşılıklı arkadaş oldunuz!` };
      }
      const existing = db.friend_requests.find((fr) => fr.sender_id === me.id && fr.receiver_id === target.id);
      if (existing) {
        if (existing.status === "pending") throw new Error("Zaten bekleyen bir istek var.");
        existing.status = "pending";
        existing.intro_note = intro.slice(0, 200);
      } else {
        db.seq.fr += 1;
        db.friend_requests.push({ id: db.seq.fr, sender_id: me.id, receiver_id: target.id, intro_note: intro.slice(0, 200), status: "pending", created_at: nowIso() });
      }
      saveDb(db);
      return { status: "pending", message: `${target.alias} için arkadaşlık isteği gönderildi.` };
    }

    if (method === "POST" && path === "/api/friends/respond") {
      const me = requireUser(db);
      const req = db.friend_requests.find((fr) => fr.id === Number(data.request_id) && fr.receiver_id === me.id && fr.status === "pending");
      if (!req) throw new Error("Bekleyen arkadaşlık isteği bulunamadı.");
      if (data.action === "accept") {
        if (isBlocked(db, me.id, req.sender_id)) throw new Error("Engelli kullanıcı kabul edilemez.");
        req.status = "accepted";
        const [low, high] = me.id < req.sender_id ? [me.id, req.sender_id] : [req.sender_id, me.id];
        if (!areFriends(db, low, high)) db.friendships.push({ user_a: low, user_b: high, created_at: nowIso() });
        saveDb(db);
        return { status: "accepted" };
      }
      if (data.action === "decline") {
        req.status = "declined";
        saveDb(db);
        return { status: "declined" };
      }
      throw new Error("Geçersiz istek yanıtı.");
    }

    if (method === "DELETE" && (m = path.match(/^\/api\/friends\/(\d+)$/))) {
      const me = requireUser(db);
      const fid = Number(m[1]);
      const [low, high] = me.id < fid ? [me.id, fid] : [fid, me.id];
      db.friendships = db.friendships.filter((f) => !(f.user_a === low && f.user_b === high));
      db.friend_requests = db.friend_requests.filter((fr) => !((fr.sender_id === me.id && fr.receiver_id === fid) || (fr.sender_id === fid && fr.receiver_id === me.id)));
      saveDb(db);
      return { ok: true };
    }

    if (method === "GET" && (m = path.match(/^\/api\/dm\/(\d+)$/))) {
      const me = requireUser(db);
      const fid = Number(m[1]);
      if (isBlocked(db, me.id, fid) || !areFriends(db, me.id, fid)) throw new Error("DM yalnızca karşılıklı onaylanmış arkadaşlar arasında açıktır.");
      const messages = db.direct_messages.filter((dm) => (dm.sender_id === me.id && dm.receiver_id === fid) || (dm.sender_id === fid && dm.receiver_id === me.id)).sort((a, b) => a.id - b.id);
      return { friend: publicUser(db.users.find((x) => x.id === fid)), messages };
    }

    if (method === "POST" && (m = path.match(/^\/api\/dm\/(\d+)$/))) {
      const me = requireUser(db);
      const fid = Number(m[1]);
      if (isBlocked(db, me.id, fid) || !areFriends(db, me.id, fid)) throw new Error("Karşılıklı arkadaşlık olmadan mesaj gönderilemez.");
      const content = String(data.content || "").trim();
      if (!content || content.length > 2000) throw new Error("Mesaj 1 ile 2000 karakter arasında olmalıdır.");
      const mod = moderateText(content, "dm");
      if (!mod.allowed) throw new Error(mod.reason);
      db.seq.dm += 1;
      const msg = { id: db.seq.dm, sender_id: me.id, receiver_id: fid, content, created_at: nowIso() };
      db.direct_messages.push(msg);
      saveDb(db);
      return { message: msg, triage_level: mod.crisis_level };
    }

    if (method === "POST" && path === "/api/safety/block") {
      const me = requireUser(db);
      const tid = Number(data.target_id);
      if (!tid || tid === me.id) throw new Error("Geçersiz engelleme hedefi.");
      if (!db.blocks.some((b) => b.blocker_id === me.id && b.blocked_id === tid)) db.blocks.push({ blocker_id: me.id, blocked_id: tid, created_at: nowIso() });
      const [low, high] = me.id < tid ? [me.id, tid] : [tid, me.id];
      db.friendships = db.friendships.filter((f) => !(f.user_a === low && f.user_b === high));
      db.friend_requests = db.friend_requests.filter((fr) => !((fr.sender_id === me.id && fr.receiver_id === tid) || (fr.sender_id === tid && fr.receiver_id === me.id)));
      saveDb(db);
      return { ok: true };
    }

    if (method === "POST" && path === "/api/safety/report") {
      const me = requireUser(db);
      const reason = String(data.reason || "").trim();
      if (!["post", "comment", "user"].includes(data.target_type) || data.target_id == null || reason.length < 3) throw new Error("Bildirim bilgileri eksik.");
      db.seq.rep += 1;
      db.reports.push({ id: db.seq.rep, reporter_id: me.id, target_type: data.target_type, target_id: Number(data.target_id), reason: reason.slice(0, 300), created_at: nowIso() });
      saveDb(db);
      return { ok: true, message: "Bildirimin incelenmek üzere güvenli şekilde kaydedildi." };
    }

    if (method === "GET" && path === "/api/ai/history") {
      const me = currentUser(db);
      if (!me) return { messages: [], guest: true };
      return { messages: db.ai_messages.filter((a) => a.user_id === me.id).sort((a, b) => a.id - b.id).slice(-60) };
    }

    if (method === "DELETE" && path === "/api/ai/history") {
      const me = currentUser(db);
      if (me) {
        db.ai_messages = db.ai_messages.filter((a) => a.user_id !== me.id);
        saveDb(db);
      }
      return { ok: true };
    }

    if (method === "POST" && path === "/api/ai/chat") {
      const me = currentUser(db);
      const msg = String(data.message || "").trim();
      if (msg.length < 2 || msg.length > 2500) throw new Error("Mesaj 2 ile 2500 karakter arasında olmalıdır.");
      const mod = moderateText(msg, "ai");
      if (!mod.allowed) throw new Error(mod.reason);
      const out = generateAssistantReply(msg);
      const t = nowIso();
      if (me) {
        db.seq.ai += 1;
        db.ai_messages.push({ id: db.seq.ai, user_id: me.id, role: "user", content: msg, triage_level: out.triage_level, detected_topic: out.detected_topic, created_at: t });
        db.seq.ai += 1;
        db.ai_messages.push({ id: db.seq.ai, user_id: me.id, role: "assistant", content: out.reply, triage_level: out.triage_level, detected_topic: out.detected_topic, created_at: t });
        if (data.region_key) incrementRegionalStat(db, String(data.region_key), out.detected_topic, String(data.province_name || ""));
        saveDb(db);
      } else if (data.region_key) {
        incrementRegionalStat(db, String(data.region_key), out.detected_topic, String(data.province_name || ""));
        saveDb(db);
      }
      return { ...out, guest: !me };
    }

    if (method === "POST" && path === "/api/analytics/contribute") {
      if (!incrementRegionalStat(db, String(data.region_key || "").trim(), String(data.topic_key || "psikolojik_destek").trim(), String(data.province_name || "").trim())) {
        throw new Error("Geçerli bir bölge/il seçmelisin (veya boş bırakabilirsin).");
      }
      saveDb(db);
      return { ok: true };
    }

    if (method === "GET" && path === "/api/analytics/regional") return buildRegionalAnalytics(db);

    if (method === "POST" && path === "/api/research/survey") {
      const code = String(data.anonymous_code || "").trim().toUpperCase();
      const phase = String(data.phase || "").trim();
      if (code.length < 3 || code.length > 24 || !["pre", "post"].includes(phase)) throw new Error("Anonim çalışma kodu (min 3 karakter) ve aşama (ön/son test) zorunludur.");
      const scores = [data.safety_score, data.help_seeking_score, data.legal_awareness_score, data.emotional_relief_score].map(Number);
      if (scores.some((s) => !Number.isInteger(s) || s < 1 || s > 5)) throw new Error("Puanlar 1 ile 5 arasında olmalıdır.");
      const note = String(data.feedback_note || "").trim();
      if (note) {
        const mod = moderateText(note, "post");
        if (!mod.allowed) throw new Error(mod.reason);
      }
      db.seq.survey += 1;
      db.effectiveness_surveys.push({ id: db.seq.survey, anonymous_code: code, phase, safety_score: scores[0], help_seeking_score: scores[1], legal_awareness_score: scores[2], emotional_relief_score: scores[3], feedback_note: note.slice(0, 400), created_at: nowIso() });
      saveDb(db);
      return { ok: true };
    }

    if (method === "GET" && path === "/api/research/summary") return buildResearchSummary(db);

    throw new Error(`Desteklenmeyen işlem: ${method} ${path}`);
  }

  window.guvenliAlanStaticApi = staticApi;
  window.guvenliAlanDownloadCsv = downloadCsv;
  window.guvenliAlanResetDemo = function () {
    const fresh = createSeedState();
    saveDb(fresh);
    setSessionUid(null);
    return fresh;
  };
})();
