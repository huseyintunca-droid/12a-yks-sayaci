/* ==========================================================================
   YKS 2027 Gün Sayacı — Veri Dosyası
   Oturumlar, 31 Günlük Dua, 31 Günlük Motivasyon, En İyi 15 Üniversite, Erasmus+
   ========================================================================== */

const PREP_START_ISO = "2026-09-01T00:00:00+03:00";

const YKS_SESSIONS = {
  tyt: {
    id: "tyt",
    shortLabel: "TYT",
    badge: "TYT • TEMEL YETERLİLİK TESTİ",
    targetISO: "2027-06-19T10:15:00+03:00",
    displayDate: "19 Haziran 2027 Cumartesi • Saat 10:15 (TSİ)",
    shortDate: "19 Haziran 2027 • 10:15",
    endLabel: "19 Haziran 2027"
  },
  ayt: {
    id: "ayt",
    shortLabel: "AYT",
    badge: "AYT • ALAN YETERLİLİK TESTLERİ",
    targetISO: "2027-06-20T10:15:00+03:00",
    displayDate: "20 Haziran 2027 Pazar • Saat 10:15 (TSİ)",
    shortDate: "20 Haziran 2027 • 10:15",
    endLabel: "20 Haziran 2027"
  },
  ydt: {
    id: "ydt",
    shortLabel: "YDT",
    badge: "YDT • YABANCI DİL TESTİ",
    targetISO: "2027-06-20T15:45:00+03:00",
    displayDate: "20 Haziran 2027 Pazar • Saat 15:45 (TSİ)",
    shortDate: "20 Haziran 2027 • 15:45",
    endLabel: "20 Haziran 2027"
  }
};

/* 31 Günlük Dua Koleksiyonu */
const DUALAR = [
  {
    title: "Göğsü Genişleten Başlangıç Duası",
    text: "Rabbim! Göğsümü genişlet, işimi bana kolaylaştır ve dilimdeki bağı çöz ki sözüm ve düşüncem berrak olsun. Bugün masa başında geçirdiğim her dakikayı ilim, anlayış ve hayırla bereketlendir.",
    theme: "Zihin Açıklığı",
    source: "Tâhâ Suresi, 25–28'den ilhamla"
  },
  {
    title: "İlim ve Hikmet Artırma Duası",
    text: "Ey yüce Rabbim! İlmimi, kavrayışımı ve hafızamın gücünü artır. Beni faydasız bilgilerden ve dikkati dağıtan düşüncelerden koru; öğrendiklerimi kalıcı ve hayırlı eyle.",
    theme: "İlim & Hafıza",
    source: "Tâhâ Suresi, 114'ten ilhamla"
  },
  {
    title: "Kolaylık ve Hayırlı Sonuç Duası",
    text: "Rabbim, işimi kolaylaştır, zorlaştırma; bu emek dolu yolculuğu hayırla tamamlat. Önüme çıkan zor sorularda ve kararsız kaldığım anlarda bana doğru yolu ve berrak bir bakış açısı lütfet.",
    theme: "Kolaylık",
    source: "Geleneksel Sınav Duası"
  },
  {
    title: "Sabır ve İstikrar Duası",
    text: "Allah'ım! Yorulduğumda kalbime sabır, gevşediğimde irademe güç ver. Küçük adımlarla büyük hedeflere yürürken hevesimi canlı tut ve emeğimin karşılığını en güzel şekilde almamı nasip et.",
    theme: "Sabır & Azim",
    source: "Gönülden Niyaz"
  },
  {
    title: "Huzur ve Sükûnet Duası",
    text: "Rabbim! Sınav düşüncesi kalbime telaş verdiğinde içime güven ve huzur indir. Zihnimi kaygıların ağırlığından arındır; bana soğukkanlılıkla düşünebilen sakin bir kalp ihsan eyle.",
    theme: "İç Huzur",
    source: "İnşirah Bilinciyle"
  },
  {
    title: "Zamanı Bereketlendirme Duası",
    text: "Ey zamanın sahibi olan Rabbim! Günüme bereket, saatlerime düzen ve çalışmalarıma verim nasip et. Boşa geçen anları geride bırakıp vaktimi en güzel ve bilinçli şekilde değerlendirmeyi kolaylaştır.",
    theme: "Zaman Bereketi",
    source: "Sabah Çalışma Duası"
  },
  {
    title: "Unutulanı Hatırlama Duası",
    text: "Allah'ım! Çalışıp öğrendiğim her doğru bilgiyi hafızamda muhafaza eyle. İhtiyacım olduğunda bana unutturma, dikkatimi keskinleştir ve doğru sonuca hızla ulaşmamı sağla.",
    theme: "Güçlü Hafıza",
    source: "Öğrenci Duası"
  },
  {
    title: "Emek ve Gayret Duası",
    text: "Rabbim! Biliyorum ki insan için ancak çalıştığının karşılığı vardır. Bana ihlasla gayret etme gücü ver; çalışmamı sadece puan için değil, ülkeme ve insanlığa faydalı bir birey olmak için vesile kıl.",
    theme: "Emek & Niyet",
    source: "Necm Suresi, 39'dan ilhamla"
  },
  {
    title: "Doğru Karar ve Feraset Duası",
    text: "Allah'ım! Denemelerde ve gerçek sınavda çeldiriciler karşısında bana feraset ve dikkat ver. Bildiğim sorularda dikkatsizlikten, bilmediğim sorularda ise telaştan beni muhafaza eyle.",
    theme: "Dikkat & Feraset",
    source: "Sınav Öncesi Niyaz"
  },
  {
    title: "Hayırlı Hedef Duası",
    text: "Rabbim! Gönlümde taşıdığım üniversite ve meslek hedefi hakkımda hayırlıysa beni ona ulaştır; daha hayırlısı başka bir yerse kalbimi ona ısındır ve yolumu aydınlat.",
    theme: "Hayırlı Gelecek",
    source: "Tevekkül Duası"
  },
  {
    title: "Sağlık ve Zindelik Duası",
    text: "Ey şifa ve kuvvet veren Rabbim! Bedenime sağlık, gözlerime nur, zihnime dinçlik bağışla. Bu yoğun hazırlık döneminde uykumu dinlendirici, günlerimi enerjik ve verimli kıl.",
    theme: "Sağlık & Zindelik",
    source: "Şükür ve Dua"
  },
  {
    title: "Özgüven ve Tevekkül Duası",
    text: "Allah'ım! Elimden gelenin en iyisini yaptıktan sonra sana güveniyor ve sonucu sana bırakıyorum. İçimdeki yetersizlik hissini kaldır; bana kendi potansiyelime inanan dengeli bir özgüven ver.",
    theme: "Tevekkül",
    source: "İbrahim Suresi Bilinciyle"
  },
  {
    title: "Aile ve Destek Duası",
    text: "Rabbim! Bana güvenen, emeğimi destekleyen ailemi ve beni yetiştiren öğretmenlerimi koru. Onların dualarını ve sevgisini bana güç eyle; beni onların yüzünü ağartan hayırlı bir evlat kıl.",
    theme: "Vefa & Şükür",
    source: "Aile Duası"
  },
  {
    title: "Odaklanma ve Berraklık Duası",
    text: "Rabbim! Kitabımın başına oturduğumda düşüncelerimi topla, zihnimi dış dünyanın gürültüsünden uzaklaştır. Okuduğum her satırı derinlemesine anlamayı ve doğru yorumlamayı nasip et.",
    theme: "Odaklanma",
    source: "Ders Başı Duası"
  },
  {
    title: "Zorluklara Karşı Güç Duası",
    text: "Allah'ım! Her zorlukla birlikte bir kolaylık olduğunu bilerek sana sığınıyorum. Netlerim düştüğünde veya umudum azaldığında kalbime yeni bir diriliş ve mücadele gücü ver.",
    theme: "Direnç & Umut",
    source: "İnşirah Suresi, 5–6'dan ilhamla"
  },
  {
    title: "Okuduğunu Anlama Duası",
    text: "Ey her şeyi hakkıyla bilen Rabbim! Uzun paragraflarda, karmaşık problemlerde ve yoğun metinlerde zihnimi açık tut. Bana hızlı kavrama, sağlam muhakeme ve doğru analiz kabiliyeti ihsan et.",
    theme: "Muhakeme",
    source: "İlim Duası"
  },
  {
    title: "Hatalardan Ders Çıkarma Duası",
    text: "Rabbim! Yaptığım yanlışların beni yıldırmasına izin verme; her hatayı yeni bir öğrenme fırsatına dönüştürmeyi nasip et. Eksiklerimi tevazu ile görüp sabırla tamamlama iradesi ver.",
    theme: "Gelişim",
    source: "Öz Eleştiri Duası"
  },
  {
    title: "Faydalı İlim Duası",
    text: "Allah'ım! Senden faydalı ilim, temiz ve bereketli bir rızık ve kabul edilmiş güzel işler niyaz ediyorum. Öğreneceğim meslekle dürüstçe hizmet etmeyi bana nasip eyle.",
    theme: "Faydalı İlim",
    source: "Nebevi Dua"
  },
  {
    title: "Sabah Bereketi Duası",
    text: "Rabbim! Bu yeni günün sabahını benim için hayır, zindelik ve başarıyla aç. Bugünkü çalışma planımı eksiksiz uygulamamda bana disiplin, neşe ve kolaylık ihsan et.",
    theme: "Sabah Duası",
    source: "Yeni Gün Niyazı"
  },
  {
    title: "Dengeli Ruh Hâli Duası",
    text: "Ey kalpleri evirip çeviren Rabbim! Beni aşırı kaygının ağırlığından da aşırı rahatlığın gafletinden de koru. Ölçülü, bilinçli ve kararlı bir tempoyla hedefime yürümeyi nasip et.",
    theme: "Denge",
    source: "Nebevi Dua'dan ilhamla"
  },
  {
    title: "Sınav Salonu Sükûneti Duası",
    text: "Rabbim! Sınav günü geldiğinde girdiğim yeri bana huzurlu, süreyi bereketli, soruları anlaşılır kıl. Doğrulukla başlamayı, dikkatle sürdürmeyi ve gönül rahatlığıyla tamamlamayı nasip et.",
    theme: "Sınav Günü",
    source: "Kapanış ve Başarı Duası"
  },
  {
    title: "Azim ve Devamlılık Duası",
    text: "Allah'ım! Başlamak kadar sürdürmenin de kıymetli olduğunu biliyorum. Hevesimin azaldığı günlerde bana sorumluluk bilinci ver ve hedeflerimden kopmadan devam etme azmi ihsan et.",
    theme: "Devamlılık",
    source: "İrade Duası"
  },
  {
    title: "Şükür ve Kanaat Duası",
    text: "Rabbim! Bugüne kadar öğrendiklerim, sahip olduğum imkânlar ve sağlığım için sana şükrediyorum. Elimdekilerin kıymetini bilip geleceğe umut ve çalışkanlıkla bakmamı sağla.",
    theme: "Şükür",
    source: "Gönül Duası"
  },
  {
    title: "Zihin Yorgunluğuna Karşı Dua",
    text: "Allah'ım! Zihnim yorulduğunda bana kısa ama gerçek bir dinlenme, yeniden başladığımda taze bir enerji ver. Akşam yatağıma vicdanım rahat, emeğimden razı olarak girmeyi nasip et.",
    theme: "Yenilenme",
    source: "Akşam Çalışma Duası"
  },
  {
    title: "Doğru Yolda Bulunma Duası",
    text: "Rabbim! Beni doğruya ulaştıracak insanlarla, faydalı kaynaklarla ve hayırlı arkadaşlarla karşılaştır. Çalışma ortamımda huzur, etrafımda güzel enerji ve destek eksik etme.",
    theme: "Hayırlı Çevre",
    source: "Öğrenci Niyazı"
  },
  {
    title: "Hafıza ve Tekrar Bereketi Duası",
    text: "Ey her bilgiyi kuşatan Rabbim! Yaptığım tekrarları sağlam temellere dönüştür, notlarımı ve formüllerimi zihnimde düzenli bir şekilde muhafaza etmemi kolaylaştır.",
    theme: "Kalıcı Öğrenme",
    source: "Tekrar Günü Duası"
  },
  {
    title: "Özgüvenle Yürüme Duası",
    text: "Rabbim! Başkalarının hızına değil kendi gelişimime odaklanmamı sağla. Kıyasın yükünü kalbimden al; bana sabırla ilerlemenin huzurunu ve emeğe duyulan saygıyı öğret.",
    theme: "İç Denge",
    source: "Tevazu ve Azim Duası"
  },
  {
    title: "Güzel Niyet ve İhlas Duası",
    text: "Allah'ım! Hayallerimi sadece geçici övgüler için değil, kendimi geliştirmek ve insanlığa değer katmak niyetiyle kurmamı sağla. Bu güzel niyeti çalışmalarıma güç ve bereket kıl.",
    theme: "İhlas",
    source: "Niyet Duası"
  },
  {
    title: "Deneme Sınavı Öncesi Dua",
    text: "Rabbim! Her denemede eksiklerimi görmeyi ve sakinliğimi korumayı bana öğret. Sonuç ne olursa olsun soğukkanlılıkla analiz yapıp bir sonraki adıma daha güçlü çıkmamı nasip et.",
    theme: "Deneme Sükûneti",
    source: "Deneme Duası"
  },
  {
    title: "Umut ve İnşa Duası",
    text: "Ey karanlıkları aydınlığa çeviren Rabbim! Gelecek günlerimi bugünkü sabrımla güzelleştir. Umudumu diri tut, çalışmamı anlamlı kıl ve emeklerimin meyvesini hayırla görmemi nasip et.",
    theme: "Umut",
    source: "Sabah-Akşam Duası"
  },
  {
    title: "Tamamlayış ve Teşekkür Duası",
    text: "Rabbim! Bu uzun hazırlık maratonunda beni yalnız bırakmadığın için hamdolsun. Kalan günleri bilinçle, sağlıkla ve huzurla değerlendirmeyi; hayırlı kapıların ardına kadar açılmasını nasip et.",
    theme: "Hamd & Başarı",
    source: "Maraton Duası"
  }
];

/* 31 Günlük Çalışma ve Başarı Motivasyon Paragrafları */
const MOTIVASYONLAR = [
  {
    title: "Küçük Adımların Büyük Bileşik Etkisi",
    text: "Büyük sınav başarıları bir gecede atılan dev sıçramalarla değil, her gün aynı kararlılıkla tekrarlanan küçük ve disiplinli adımlarla inşa edilir. Bugün çözdüğün ekstra bir test, dikkatle analiz ettiğin birkaç yanlış ve düzenli bir tekrar, aylar sonra hayalini kurduğun sıralamayla arandaki farkı belirler. Kendine büyük mucizeler yerine bugün tamamlayabileceğin somut hedefler koy ve istikrarın gücüne güven.",
    focus: "Bugün en çok ertelediğin konudan sadece 25 dakikalık bir blok başlat."
  },
  {
    title: "Yanlışların En Değerli Öğretmenindir",
    text: "Deneme sınavlarında çıkan boşlar ve yanlışlar senin yetersizliğini değil, puanını en hızlı artırabileceğin hazineleri gösterir. Doğru yaptığın sorular sana mevcut seviyeni hatırlatır; ancak yanlışlarının üzerine gidip sebebini çözdüğünde gerçek gelişim başlar. Bir hata defteri tut ve her hafta o deftere geri dönerek aynı tuzağa ikinci kez düşmediğinden emin ol.",
    focus: "Son çözdüğün denemedeki 5 yanlışı tekrar çözüp nedenini tek cümleyle yaz."
  },
  {
    title: "Duygunu Değil, Sistemini Yönet",
    text: "Motivasyon rüzgâr gibidir; bazı günler yelkenini doldurur, bazı günler tamamen durur. Sınavı kazanan öğrenciler her gün aynı yüksek enerjiyle uyananlar değil, canları istemediğinde bile masaya oturup planlarını uygulayabilen sistemli adaylardır. Çalışma saatlerini ve ortamını önceden sabitle; böylece karar verme yükünü azaltıp enerjini doğrudan öğrenmeye ayırırsın.",
    focus: "Yarın için 3 maddelik kısa ve gerçekçi bir çalışma listesini bu akşamdan yaz."
  },
  {
    title: "Kendini Dünkü Hâlinle Kıyasla",
    text: "Başkalarının netlerine, çalışma saatlerine ya da çözdükleri kitap sayısına takılmak kendi odağını tüketmenin en hızlı yoludur. Her öğrencinin başlangıç noktası, güçlü dersleri ve öğrenme ritmi birbirinden tamamen farklıdır. Tek gerçek rakibin dünkü sensin; geçen aya göre daha sabırlı, daha dikkatli veya bir konuyu daha iyi kavrıyorsan doğru yoldasın demektir.",
    focus: "Son 1 ayda ilerleme kaydettiğin bir dersi belirleyip kendini takdir et."
  },
  {
    title: "Zaman Yönetimi Bir Strateji Sanatıdır",
    text: "YKS sadece bilgiyi değil, kısıtlı sürede sakin kalarak doğru karar verebilme becerisini de ölçer. Süre tutarak çalışmak beynini sınav ritmine alıştırır ve gerçek sınav günündeki zaman baskısını büyük ölçüde hafifletir. Her sorunun eşit puan getirdiğini unutma; bir soruya takılıp ilerideki kolay üç soruyu kaçırmak yerine turlama tekniğini alışkanlık hâline getir.",
    focus: "Bugünkü paragraf veya problem çözümünü mutlaka kronometre açarak yap."
  },
  {
    title: "Tekrar Olmayan Bilgi Misafirdir",
    text: "İlk kez anladığın bir konuyu hiç tekrar etmeden bırakmak, kumun üzerine yazı yazmaya benzer. Beynin bir bilgiyi uzun süreli hafızaya aktarması için onu farklı günlerde yeniden hatırlaması gerekir. Kısa ama düzenli tekrarlar — ertesi gün, bir hafta sonra ve ay sonunda — çalışma verimini ikiye katlar ve sınav yaklaştığında panik yaşamanı önler.",
    focus: "Geçen hafta bitirdiğin bir konudan 15 soruluk hızlı bir hatırlatma testi çöz."
  },
  {
    title: "Telefonun Değil, Hedefin Kontrolü Sende Olsun",
    text: "Çalışma masasının yanında duran bir ekran, sessizde olsa bile dikkatinin önemli bir bölümünü arka planda tüketir. Derin odaklanma kesintisiz geçen ilk 15–20 dakikadan sonra başlar ve her bildirim bu süreci sıfırlar. Telefonunu başka bir odaya koyarak yapacağın 50 dakikalık odaklanmış bir etüt, kesintili 3 saatlik çalışmadan çok daha kalıcı sonuç üretir.",
    focus: "Bugün en az iki etüt boyunca telefonunu görüş alanının tamamen dışına çıkar."
  },
  {
    title: "Uyku Hafızanın Kayıt Tuşudur",
    text: "Geç saatlere kadar uykusuz kalarak çalışmak kısa vadede çok iş yapmış hissi verse de öğrenilen bilgilerin kalıcı hâle gelmesini engeller. Beyin gün içinde çözdüğün soruları ve öğrendiğin kavramları düzenli uyku sırasında düzenleyip saklar. Sağlam bir uyku düzeni ve yeterli dinlenme, sınav hazırlığının lüksü değil en güçlü verim aracıdır.",
    focus: "Bu gece ekranı uyumadan 30 dakika önce bırakıp aynı saatte yatmaya özen göster."
  },
  {
    title: "Zor Konular Cesaret İstediği Kadar Sabır da İster",
    text: "Bir konuyu ilk dinlediğinde anlamaman zeki olmadığını değil, o konunun yeni bir düşünme yolu gerektirdiğini gösterir. Çoğu öğrenci tam kavramaya yaklaşmışken pes ettiği için o konudan hep kaçmaya başlar. Zorlandığın başlıkları küçük parçalara böl, en temel soru tipinden başla ve aşama aşama ilerleyerek kendine olan güvenini yeniden kur.",
    focus: "Zorlandığın bir konunun sadece en temel 2 kuralını örneklerle yeniden incele."
  },
  {
    title: "Okuduğunu Anlamak Her Dersin Anahtarıdır",
    text: "TYT'den AYT'ye kadar neredeyse tüm sorularda ilk adım metni doğru kavramaktır; soru bazen matematikte, bazen fende görünse de çözüm yolu dikkatli okumaktan geçer. Günlük düzenli paragraf çalışması ve soru kökündeki 'değildir, ulaşılabilir, kesinlikle' gibi vurguları yakalamak tüm derslerdeki netlerini doğrudan yükseltir. Hızlı değil, anlayarak ve eksiksiz okumaya odaklan.",
    focus: "Bugün çözdüğün soruların köklerindeki kritik ifadeleri altını çizerek işaretle."
  },
  {
    title: "Planın Kırıldığında Baştan Vazgeçme",
    text: "Bazı günler misafir gelir, yorgun hissedersin veya hesapta olmayan aksilikler haftalık programını bozabilir. Mükemmeliyetçilik tuzağına düşüp 'bu hafta zaten bozuldu' diyerek tamamen bırakmak yerine kalan vakti en iyi şekilde kurtarmaya odaklan. Esnek ama kararlı bir plan, kusursuz görünüp iki günde terk edilen katı programlardan daima daha çok kazandırır.",
    focus: "Aksayan bir hedefin varsa suçluluk duymadan haftanın geri kalanına yeniden dağıt."
  },
  {
    title: "Çalışma Ortamın Zihnini Yansıtır",
    text: "Karmaşık bir masa, dağınık notlar ve üst üste yığılmış kitaplar beyninde gereksiz bir görsel yorgunluk oluşturur. Oturduğunda önünde yalnızca o an çalışacağın kaynağın, kaleminin ve bir bardak suyun bulunması odaklanmanı şaşırtıcı derecede hızlandırır. Çevreni sadeleştirerek zihninin asıl görevine çok daha kolay girmesini sağla.",
    focus: "Çalışmaya başlamadan önce masanı 2 dakikada düzenleyip sadece tek kaynak bırak."
  },
  {
    title: "Temel Kavramlar Sağlamsa Üst Katlar Kolay Yükselir",
    text: "Sınavda karşılaştığın yeni nesil ve uzun soruların neredeyse tamamı aslında çok sade temel kavramların farklı bir hikâyeyle sunulmuş hâlidir. Formülleri körü körüne ezberlemek yerine o kuralın neden doğru olduğunu anlamaya çalış. Mantığını kavradığın bir bilgiyi sınavın stresi altında bile unutmaz, hiç görmediğin bir soru tipine rahatlıkla uyarlayabilirsin.",
    focus: "Bugün çalıştığın bir kuralı kendi cümlelerinle bir başkasına anlatır gibi özetle."
  },
  {
    title: "Süreklilik Hızdan Daha Önemlidir",
    text: "Bir gün 12 saat çalışıp sonraki üç gün tükenmişlikle hiç kitap açmamak uzun maratonlarda sürdürülebilir değildir. YKS bir 100 metre koşusu değil, tempo ayarı gerektiren uzun soluklu bir yarıştır. Her gün dengeli ve sürdürülebilir bir tempoda çalışmak hem zihnini korur hem de sınav ayına tükenmeden en yüksek formunda ulaşmanı sağlar.",
    focus: "Kendi temposunu koruyan 2 dinlenme molasını çalışma planına bilinçli ekle."
  },
  {
    title: "Özgüven Kanıttan Doğar",
    text: "Sadece 'başaracağım' diye düşünmek güzeldir ama kalıcı özgüven, kendi kendine verdiğin sözleri tutarak biriktirdiğin küçük kanıtlardan beslenir. Her bitirdiğin konu, düzenli çözdüğün her deneme ve tamamladığın her etüt beynine 'ben yapabiliyorum' mesajını gönderir. Bugün verdiğin küçük bir sözü yerine getirerek özgüven kumbarana yeni bir taş ekle.",
    focus: "Bugün için kendine tek bir söz ver ve akşam olmadan mutlaka tamamla."
  },
  {
    title: "Boş Bırakmak Bazen En Akıllıca Hamledir",
    text: "Sınavlarda başarı sadece doğru sayısını artırmak değil, gereksiz yanlışlarla puan kaybetmemeyi de bilmektir. İki şık arasında tamamen tahmine dayalı riskler almak yerine emin olmadığın soruyu işaretleyip geçmek netlerini korumanı sağlar. Denemelerde stratejik boş bırakma ve geri dönüp taze gözle bakma pratiğini mutlaka geliştir.",
    focus: "Bir sonraki denemede emin olmadığın sorularda tahmin yerine turlama uygula."
  },
  {
    title: "Sınav Stresini Yakıta Dönüştür",
    text: "Sınavla ilgili heyecan hissetmen bu hedefe değer verdiğini ve başarmayı önemsediğini gösterir. Amacımız heyecanı tamamen yok etmek değil, onu dikkatini toplayan dengeli bir enerjiye dönüştürmektir. Derin nefes egzersizleri, düzenli hareket ve gerçekçi prova denemeleri zihninin stres anında da sakin kalmasını öğretir.",
    focus: "Çalışma öncesi 3 kez 4 saniye nefes al, 4 saniye tut, 6 saniyede yavaşça ver."
  },
  {
    title: "Hayalini Somutlaştır ve Canlı Tut",
    text: "Yorgun hissettiğin akşamlarda seni yeniden ayağa kaldıracak şey, hedefinle kurduğun gerçek bağdır. İstediğin üniversitenin kampüsünü, seçmek istediğin bölümü, belki Erasmus ile göreceğin Avrupa şehirlerini gözünde canlandır. Bugün çözdüğün her soru sadece bir kâğıt parçası değil, o hayale açılan kapının bir anahtarıdır.",
    focus: "Hayal ettiğin üniversite ve bölümü küçük bir kâğıda yazıp masana as."
  },
  {
    title: "Nitelikli Soru Çözümü Miktarı Geçer",
    text: "Hiç düşünmeden ve analiz etmeden yüzlerce kolay soru çözmek ilerleme hissi verir ama gerçek sınav farkını oluşturmaz. Seni bir üst seviyeye taşıyan, üzerinde kafa yorduğun, farklı çözüm yollarını araştırdığın ve gerektiğinde çözümünü dikkatle incelediğin nitelikli sorulardır. Sayı yarışına değil, öğrenme derinliğine odaklan.",
    focus: "Bugün çözemediğin 3 sorunun çözümünü ezberlemeden yeniden kendin yap."
  },
  {
    title: "Haftalık Değerlendirme Pusulandır",
    text: "Sürekli koşan ama haritaya bakmayan bir yolcu doğru yöne gittiğinden emin olamaz. Her pazar akşamı 15 dakikanı ayırarak o hafta neleri başardığını, hangi derste eksik kaldığını ve gelecek hafta neyi değiştireceğini yaz. Bu kısa alışkanlık, aylar boyunca körü körüne çalışmak yerine bilinçli ve hızlı ilerlemeni sağlar.",
    focus: "Bu hafta en verimli geçtiğin çalışma saatini tespit edip zor derse ayır."
  },
  {
    title: "Mola Vermek Tembellik Değildir",
    text: "Hiç dinlenmeden saatlerce ekrana veya kitaba bakmak bir süre sonra gözlerinin satırlarda dolaşmasına ama zihninin durmasına yol açar. Kısa ve kaliteli molalar — kalkıp esnemek, pencereyi açıp hava almak, su içmek — beynini yeniden şarj eder. Molalarda sosyal medyada kaybolmak yerine gözlerini ve zihnini gerçekten dinlendir.",
    focus: "Bugünkü molalarında telefona bakmak yerine 5 dakika yürüyüp hava al."
  },
  {
    title: "Sınav Provanı Gerçek Şartlarda Yap",
    text: "Belli aralıklarla masa başında saat 10:15'te başlayarak tam süreli deneme çözmek beynini gerçek sınavın biyolojik ritmine hazırlar. Kâğıt üzerinde oturma süresi, su molası ve odaklanma dayanıklılığı tıpkı sporcular gibi prova edilerek güçlendirilir. Deneme günü geldiğinde yabancı bir ortamda değil, yüzlerce kez çalıştığın tanıdık bir düzende hissedersin.",
    focus: "Haftalık genel denemeni gerçek sınav saati olan 10:15'te başlat."
  },
  {
    title: "Erteleme Küçük Başlayınca Yenilir",
    text: "Bir işi ertelememizin asıl sebebi genellikle işin gözümüzde çok büyük ve yorucu görünmesidir. 'Tüm konuyu bitirmeliyim' demek yerine 'sadece ilk 5 soruyu çözeceğim' dediğinde zihnindeki direnç bir anda kırılır. Başlamak işin en zor kısmıdır; hareket başladıktan sonra ivme seni zaten devam ettirir.",
    focus: "Bugün kaçtığın göreve '5 dakika kuralı' ile sadece başlamaya söz ver."
  },
  {
    title: "Başarı Bir İrade Antrenmanıdır",
    text: "Her sabah alarm çaldığında, arkadaşların oyun oynarken ya da hava çok güzelken hedeflerine sadık kalman yalnızca YKS puanını değil karakterini de güçlendirir. Bugün kazandığın disiplin, üniversitede, kariyerinde ve hayatının her alanında en büyük sermayen olacaktır. Emek verdiğin her saat seni daha donanımlı bir insana dönüştürüyor.",
    focus: "Bugün seni aşağı çeken tek bir alışkanlığı bilinçli olarak ertele."
  },
  {
    title: "Net Dalgalanmaları Normaldir",
    text: "Hiçbir başarı grafiği dümdüz yukarı çıkan bir çizgi değildir; arada düşüşler, duraksamalar ve sıçramalar olur. Tek bir zor denemenin sonucuna bakarak aylardır verdiğin emeği değersizleştirme. Önemli olan anlık bir tepe noktası değil, aylar boyunca ortalamanın yavaş ama istikrarlı bir şekilde yukarı yönelmesidir.",
    focus: "Tek bir denemeye değil son 4 denemenin genel ortalamasına bak."
  },
  {
    title: "Zor Günlerde Yüzde Ellilik Çaba da Kıymetlidir",
    text: "Her gün yüzde yüz performans göstermek insan doğasına aykırıdır; hasta, kırgın veya yorgun olduğun günler mutlaka olacaktır. Böyle günlerde 'bugün mükemmel olamıyorsam hiç yapmayayım' demek yerine yüzde kırk, yüzde elli tempoyla da olsa zinciri kırmadan devam et. İstikrar çizgini koruduğun sürece yarın yeniden zirveye çıkarsın.",
    focus: "Yorgun hissedersen hafif bir konu tekrarı veya sesli özetle günü tamamla."
  },
  {
    title: "Kendine Karşı Nazik Ama Hedefine Karşı Kararlı Ol",
    text: "Sürekli kendini eleştirmek, suçluluk duymak ve ağır yargılamak çalışma şevkini büyütmez; aksine tüketir. En iyi rehberler gibi kendine hem anlayışlı hem de disiplinli yaklaş: eksiğini dürüstçe gör ama moralini bozmadan çözüm üret. İçindeki en büyük destekçinin yine kendin olduğunu unutma.",
    focus: "Bugün yaptığın eksikler için değil, gösterdiğin gayret için de kendini tebrik et."
  },
  {
    title: "Kısa Notlar Sınav Ayının Altın Rehberidir",
    text: "Hazırlık süreci ilerledikçe tekrar edilmesi gereken konu sayısı artar; her defasında kalın kitaplara baştan dönmek zaman kaybettirir. Formülleri, sık karıştırılan kavramları ve önemli istisnaları kendi el yazınla özet kartlarına aktarman son aylarda sana büyük bir hız kazandırır. Kendi ürettiğin not, başkasının notundan her zaman daha akılda kalıcıdır.",
    focus: "Bugün çalıştığın konudan tek bir A5 kâğıdına sığacak özet not çıkar."
  },
  {
    title: "Destek İstemekten Çekinme",
    text: "Bu yolculukta her şeyi tek başına sırtlanmak zorunda değilsin; anlamadığın bir soruyu öğretmenine sormak, yorulduğunda ailenle veya güvendiğin bir arkadaşınla konuşmak yükünü hafifletir. Doğru rehberlik bazen haftalarca uğraşacağın bir düğümü beş dakikada çözer. Yardım istemek zayıflık değil, hedefe akıllıca yürümenin işaretidir.",
    focus: "Aklına takılan 3 soruyu belirleyip yarın öğretmenine sormak üzere ayır."
  },
  {
    title: "Bugünün Emeği Yarının Özgürlüğüdür",
    text: "Şu an masada geçirdiğin saatler gelecekte hangi şehirde yaşayacağını, hangi meslekle uyanacağını ve hangi dünyaları keşfedeceğini şekillendiriyor. Kısa süreli bir konfor uğruna uzun süreli hayallerinden vazgeçme. Bugün ter döken versiyonuna gelecekteki kendin yürekten teşekkür edecek.",
    focus: "Kalan gün sayısına bak ve bugünü boşa gitmeyecek anlamlı bir güne çevir."
  },
  {
    title: "Sınav Bir Son Değil, Büyük Bir Başlangıçtır",
    text: "YKS önemli bir dönemeçtir ama bütün hayatının tamamı değil, yeni kapıları açan bir geçiş köprüsüdür. Gösterdiğin disiplin, kurduğun hayaller ve harcadığın emek seni mutlaka hak ettiğin güzel fırsatlara taşıyacaktır. Elinden gelenin en iyisini yap, gönlünü ferah tut ve yolun sonundaki o güzel başlangıca inan.",
    focus: "Derin bir nefes al, sayaca bak ve bugünkü planının ilk maddesini hemen başlat."
  }
];

/* Üniversite & Bölüm 2026 ÖSYM Yerleştirme Taban Sıralamaları Kataloğu (YÖK Atlas) */
const UNIVERSITY_CATALOG = [
  {
    id: "odtu",
    name: "Orta Doğu Teknik Üniversitesi (ODTÜ)",
    city: "Ankara",
    type: "Devlet",
    departments: [
      { name: "Elektrik-Elektronik Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "1.205" },
      { name: "İşletme (İngilizce)", scoreType: "EA", rankText: "1.585" },
      { name: "İktisat (İngilizce)", scoreType: "EA", rankText: "1.605" },
      { name: "Psikoloji (İngilizce)", scoreType: "EA", rankText: "2.443" },
      { name: "Bilgisayar Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "2.989" },
      { name: "Endüstri Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "4.400" },
      { name: "Makine Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "4.555" },
      { name: "Mimarlık (İngilizce)", scoreType: "SAY", rankText: "33.014" }
    ]
  },
  {
    id: "itu",
    name: "İstanbul Teknik Üniversitesi (İTÜ)",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "Ekonomi (İngilizce)", scoreType: "EA", rankText: "1.409" },
      { name: "Elektronik ve Haberleşme Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "1.832" },
      { name: "Bilgisayar Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "2.503" },
      { name: "Endüstri Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "4.478" }
    ]
  },
  {
    id: "bogazici",
    name: "Boğaziçi Üniversitesi",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "İşletme (İngilizce)", scoreType: "EA", rankText: "560" },
      { name: "İktisat (İngilizce)", scoreType: "EA", rankText: "649" },
      { name: "Çeviribilimi (İngilizce)", scoreType: "DİL", rankText: "1.823" },
      { name: "Psikoloji (İngilizce)", scoreType: "EA", rankText: "1.991" },
      { name: "Endüstri Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "2.197" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "2.435" },
      { name: "Elektrik-Elektronik Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "2.530" },
      { name: "Dilbilimi (İngilizce)", scoreType: "DİL", rankText: "2.580" },
      { name: "Bilgisayar Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "4.560" },
      { name: "Makine Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "5.729" }
    ]
  },
  {
    id: "hacettepe",
    name: "Hacettepe Üniversitesi",
    city: "Ankara",
    type: "Devlet",
    departments: [
      { name: "Tıp (İngilizce)", scoreType: "SAY", rankText: "965" },
      { name: "Tıp (Türkçe)", scoreType: "SAY", rankText: "1.586" },
      { name: "Hukuk (%30 İngilizce)", scoreType: "EA", rankText: "2.941" },
      { name: "İngilizce Mütercim ve Tercümanlık", scoreType: "DİL", rankText: "4.184" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "4.614" },
      { name: "Psikoloji", scoreType: "EA", rankText: "5.478" },
      { name: "Diş Hekimliği", scoreType: "SAY", rankText: "24.599" },
      { name: "Eczacılık", scoreType: "SAY", rankText: "30.718" }
    ]
  },
  {
    id: "ankara",
    name: "Ankara Üniversitesi",
    city: "Ankara",
    type: "Devlet",
    departments: [
      { name: "Hukuk", scoreType: "EA", rankText: "2.204" },
      { name: "Tıp (İngilizce)", scoreType: "SAY", rankText: "2.547" },
      { name: "Tıp (Türkçe)", scoreType: "SAY", rankText: "3.290" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "7.516" },
      { name: "Psikoloji", scoreType: "EA", rankText: "14.158" },
      { name: "Diş Hekimliği", scoreType: "SAY", rankText: "21.629" },
      { name: "Eczacılık (İngilizce)", scoreType: "SAY", rankText: "33.288" }
    ]
  },
  {
    id: "istanbul",
    name: "İstanbul Üniversitesi",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "Tıp (İngilizce)", scoreType: "SAY", rankText: "2.651" },
      { name: "Hukuk", scoreType: "EA", rankText: "3.140" },
      { name: "Tıp (Türkçe)", scoreType: "SAY", rankText: "3.392" },
      { name: "İngilizce Mütercim ve Tercümanlık", scoreType: "DİL", rankText: "5.558" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "7.341" },
      { name: "Psikoloji", scoreType: "EA", rankText: "17.113" },
      { name: "Diş Hekimliği (İngilizce)", scoreType: "SAY", rankText: "20.226" },
      { name: "Diş Hekimliği (Türkçe)", scoreType: "SAY", rankText: "23.903" },
      { name: "Eczacılık (İngilizce)", scoreType: "SAY", rankText: "33.453" },
      { name: "Eczacılık (Türkçe)", scoreType: "SAY", rankText: "37.534" }
    ]
  },
  {
    id: "cerrahpasa",
    name: "İstanbul Üniversitesi-Cerrahpaşa",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "Tıp (İngilizce)", scoreType: "SAY", rankText: "728" },
      { name: "Tıp (Türkçe)", scoreType: "SAY", rankText: "2.067" },
      { name: "Diş Hekimliği (İngilizce)", scoreType: "SAY", rankText: "24.508" },
      { name: "Eczacılık (İngilizce)", scoreType: "SAY", rankText: "39.662" }
    ]
  },
  {
    id: "galatasaray",
    name: "Galatasaray Üniversitesi",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "Hukuk (Fransızca)", scoreType: "EA", rankText: "305" },
      { name: "İletişim (Fransızca)", scoreType: "SÖZ", rankText: "441" },
      { name: "İktisat (Fransızca)", scoreType: "EA", rankText: "1.189" },
      { name: "İşletme (Fransızca)", scoreType: "EA", rankText: "1.247" },
      { name: "Endüstri Mühendisliği (Fransızca)", scoreType: "SAY", rankText: "11.570" },
      { name: "Bilgisayar Mühendisliği (Fransızca)", scoreType: "SAY", rankText: "15.032" }
    ]
  },
  {
    id: "ytu",
    name: "Yıldız Teknik Üniversitesi (YTÜ)",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "İngilizce Öğretmenliği (İngilizce)", scoreType: "DİL", rankText: "4.612" },
      { name: "Fransızca Mütercim ve Tercümanlık", scoreType: "DİL", rankText: "5.756" },
      { name: "Bilgisayar Mühendisliği", scoreType: "SAY", rankText: "14.954" },
      { name: "Mimarlık (İngilizce)", scoreType: "SAY", rankText: "57.974" },
      { name: "Mimarlık (Türkçe)", scoreType: "SAY", rankText: "65.201" }
    ]
  },
  {
    id: "marmara",
    name: "Marmara Üniversitesi",
    city: "İstanbul",
    type: "Devlet",
    departments: [
      { name: "Psikoloji", scoreType: "EA", rankText: "3.480" },
      { name: "Hukuk", scoreType: "EA", rankText: "4.401" },
      { name: "Tıp (İngilizce)", scoreType: "SAY", rankText: "~5.150" },
      { name: "İngilizce Mütercim ve Tercümanlık", scoreType: "DİL", rankText: "6.302" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "8.272" },
      { name: "İşletme (İngilizce)", scoreType: "EA", rankText: "12.613" },
      { name: "İşletme (Almanca)", scoreType: "EA", rankText: "18.614" },
      { name: "İşletme (Türkçe)", scoreType: "EA", rankText: "52.913" }
    ]
  },
  {
    id: "ege",
    name: "Ege Üniversitesi",
    city: "İzmir",
    type: "Devlet",
    departments: [
      { name: "Psikoloji", scoreType: "EA", rankText: "2.940" },
      { name: "Tıp", scoreType: "SAY", rankText: "4.481" },
      { name: "İngilizce Mütercim ve Tercümanlık", scoreType: "DİL", rankText: "7.861" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "10.037" },
      { name: "Bilgisayar Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "44.589" }
    ]
  },
  {
    id: "dokuzeylul",
    name: "Dokuz Eylül Üniversitesi",
    city: "İzmir",
    type: "Devlet",
    departments: [
      { name: "Hukuk", scoreType: "EA", rankText: "6.614" },
      { name: "Tıp", scoreType: "SAY", rankText: "~6.680" },
      { name: "İngilizce Mütercim ve Tercümanlık", scoreType: "DİL", rankText: "9.343" }
    ]
  },
  {
    id: "gazi",
    name: "Gazi Üniversitesi",
    city: "Ankara",
    type: "Devlet",
    departments: [
      { name: "Tıp", scoreType: "SAY", rankText: "4.138" },
      { name: "Psikoloji", scoreType: "EA", rankText: "5.350" },
      { name: "Bilgisayar Mühendisliği", scoreType: "SAY", rankText: "41.902" }
    ]
  },
  {
    id: "akdeniz",
    name: "Akdeniz Üniversitesi",
    city: "Antalya",
    type: "Devlet",
    departments: [
      { name: "Tıp", scoreType: "SAY", rankText: "7.022" },
      { name: "Hukuk", scoreType: "EA", rankText: "8.102" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce)", scoreType: "DİL", rankText: "11.532" },
      { name: "Bilgisayar Mühendisliği (İngilizce)", scoreType: "SAY", rankText: "58.483" }
    ]
  },
  {
    id: "uludag",
    name: "Bursa Uludağ Üniversitesi",
    city: "Bursa",
    type: "Devlet",
    departments: [
      { name: "Tıp", scoreType: "SAY", rankText: "8.920" },
      { name: "İngilizce Öğretmenliği", scoreType: "DİL", rankText: "9.072" },
      { name: "Hukuk", scoreType: "EA", rankText: "9.557" },
      { name: "Bilgisayar Mühendisliği", scoreType: "SAY", rankText: "71.304" }
    ]
  },
  {
    id: "koc",
    name: "Koç Üniversitesi",
    city: "İstanbul",
    type: "Vakıf • Burslu",
    departments: [
      { name: "Tıp (İngilizce • Burslu)", scoreType: "SAY", rankText: "65" },
      { name: "Hukuk (%30 İngilizce • Burslu)", scoreType: "EA", rankText: "105" },
      { name: "İşletme (İngilizce • Burslu)", scoreType: "EA", rankText: "128" },
      { name: "Psikoloji (İngilizce • Burslu)", scoreType: "EA", rankText: "329" },
      { name: "Bilgisayar Mühendisliği (İngilizce • Burslu)", scoreType: "SAY", rankText: "520" }
    ]
  },
  {
    id: "bilkent",
    name: "İhsan Doğramacı Bilkent Üniversitesi",
    city: "Ankara",
    type: "Vakıf • Burslu",
    departments: [
      { name: "Hukuk (Burslu)", scoreType: "EA", rankText: "318" },
      { name: "İngilizce, Fransızca Mütercim ve Tercümanlık (Burslu)", scoreType: "DİL", rankText: "595" },
      { name: "İngiliz Dili ve Edebiyatı (İngilizce • Burslu)", scoreType: "DİL", rankText: "813" },
      { name: "Psikoloji (İngilizce • Burslu)", scoreType: "EA", rankText: "996" },
      { name: "Bilgisayar Mühendisliği (İngilizce • Burslu)", scoreType: "SAY", rankText: "2.646" }
    ]
  },
  {
    id: "sabanci",
    name: "Sabancı Üniversitesi",
    city: "İstanbul",
    type: "Vakıf • Burslu",
    departments: [
      { name: "Yönetim Bilimleri Programları (İngilizce • Burslu)", scoreType: "EA", rankText: "284" },
      { name: "Sanat ve Sosyal Bilimler Programları (İngilizce • Burslu)", scoreType: "EA", rankText: "441" },
      { name: "Mühendislik ve Doğa Bilimleri Programları (İngilizce • Burslu)", scoreType: "SAY", rankText: "5.121" }
    ]
  }
];

/* Avrupa'nın (AB) En Büyük 15 Kenti — Erasmus+ Kısa Tanıtım */
const EUROPEAN_CITIES = [
  {
    rank: 1,
    name: "Berlin",
    country: "Almanya",
    population: "~3,91 milyon",
    grant: "600 €/ay",
    description: "Almanya'nın başkenti Berlin, çok kültürlü yapısı, geniş parkları ve köklü üniversiteleriyle Avrupa'nın en gözde öğrenci kentlerinden biridir. Tarih, çağdaş sanat ve girişimcilik ekosisteminin iç içe geçtiği şehirde bisikletle ulaşım oldukça rahattır.",
    highlights: ["Humboldt & FU Berlin", "Çok Kültürlü Yaşam", "Sanat & Müze Adası"]
  },
  {
    rank: 2,
    name: "Madrid",
    country: "İspanya",
    population: "~3,48 milyon",
    grant: "600 €/ay",
    description: "Güneşli iklimi, sıcakkanlı atmosferi ve canlı meydanlarıyla Madrid, İspanyolca pratiği ve uluslararası kampüs deneyimi için benzersiz bir ortam sunar. Prado Müzesi ve Retiro Parkı öğrencilerin en sık buluştuğu duraklardandır.",
    highlights: ["Complutense Üni.", "İspanyolca Pratiği", "Prado & Retiro"]
  },
  {
    rank: 3,
    name: "Roma",
    country: "İtalya",
    population: "~2,74 milyon",
    grant: "600 €/ay",
    description: "Açık hava müzesi olarak anılan Roma, binlerce yıllık tarihini modern üniversite yaşamıyla harmanlar. Sapienza gibi Avrupa'nın en büyük üniversitelerinden birine ev sahipliği yapan kent, dil, tarih ve sanat öğrencileri için ilham vericidir.",
    highlights: ["Sapienza Üni.", "Antik Tarih & Mimari", "İtalyan Mutfağı"]
  },
  {
    rank: 4,
    name: "Paris",
    country: "Fransa",
    population: "~2,09M • Metropol 12M+",
    grant: "600 €/ay",
    description: "Edebiyat, felsefe, sanat ve diplomasinin başkenti Paris, Sorbonne çevresindeki öğrenci mahallesi Quartier Latin ile ünlüdür. Kütüphaneleri, ücretsiz öğrenci müze girişleri ve dünya çapındaki akademik ağıyla öne çıkar.",
    highlights: ["Sorbonne Üni.", "Quartier Latin", "Kültür & Edebiyat"]
  },
  {
    rank: 5,
    name: "Viyana",
    country: "Avusturya",
    population: "~2,04 milyon",
    grant: "600 €/ay",
    description: "Dünyanın en yaşanabilir kentleri arasında sürekli zirvede yer alan Viyana, klasik müzik mirası, güvenli sokakları ve güçlü toplu taşıma ağıyla öğrencilere konforlu bir dönem sunar. Avrupa'nın merkezinde olması diğer ülkelere trenle ulaşımı kolaylaştırır.",
    highlights: ["Viyana Üniversitesi", "Yüksek Yaşam Kalitesi", "Merkezi Konum"]
  },
  {
    rank: 6,
    name: "Hamburg",
    country: "Almanya",
    population: "~1,87 milyon",
    grant: "600 €/ay",
    description: "Elbe Nehri kıyısındaki liman kenti Hamburg, su kanalları, yeşil alanları ve uluslararası ticaret kimliğiyle dikkat çeker. Canlı kültür hayatı ve modern üniversite kampüsleriyle Kuzey Almanya'nın en dinamik öğrenci merkezlerindendir.",
    highlights: ["Hamburg Üniversitesi", "Kanallar & Liman", "Kültür & Medya"]
  },
  {
    rank: 7,
    name: "Varşova",
    country: "Polonya",
    population: "~1,86 milyon",
    grant: "450 €/ay",
    description: "Polonya'nın başkenti Varşova, yenilenmiş tarihi Eski Şehir merkezi, modern gökdelenleri ve uygun yaşam maliyetleriyle Türk Erasmus öğrencilerinin en sık tercih ettiği kentlerdendir. İngilizce ders seçeneği oldukça geniştir.",
    highlights: ["Varşova Üniversitesi", "Ekonomik Yaşam", "İngilizce Programlar"]
  },
  {
    rank: 8,
    name: "Barselona",
    country: "İspanya",
    population: "~1,73 milyon",
    grant: "600 €/ay",
    description: "Akdeniz kıyısındaki Barselona, Gaudí'nin benzersiz mimarisi, sahil şeridi ve enerjik öğrenci topluluğuyla ünlüdür. Yıl boyunca düzenlenen festivaller ve çok dilli atmosfer sayesinde uluslararası arkadaşlık kurmak çok kolaydır.",
    highlights: ["Barselona Üni.", "Akdeniz Sahili", "Gaudí Mimarisi"]
  },
  {
    rank: 9,
    name: "Bükreş",
    country: "Romanya",
    population: "~1,71 milyon",
    grant: "450 €/ay",
    description: "Geniş bulvarları, tarihi pasajları ve yemyeşil parklarıyla Bükreş, Doğu Avrupa'nın hızla gelişen öğrenci başkentlerinden biridir. Bütçe dostu yaşam koşulları ve Türkiye'ye yakınlığı sayesinde rahat bir Erasmus deneyimi sunar.",
    highlights: ["Bükreş Üniversitesi", "Uygun Bütçe", "Yakın Ulaşım"]
  },
  {
    rank: 10,
    name: "Budapeşte",
    country: "Macaristan",
    population: "~1,67 milyon",
    grant: "450 €/ay",
    description: "Tuna Nehri'nin iki yakasına kurulu Budapeşte, görkemli köprüleri, tarihi kütüphaneleri ve uygun öğrenci maliyetleriyle Avrupa'nın en romantik öğrenci şehirlerinden biridir. Orta Avrupa gezileri için ideal bir başlangıç noktasıdır.",
    highlights: ["ELTE Üniversitesi", "Tuna & Köprüler", "Öğrenci Dostu"]
  },
  {
    rank: 11,
    name: "Münih",
    country: "Almanya",
    population: "~1,50 milyon",
    grant: "600 €/ay",
    description: "Alplerin eteklerindeki Münih, dünyanın saygın araştırma kurumlarından LMU ve TU Munich'e ev sahipliği yapar. Yüksek akademik standardı, düzenli şehir yapısı ve doğaya yakınlığıyla bilinir.",
    highlights: ["LMU & TU Munich", "Güçlü Akademi", "Alplere Yakınlık"]
  },
  {
    rank: 12,
    name: "Prag",
    country: "Çekya",
    population: "~1,40 milyon",
    grant: "450 €/ay",
    description: "Masalsı kuleleri ve Orta Çağ dokusunu koruyan sokaklarıyla Prag, Avrupa'nın en köklü üniversitelerinden Charles Üniversitesi'ni barındırır. Kültür, tarih ve öğrenci bütçesine dost yaşam bir aradadır.",
    highlights: ["Charles Üniversitesi", "Tarihi Merkez", "Merkezi Avrupa"]
  },
  {
    rank: 13,
    name: "Milano",
    country: "İtalya",
    population: "~1,36 milyon",
    grant: "600 €/ay",
    description: "İtalya'nın tasarım, moda, ekonomi ve iletişim başkenti Milano, dinamik iş dünyası ve uluslararası kampüsleriyle öne çıkar. Tren ağı sayesinde İtalya'nın kuzeyindeki pek çok şehre kısa sürede ulaşılabilir.",
    highlights: ["Moda & Tasarım", "Uluslararası Kampüs", "Güçlü Ulaşım"]
  },
  {
    rank: 14,
    name: "Sofya",
    country: "Bulgaristan",
    population: "~1,30 milyon",
    grant: "450 €/ay",
    description: "Vitoşa Dağı manzaralı Sofya, Türkiye'ye kara yoluyla en yakın Avrupa Birliği başkentidir. Ekonomik yaşam giderleri, samimi öğrenci ortamı ve tarihi merkezindeki yürüyüş rotalarıyla dikkat çeker.",
    highlights: ["Sofya Üniversitesi", "Türkiye'ye En Yakın", "Bütçe Dostu"]
  },
  {
    rank: 15,
    name: "Köln",
    country: "Almanya",
    population: "~1,02 milyon",
    grant: "600 €/ay",
    description: "Ren Nehri kıyısındaki Köln, görkemli katedrali, medya sektörü ve açık fikirli insanlarıyla bilinir. Almanya'nın en büyük üniversitelerinden birine sahip kent, öğrenci kulüpleri ve uluslararası etkinlikleriyle oldukça canlıdır.",
    highlights: ["Köln Üniversitesi", "Ren Nehri", "Canlı Öğrenci Hayatı"]
  }
];

/* Avrupa'da Erasmus+ Öğrenim Hareketliliği Rehberi (2026 Esasları) */
const ERASMUS_TABS = {
  sartlar: {
    intro: "Üniversiteye yerleştikten sonra 1 veya 2 dönem Avrupa'daki anlaşmalı bir üniversitede eğitim alma fırsatı:",
    amberBadge: false,
    items: [
      { badge: "1", text: "<strong>Öğrenci Statüsü:</strong> Türkiye'deki bir yükseköğretim kurumunda örgün ön lisans, lisans veya lisansüstü öğrencisi olmak." },
      { badge: "2", text: "<strong>Not Ortalaması (AGNO):</strong> Ön lisans ve lisans için en az <strong>2.20 / 4.00</strong>; yüksek lisans ve doktora için <strong>2.50 / 4.00</strong>." },
      { badge: "3", text: "<strong>Puan Hesaplaması:</strong> Genel değerlendirme <strong>%50 AGNO + %50 Yabancı Dil Sınavı</strong> puanı üzerinden yapılır." },
      { badge: "4", text: "<strong>Süre Sınırı:</strong> Her eğitim kademesinde (öğrenim + staj dahil) toplam en fazla <strong>12 ay</strong> yararlanılabilir." }
    ]
  },
  hibeler: {
    intro: "Avrupa'da yaşam maliyetine göre belirlenen aylık geri ödemesiz öğrenim hibeleri ve ek destekler:",
    amberBadge: true,
    items: [
      { badge: "600€", text: "<strong>1. ve 2. Grup Ülkeler:</strong> Almanya, İtalya, Fransa, İspanya, Hollanda, Avusturya, İsveç, Belçika vb. için <strong>aylık 600 €</strong>." },
      { badge: "450€", text: "<strong>3. Grup Ülkeler:</strong> Polonya, Macaristan, Çekya, Romanya, Bulgaristan, Hırvatistan vb. için <strong>aylık 450 €</strong>." },
      { badge: "+250€", text: "<strong>Kısıtlı İmkân Ek Hibesi:</strong> Özel şartları sağlayan öğrencilere aylık hibeye ek <strong>250 €</strong> sosyal destek." },
      { badge: "✈", text: "<strong>Seyahat Desteği:</strong> Mesafeye göre sabit gidiş-dönüş desteği; tren/otobüs tercih edenlere <strong>Yeşil Seyahat</strong> ilavesi." }
    ]
  },
  surec: {
    intro: "Başvurular bireysel olarak Ulusal Ajans'a değil, üniversitenizin Erasmus Ofisi üzerinden yürütülür:",
    amberBadge: false,
    items: [
      { badge: "1", text: "<strong>İlanı Takip Et:</strong> Üniversitenin Dış İlişkiler / Erasmus Ofisi güz veya bahar döneminde başvuru takvimini duyurur." },
      { badge: "2", text: "<strong>TURNA Portal Başvurusu:</strong> Başvuru formu ve transkript <strong>turnaportal.ua.gov.tr</strong> üzerinden çevrim içi yüklenir." },
      { badge: "3", text: "<strong>Dil Sınavı ve Yerleştirme:</strong> Üniversitenin yabancı dil sınavı sonrası asil (hibeli) ve yedek listeler açıklanır." },
      { badge: "4", text: "<strong>AKTS Eşleştirme ve Gidiş:</strong> <em>Learning Agreement</em> ile dersler eşleştirilir; Avrupa'da ücretsiz öğrenim başlar." }
    ]
  }
};

/* ==========================================================================
   YKS Puan Hesaplama (TYT • AYT • YDT) — 2026 Katsayıları ve Sıralama Eğrileri
   Kaynak Referansı: https://yks-puan.hesaplama.net/ (2026 YKS Sistemi)
   ========================================================================== */
const YKS_CALC_TESTS = {
  tyt: [
    { key: "tr", label: "Türkçe", max: 40 },
    { key: "sos", label: "Sosyal Bilimler", max: 20 },
    { key: "mat", label: "Temel Matematik", max: 40 },
    { key: "fen", label: "Fen Bilimleri", max: 20 }
  ],
  aytSay: [
    { key: "aytMat", label: "Matematik", max: 40 },
    { key: "fiz", label: "Fizik", max: 14 },
    { key: "kim", label: "Kimya", max: 13 },
    { key: "bio", label: "Biyoloji", max: 13 }
  ],
  aytEa: [
    { key: "edb", label: "T. Dili ve Edebiyatı", max: 24 },
    { key: "tar1", label: "Tarih-1", max: 10 },
    { key: "cog1", label: "Coğrafya-1", max: 6 }
  ],
  aytSoz: [
    { key: "tar2", label: "Tarih-2", max: 11 },
    { key: "cog2", label: "Coğrafya-2", max: 11 },
    { key: "fel", label: "Felsefe Grubu", max: 12 },
    { key: "din", label: "Din Kültürü / Felsefe", max: 6 }
  ],
  ydt: [
    { key: "ydt", label: "Yabancı Dil (İng. vb.)", max: 80 }
  ]
};

const YKS_CALC_SAMPLE = {
  obp: 85,
  broken: false,
  extra: false,
  fields: {
    tr: [30, 4],
    sos: [15, 2],
    mat: [25, 3],
    fen: [12, 2],
    aytMat: [25, 3],
    fiz: [10, 2],
    kim: [10, 1],
    bio: [9, 2],
    edb: [18, 2],
    tar1: [7, 1],
    cog1: [4, 1],
    tar2: ["", ""],
    cog2: ["", ""],
    fel: ["", ""],
    din: ["", ""],
    ydt: [60, 8]
  }
};

/* 2026 Ham Puan Katsayıları (tam nette 500,00; yks-puan.hesaplama.net 2026 referansına kalibre edildi) */
const YKS_CALC_2026 = {
  tyt: {
    label: "TYT",
    base: 156.20,
    weights: { tr: 2.82, sos: 2.85, mat: 2.89, fen: 2.92 }
  },
  say: {
    label: "SAY",
    base: 126.79,
    weights: { tr: 1.10, sos: 1.12, mat: 1.14, fen: 1.16, aytMat: 2.98, fiz: 2.98, kim: 2.96, bio: 2.97 }
  },
  ea: {
    label: "EA",
    base: 153.86,
    weights: { tr: 1.00, sos: 1.02, mat: 1.04, fen: 1.06, aytMat: 2.82, edb: 2.76, tar1: 2.74, cog1: 2.75 }
  },
  soz: {
    label: "SÖZ",
    base: 132.46,
    weights: { tr: 1.09, sos: 1.11, mat: 1.13, fen: 1.15, edb: 2.86, tar1: 2.84, cog1: 2.88, tar2: 2.98, cog2: 2.96, fel: 3.00, din: 2.98 }
  },
  dil: {
    label: "DİL",
    base: 103.00,
    weights: { tr: 1.14, sos: 1.16, mat: 1.18, fen: 1.20, ydt: 3.2125 }
  }
};

/* 2026 Yerleştirme (veya Ham) Puanına Göre Tahmini Sıralama Eğrileri (log-lineer interpolasyon) */
const YKS_RANK_CURVES_2026 = {
  tyt: {
    totalCandidates: 2187743,
    points: [
      [560, 1],
      [540, 1800],
      [510, 12000],
      [480, 32000],
      [455, 65000],
      [434.23, 106110],
      [400, 195000],
      [350, 420000],
      [300, 820000],
      [250, 1380000],
      [200, 1880000],
      [115, 2187743]
    ]
  },
  say: {
    totalCandidates: 1135718,
    points: [
      [560, 1],
      [545, 700],
      [530, 3200],
      [510, 12000],
      [490, 26000],
      [460, 52000],
      [422.16, 91724],
      [380, 155000],
      [330, 280000],
      [270, 520000],
      [200, 880000],
      [115, 1135718]
    ]
  },
  ea: {
    totalCandidates: 1421290,
    points: [
      [560, 1],
      [530, 150],
      [500, 1100],
      [465, 3100],
      [431.43, 11660],
      [400, 32000],
      [360, 95000],
      [310, 260000],
      [260, 560000],
      [200, 1040000],
      [115, 1421290]
    ]
  },
  soz: {
    totalCandidates: 1085698,
    points: [
      [560, 1],
      [500, 120],
      [460, 1400],
      [420, 11000],
      [380, 42000],
      [350.93, 80395],
      [310, 195000],
      [260, 440000],
      [200, 820000],
      [115, 1085698]
    ]
  },
  dil: {
    totalCandidates: 132826,
    points: [
      [560, 1],
      [530, 350],
      [500, 1600],
      [470, 4200],
      [432.81, 11497],
      [400, 21500],
      [350, 44000],
      [300, 72000],
      [240, 105000],
      [115, 132826]
    ]
  }
};

/* Varsayılan Arka Plan MP3 Müziği */
const BG_AUDIO_CONFIG = {
  src: "arka-plan-muzik.mp3",
  title: "CML Arka Plan Müziği",
  defaultVolume: 0.65
};

/* Admin Yetkili 5 Öğretmen Hesabı (FNV-1a hash; düz metin şifre istemci kodunda tutulmaz) */
const ADMIN_TEACHER_ACCOUNTS = [
  { username: "ogretmen1", displayLabel: "Öğretmen 1", role: "admin", field: "SAY", passwordHash: "h_db79a508" },
  { username: "ogretmen2", displayLabel: "Öğretmen 2", role: "admin", field: "EA",  passwordHash: "h_de79a9c1" },
  { username: "ogretmen3", displayLabel: "Öğretmen 3", role: "admin", field: "SÖZ", passwordHash: "h_dd79a82e" },
  { username: "ogretmen4", displayLabel: "Öğretmen 4", role: "admin", field: "DİL", passwordHash: "h_e079ace7" },
  { username: "ogretmen5", displayLabel: "Öğretmen 5", role: "admin", field: "SAY", passwordHash: "h_df79ab54" }
];
