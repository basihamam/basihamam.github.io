/* Güvenli Alan — Felsefe & Sakin Okuma Kütüphanesi
   Kamu malı klasik eserlerden Türkçe okuma notları, seçkiler ve bölüm özetleri.
   Okuma ilerlemesi, yazı boyutu ve kişisel notlar yalnızca cihazında (localStorage) tutulur. */
(function () {
  "use strict";

  const BOOKS = [
    {
      id: "marcus-meditations",
      title: "Kendime Düşünceler",
      author: "Marcus Aurelius",
      year: "MS ~175",
      school: "Stoacılık",
      schoolKey: "stoacilik",
      color: "#d97757",
      minutes: 8,
      summary: "Bir Roma imparatorunun yalnızca kendisi için yazdığı gece günlükleri: gürültülü dünyada sükûneti, sabrı ve iç dengeyi korumak.",
      sourceNote: "Kamu malı klasik eser (Meditations) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Kontrol Alanı ve Sabah Hazırlığı",
          body: [
            "Güne başlarken dışarıda karşılaşacağın sert sözleri, aceleciliği veya anlayışsızlığı tamamen engelleyemezsin. Marcus Aurelius bu yüzden her sabah kendine aynı soruyu hatırlatırdı: Karşımdakinin öfkesi bana ait değil; benim tepkim bana ait.",
            "Zihnin bir şeyi değiştiremediğinde sürekli onunla kavga etmesi, insanı olayın kendisinden daha çok yorar. Gücünü geri almanın ilk adımı, enerjini dış gürültüden çekip gerçekten şekillendirebileceğin tek yere — niyetine, sözüne ve duruşuna — yöneltmektir.",
            "Okuma pratiği: Bugün seni yoran bir konuyu ikiye ayır. İlki başkalarının davranışları, ikincisi senin bundan sonraki küçük adımın. Sadece ikinci sütuna bak."
          ],
          reflection: "Zihninin huzuru, dışarıdaki insanların kusursuz olmasına bağlı olmak zorunda değil."
        },
        {
          title: "2. İç Kale",
          body: [
            "İnsan bazen dağlara, deniz kenarına veya bambaşka bir şehre kaçmak ister. Oysa Marcus'un en ünlü hatırlatmalarından biri şudur: İnsanın gidebileceği en sessiz ve en ulaşılabilir sığınak kendi içindedir.",
            "Kendi düşüncelerini yargılamadan gözlemleyebildiğin an, en kalabalık odada bile birkaç dakikalık sessiz bir pencere açabilirsin. Kısa bir nefes, dürüst bir cümle ve kendine gösterilen küçük bir nezaket o kalenin kapısını aralar.",
            "Bir günün iyi geçmesi için büyük zaferlere gerek yoktur; kendine zarar vermeden, dürüstçe ve şefkatle tamamlanmış sıradan bir saat bile başlı başına değerlidir."
          ],
          reflection: "Sığınak uzaklarda değil; nefesini yavaşlatıp düşüncelerini ayıkladığın o kısacık duraklamadadır."
        },
        {
          title: "3. Şimdiki Anın Ağırlığı",
          body: [
            "Kaygı genellikle henüz yaşanmamış yüzlerce ihtimali aynı anda bugüne taşır. Marcus kendine şöyle yazar: İnsanın taşıması gereken şey bütün gelecek değil, yalnızca tam şu anın tek adımıdır.",
            "Geçmişten kalan pişmanlık değiştirilemez, geleceğin bütün senaryoları önceden çözülemez. Şu an elindeki bir bardak su, okuduğun bu satır, atacağın küçük bir karar — gerçeklik tam burada başlar.",
            "Eğer yük ağırlaşırsa ufku daralt. Bir yılı değil, bir günü; bir günü değil, bir sonraki on dakikayı düşün."
          ],
          reflection: "Aynı anda bütün hayatı çözmek zorunda değilsin; sadece sıradaki sakin adımı at."
        }
      ]
    },
    {
      id: "epictetus-enchiridion",
      title: "Enkheiridion (El Kitabı)",
      author: "Epiktetos",
      year: "MS ~125",
      school: "Stoacılık",
      schoolKey: "stoacilik",
      color: "#e09f3e",
      minutes: 7,
      summary: "Özgürlüğünü sonradan kazanan bir filozofun kısa ve keskin hayat notları: bizi sarsan olaylar değil, onlara yüklediğimiz yargılardır.",
      sourceNote: "Kamu malı klasik eser (Enchiridion) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Bize Bağlı Olanlar",
          body: [
            "Epiktetos'un kitabı tek bir ayrım üzerine kuruludur: Dünyadaki bazı şeyler bize bağlıdır, bazıları ise değildir. Düşüncelerimiz, tercihlerimiz, değerlerimiz ve verdiğimiz tepkiler bize bağlıdır; hava durumu, insanların dedikodusu ve geçmişin izleri bize bağlı değildir.",
            "Mutsuzluğun ve çaresizliğin büyük bölümü bu iki listeyi birbirine karıştırdığımızda doğar. Bize bağlı olmayan bir şeyi kontrol etmeye çalıştıkça kendimizi suçlar, tüketen bir döngüye gireriz.",
            "Bu ayrımı kabul etmek pasifleşmek değildir; tam tersine, enerjini gerçekten sonuç alabileceğin yere koyup güçlenmektir."
          ],
          reflection: "Sınırını bilmek vazgeçmek değil, gücünü doğru yere toplamaktır."
        },
        {
          title: "2. Olay ve Yorum",
          body: [
            "Epiktetos der ki insanları rahatsız eden olayların kendisi değil, o olaylar hakkında kurdukları yargılardır. Bir sessizlik 'beni sevmiyor' anlamına da gelebilir, 'karşımdaki yorgun' anlamına da.",
            "Acı gerçek olduğunda onu inkâr etmek gerekmez. Yine de ilk korku cümlesi ile kesin gerçek arasına küçük bir soru işareti koymak, zihnin nefes almasını sağlar: Bu düşündüğüm kesin bir bilgi mi, yoksa yorgunken kurduğum bir varsayım mı?",
            "Duygunu küçültmeden düşünceni yumuşatmayı öğrendiğinde, zor anlarda bile direksiyon sende kalır."
          ],
          reflection: "İlk aklına gelen korku cümlesi her zaman gerçeğin kendisi değildir."
        },
        {
          title: "3. Sessiz Güç",
          body: [
            "Gerçek gelişim bağırarak duyurulmaz. Epiktetos, insanın değerlerini uzun konuşmalarla değil, küçük gündelik davranışlarla kanıtladığını hatırlatır.",
            "Bir gün kendine söz verdiğin kadar uyudun mu, sınırını nazikçe korudun mu, öfke anında bir saniye durabildin mi? Felsefe kitaplarda duran süslü sözler değil, tam da bu anların sessiz pratiğidir.",
            "Düştüğünde kendini aşağılamadan yeniden başlamak da o pratiğin en cesur parçasıdır."
          ],
          reflection: "Karakter, kimse izlemiyorken kendine nasıl davrandığında ortaya çıkar."
        }
      ]
    },
    {
      id: "seneca-letters",
      title: "Ahlak Mektupları",
      author: "Seneca",
      year: "MS ~65",
      school: "Stoacılık",
      schoolKey: "stoacilik",
      color: "#cb6a5a",
      minutes: 8,
      summary: "Dostu Lucilius'a yazılmış samimi mektuplar: zamanın kıymeti, hayali korkulardan önce acı çekmemek ve gerçek dostluk.",
      sourceNote: "Kamu malı klasik eser (Epistulae Morales) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Gerçekte Yaşadığımız Acı",
          body: [
            "Seneca mektuplarından birinde şunu yazar: Biz gerçeklerden çok hayal gücümüzle acı çekeriz. Henüz olmamış bir felaketi zihinde yüz kez prova etmek, ruhu hiç yaşanmayacak bir yorgunluğa sürükler.",
            "Bir tehlike gerçekten varsa ona karşı somut bir hazırlık yapılır, destek alınır, plan kurulur. Ama sırf ihtimal olduğu için bugünden cezalandırılmak insanın elinden hem huzurunu hem de berrak düşünme gücünü alır.",
            "Korku yükseldiğinde kendine sor: Şu an gerçekten ne oluyor? Somut gerçekler, belirsiz senaryolardan her zaman daha yönetilebilirdir."
          ],
          reflection: "Endişeyi zamana yayma; sorun geldiyse çözülür, henüz gelmediyse bugün senindir."
        },
        {
          title: "2. Zamanı Geri Almak",
          body: [
            "İnsanlar paralarını ve eşyalarını dikkatle korur ama zamanlarını en kolay dağıttıkları şey hâline getirir. Seneca, bizi sürekli tüketen tartışmaların ve sahte mecburiyetlerin saatlerimizi sessizce çaldığını hatırlatır.",
            "Dinlenmek zaman kaybı değildir; seni iyileştiren bir kitap, güvendiğin bir dostla yapılan iki dakikalık sohbet ya da sessiz bir yürüyüş, ömrüne yeniden ait olduğun anlardır.",
            "Gün içinde sadece kendine ait on beş dakika ayırmak bile hayatın hızına karşı küçük bir bağımsızlık ilanıdır."
          ],
          reflection: "Hayatın kısalığından çok, onu bize ait olmayan gürültülere vermemiz bizi yorar."
        },
        {
          title: "3. Dostluğun Dili",
          body: [
            "Seneca gerçek dostluğu, yanında maske takmak zorunda kalmadığın nadir alan olarak tanımlar. Güçlü görünmek zorunda olmadığın, düşüncelerini henüz bitmemiş hâliyle söyleyebildiğin yerdir dostluk.",
            "Biri seninle derdini paylaştığında her zaman hazır çözüm üretmen gerekmez. Bazen en derin yardım sadece dürüstçe şunu demektir: Seni duyuyorum, yalnız değilsin."
          ],
          reflection: "Maskesiz konuşabildiğin tek bir yer bile ruhun yükünü yarıya indirir."
        }
      ]
    },
    {
      id: "laozi-tao",
      title: "Tao Te Ching",
      author: "Laozi",
      year: "MÖ ~4. yy",
      school: "Doğu Felsefesi",
      schoolKey: "dogu",
      color: "#3ec6ad",
      minutes: 7,
      summary: "Yavaşlamanın, sadeliğin ve zorlamak yerine akışla uyum içinde direnç göstermenin sakin klasiği.",
      sourceNote: "Kamu malı klasik eser (Tao Te Ching) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Su Gibi Olmak",
          body: [
            "Laozi en büyük gücü sertlikte değil, suda görür. Su yumuşaktır, yüksekten alçağa akar, herkesin kaçtığı alçak yerlerde toplanır ama sabrı sayesinde en sert taşı bile zamanla şekillendirir.",
            "Zor bir dönemde yumuşak kalabilmek, sınırlarını kaybedeceğin anlamına gelmez. Gerektiğinde etrafından dolaşmak, gerektiğinde birikmek ve zamanı geldiğinde yolunu açmak sertçe kırılmaktan çok daha dayanıklıdır.",
            "Bugün her şeyi zorlayarak çözmek zorunda değilsin. Bazen bir nefes gevşemek bile yeni bir yolun görünmesini sağlar."
          ],
          reflection: "Yumuşaklık kırılganlık değildir; en sert taşı oyan şey suyun sabrıdır."
        },
        {
          title: "2. Boşluğun Faydası",
          body: [
            "Bir fincanı kullanışlı kılan şey kili değil, içindeki boşluktur. Bir odayı yaşanılır kılan şey duvarları değil, arasındaki alandır. Laozi bu sade örnekle şunu anlatır: Zihin ve günlerimiz tamamen dolduğunda hiçbir şeye yer kalmaz.",
            "Sürekli yeni görevler, bildirimler ve düşüncelerle kendini doldurduğunda dinlenme ve iyileşme alanı da kaybolur. Biraz boşluk bırakmak tembellik değil, nefes almanın şartıdır.",
            "Bugün takviminde ya da zihninde küçük bir boşluk bırak; o boşlukta berraklık kendini gösterir."
          ],
          reflection: "Dolu bir bardak yeni hiçbir şey taşıyamaz; boşluk da yaşamın gerekli parçasıdır."
        },
        {
          title: "3. Bin Millik Yolculuk",
          body: [
            "Büyük değişimlerin büyüklüğüne bakmak insanı korkutup olduğu yere çiviler. Oysa Tao Te Ching çok sade bir ölçü verir: Bin millik bir yolculuk bile tek bir küçük adımla başlar.",
            "Büyük hayali küçültme; sadece bugün atacağın adımı küçült. Yatağından kalkmak, bir mesaj yazmak, bir bardak su içmek, beş sayfa okumak — her biri yürüyüşün gerçek parçasıdır."
          ],
          reflection: "Başlamak için bütün yolu görmen gerekmez; sıradaki tek adım yeter."
        }
      ]
    },
    {
      id: "plato-apology-cave",
      title: "Savunma & Mağara Alegorisi",
      author: "Platon",
      year: "MÖ ~399–375",
      school: "Antik Yunan",
      schoolKey: "antik",
      color: "#6ea8fe",
      minutes: 8,
      summary: "Sokrates'in 'bilmediğini bilme' cesareti ve mağara gölgelerinden gerçek ışığa çıkma hikâyesi.",
      sourceNote: "Kamu malı klasik eserler (Apologia & Politeia) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Bilmediğini Bilmek",
          body: [
            "Sokrates kendisini başkalarından üstün gören biri değildi; aksine tek farkının bilmediği bir şeyi biliyormuş gibi yapmamak olduğunu söylerdi.",
            "Günümüz dünyasında herkes her şey hakkında kesin hüküm vermeye zorlanıyor. Oysa 'şu an bilmiyorum', 'biraz düşünmeye ihtiyacım var' veya 'bu konuda yardım istiyorum' diyebilmek korkaklık değil, dürüst bir zihnin işaretidir.",
            "Sorgulanmayan alışkanlıklar zamanla kafese dönüşür. Nazik bir 'neden?' sorusu o kafesin kilidine uzanan ilk anahtardır."
          ],
          reflection: "Cevabını hemen bilmemek eksiklik değil; öğrenmeye açık olduğunun kanıtıdır."
        },
        {
          title: "2. Mağaranın Gölgeleri",
          body: [
            "Platon, doğduğundan beri bir mağaranın duvarındaki gölgeleri izleyen insanların öyküsünü anlatır. Yalnızca o gölgeleri gördükleri için gerçekliğin tamamını ondan ibaret sanırlar.",
            "İnsanın uzun süre baskı altında kaldığında kendi değerini başkalarının sözleriyle ölçmeye başlaması da buna benzer. Duvara yansıyan korku, küçümseme veya utanç gölgeleri büyüdükçe kişi güneşi unutabilir.",
            "Güneşe ilk çıkan kişinin gözleri önce kamaşır; alışmak zaman alır. Başlangıçtaki tedirginlik yanlış yolda olduğunu değil, gözlerinin ışığa alışmaya başladığını gösterir."
          ],
          reflection: "Birilerinin sana gösterdiği gölge, senin gerçek boyutun ve ışığın değildir."
        },
        {
          title: "3. İç Vicdan",
          body: [
            "Sokrates için dışarıdan alkış almak değil, akşam kendi vicdanıyla barışık uyumak belirleyiciydi. İnsan kendisinden kaçamaz; ama kendisine karşı dürüst olmayı seçtiğinde en sert fırtınada bile ayakta kalır."
          ],
          reflection: "En uzun birliktelik insanın kendi vicdanıyla olandır; orayı temiz tut."
        }
      ]
    },
    {
      id: "aristotle-ethics",
      title: "Nikomakhos'a Etik",
      author: "Aristoteles",
      year: "MÖ ~340",
      school: "Antik Yunan",
      schoolKey: "antik",
      color: "#8093f1",
      minutes: 7,
      summary: "Aşırılıklardan uzak 'altın orta', küçük alışkanlıklarla dönüşüm ve üç tür dostluk üzerine klasik rehber.",
      sourceNote: "Kamu malı klasik eser (Ethica Nicomachea) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Altın Orta",
          body: [
            "Aristoteles'e göre denge, iki aşırı uç arasındaki ölçülü yoldadır. Cesaret, korkusuz pervasızlık ile felç edici korku arasındadır. Öz-şefkat ise kendine acımasız olmak ile sorumluluktan kaçmak arasındadır.",
            "Hayat seni hep 'ya hep ya hiç' seçeneklerine sıkıştırmaya çalışır. Oysa çoğu zaman iyileştirici cevap ortadaki sessiz, sürdürülebilir adımda saklıdır."
          ],
          reflection: "Mükemmel olmak zorunda değil; dengeli ve sürdürülebilir olan daha sağlamdır."
        },
        {
          title: "2. Alışkanlıkla Büyümek",
          body: [
            "İyi bir yaşam tek seferlik büyük bir kararın değil, tekrarlanan küçük eylemlerin meyvesidir. Nasıl ki tek bir kırlangıç yazı getirmezse, tek bir kötü gün de senin bütün hikâyeni belirlemez.",
            "Bugün kendine kattığın küçücük bir iyilik — düzenli bir uyku, sakin bir yürüyüş, dürüst bir sohbet — tekrarlandıkça senin yeni toprağın olur."
          ],
          reflection: "Bugünkü küçük alışkanlıkların, yarınki huzurunun mimarlarıdır."
        },
        {
          title: "3. Üç Tür Dostluk",
          body: [
            "Aristoteles dostluğu üçe ayırır: çıkar dostluğu, keyif dostluğu ve erdem dostluğu. İlk ikisi koşullar değişince solabilir; üçüncüsü ise iki insanın birbirinin iyiliğini gerçekten istemesine dayanır ve zamanla derinleşir."
          ],
          reflection: "Seni sadece iyi gününde değil, sessiz gününde de koruyan dostluk değerlidir."
        }
      ]
    },
    {
      id: "spinoza-ethics",
      title: "Etika (Duygular ve Özgürlük)",
      author: "Baruch Spinoza",
      year: "1677",
      school: "Haklar & Etik",
      schoolKey: "etik",
      color: "#a78bfa",
      minutes: 6,
      summary: "Duyguları bastırmak yerine onları anlamak: sevinç, dayanışma ve korkuya karşı aklın özgürleştirici berraklığı.",
      sourceNote: "Kamu malı klasik eser (Ethica) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Ne Alay Et, Ne Ağla — Anlamaya Çalış",
          body: [
            "Spinoza insan duygularına düşman gözüyle bakmaz. Korku, öfke veya kederi 'ayıp' ya da 'zayıflık' diye damgalamak yerine onları anlaşılabilir nedenlere sahip doğal tepkiler olarak inceler.",
            "Bir duyguyu yargıladığında bastırmaya çalışırsın; anlamaya çalıştığında ise onunla arama mesafe koyup neye ihtiyacın olduğunu fark edersin."
          ],
          reflection: "Kendi duygularını anlamak, korkunun gücünü sessizce azaltır."
        },
        {
          title: "2. Özgürlük ve Neşe",
          body: [
            "Spinoza için neşe (laetitia), insanın yaşama ve eylemde bulunma gücünün artmasıdır. Seni küçülten, utandıran ve yalnızlaştıran ilişkiler o gücü emer; seni duyan, saygı gösteren ortamlar ise yaşam gücünü çoğaltır.",
            "İyi bir toplumda insanlar birbirini küçülterek değil, birlikte güçlenerek özgürleşir."
          ],
          reflection: "Yaşam gücünü artıran insanlara, alanlara ve alışkanlıklara yaklaş."
        }
      ]
    },
    {
      id: "wollstonecraft-rights",
      title: "Kadın Haklarının Gerekçelendirilmesi",
      author: "Mary Wollstonecraft",
      year: "1792",
      school: "Haklar & Etik",
      schoolKey: "etik",
      color: "#e879a8",
      minutes: 7,
      summary: "Eğitim, akıl ve öz-saygı üzerine temel bir özgürlük metni: başkalarının beklentisi değil, kendi aklının sahibi olmak.",
      sourceNote: "Kamu malı klasik eser (A Vindication of the Rights of Woman) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Akıl ve Eşitlik",
          body: [
            "Wollstonecraft 18. yüzyılın sonunda basit ama sarsıcı bir savunma yaptı: Kadınlar yalnızca duygularla yönlendirilen ya da başkasının onayına göre şekillendirilen varlıklar değildir; eşit akla, öğrenme hakkına ve bağımsız karar gücüne sahiptir.",
            "Bir insana kendi kararlarını kurma hakkı tanınmadığında ortaya çıkan yorgunluk onun eksikliğinden değil, üzerindeki eşitsiz koşullardan kaynaklanır."
          ],
          reflection: "Kendi aklına ve sesine güvenmek doğuştan gelen bir haktır."
        },
        {
          title: "2. Kendi Hayatının Öznesi Olmak",
          body: [
            "Gerçek saygı başkalarının sana acımasından ya da koruma vaadiyle özgürlüğünü kısıtlamasından doğmaz; eşit birey olarak kendi ayaklarının üzerinde durma imkânı bulduğunda kök salar.",
            "Bilgi edinmek, haklarını öğrenmek, destek ağlarını tanımak ve sınırlarını savunmak bu özgürlüğün en somut yapı taşlarıdır."
          ],
          reflection: "Özgürlük, başkalarının iznine değil kendi hak bilincine dayanır."
        }
      ]
    },
    {
      id: "schopenhauer-wisdom",
      title: "Yaşam Bilgeliği Üzerine Aforizmalar",
      author: "Arthur Schopenhauer",
      year: "1851",
      school: "Varoluş",
      schoolKey: "varolus",
      color: "#94a3b8",
      minutes: 6,
      summary: "Dış dünyanın onayına yaslanmadan iç zenginlik kurmak, gürültüden uzaklaşmak ve yalnızlıkla barışmak.",
      sourceNote: "Kamu malı klasik eser (Aphorismen zur Lebensweisheit) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. İnsanın Ne Olduğu, Ne Sahip Olduğu",
          body: [
            "Schopenhauer mutluluğu üç kaynağa ayırır: ne olduğumuz (karakter, zihin, sağlık), neye sahip olduğumuz ve başkalarının bizim hakkımızda ne düşündüğü. Çoğu insan bütün enerjisini kontrol edemediği üçüncü kaleme harcar.",
            "Oysa başkalarının değişen fikirleri üzerine kurulan huzur rüzgârda titrer; zihninin zenginliği ve sağlığın ise gittiğin her yere seninle gelir."
          ],
          reflection: "Kendi iç dünyana yaptığın yatırım, kimsenin elinden alamayacağı tek servettir."
        },
        {
          title: "2. Yalnızlıkla Barışmak",
          body: [
            "İnsan kendi eşliğine katlanabildiğinde, sırf yalnız kalmamak için kendisine zarar veren ortamlara mecbur hissetmez. Sessizlik önce yabancı gelir; zamanla kendi düşüncelerini duyabildiğin en dürüst dostuna dönüşür."
          ],
          reflection: "Kendiyle barışan insan, yanlış kapıları daha kolay kapatır."
        }
      ]
    },
    {
      id: "nietzsche-joyful",
      title: "Şen Bilim (Seçkiler & Yansımalar)",
      author: "Friedrich Nietzsche",
      year: "1882",
      school: "Varoluş",
      schoolKey: "varolus",
      color: "#e9b949",
      minutes: 6,
      summary: "Zorluklara rağmen yaşama anlam katmak, kendine özgü yönünü bulmak ve yeniden doğma cesareti.",
      sourceNote: "Kamu malı klasik eser (Die fröhliche Wissenschaft) üzerinden Türkçe okuma uyarlaması ve yansıma notları.",
      chapters: [
        {
          title: "1. Kendi Yönünü Kurmak",
          body: [
            "Nietzsche insanın hazır kalıpları körü körüne kopyalamak yerine kendi değerlerini sınayarak olgunlaştığını vurgular. Bu süreçte eskiden inandığın bazı şeyleri bırakmak korkutucu olsa da, büyümek tam olarak kabuk değiştirmektir.",
            "Bir başka insanın takvimine veya başarı ölçüsüne göre kendini yargılama; kendi hikâyenin hızı yalnızca sana aittir."
          ],
          reflection: "Kim olduğunu keşfetmek, başkalarının beklentilerini nazikçe kenara bırakmakla başlar."
        },
        {
          title: "2. Zorluğa Rağmen Evet Demek",
          body: [
            "Amor fati — yaşananlara körü körüne boyun eğmek değil, acının bile seni daha derin, daha bilinçli ve daha özgür bir insana dönüştürebilme ihtimalini görmektir. Karanlık bir dönem sonsuza dek sürmez; bir gün ondan çıkan kişinin sesi çok daha güçlü çıkar."
          ],
          reflection: "Fırtınadan çıkan insan, içeri giren insanla aynı değildir."
        }
      ]
    }
  ];

  const SCHOOLS = [
    { key: "all", label: "Tümü" },
    { key: "stoacilik", label: "Stoacılık" },
    { key: "dogu", label: "Doğu Felsefesi" },
    { key: "antik", label: "Antik Yunan" },
    { key: "etik", label: "Haklar & Etik" },
    { key: "varolus", label: "Varoluş" },
    { key: "saved", label: "Kaydettiklerim" }
  ];

  const PROGRESS_KEY = "guvenli_alan_library_progress_v1";
  const FONT_SIZE_KEY = "guvenli_alan_reader_font_v1";

  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveProgress(map) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    } catch {}
  }

  function getFontSize() {
    try {
      const n = Number(localStorage.getItem(FONT_SIZE_KEY));
      return n >= 15 && n <= 24 ? n : 17;
    } catch {
      return 17;
    }
  }

  function setFontSize(n) {
    const clamped = Math.max(15, Math.min(24, Number(n) || 17));
    try { localStorage.setItem(FONT_SIZE_KEY, String(clamped)); } catch {}
    return clamped;
  }

  window.GALibrary = {
    BOOKS,
    SCHOOLS,
    getBook: (id) => BOOKS.find((b) => b.id === id) || null,
    loadProgress,
    saveProgress,
    getFontSize,
    setFontSize,
  };
})();
