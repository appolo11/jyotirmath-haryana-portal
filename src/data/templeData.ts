export type Lang = 'hi' | 'en';

export const MEDIA = {
  logo: '/assets/logo_hd.png',
  walkthroughVideo: '/assets/video/walkthrough_3d.mp4',
  walkthroughVideoFull: '/assets/video/walkthrough_full.mp4',
  darshanVideo: '/assets/video/darshan_video.mp4',
  masterPlanBlueprint: '/assets/plans/hisar_master_plan.jpg',
  haryanaMap: '/assets/plans/haryana_24_avatars_map.jpg',
  haryanaMapWatermark: '/assets/plans/haryana_map_watermark.webp',
  frontMain: '/assets/renders/mandir_front_main.webp',
  toranDwar: '/assets/renders/mandir_toran_dwar.webp',
  southView: '/assets/renders/mandir_south_view.webp',
  aerialCampus: '/assets/renders/mandir_aerial_campus.webp',
  twilightView: '/assets/renders/mandir_twilight_view.webp',
  gopuram: '/assets/renders/mandir_entrance_gopuram.webp',
  fountain: '/assets/renders/mandir_fountain_entrance.webp',
  corridor: '/assets/renders/mandir_grand_corridor.webp',
  gurukul: '/assets/renders/mandir_gurukul_residence.webp',
  gaushala: '/assets/renders/mandir_gaushala.webp',
  northView: '/assets/renders/mandir_north_view.webp',
  yagyashala: '/assets/renders/mandir_yagyashala_complex.webp',
  siteComplex: '/assets/renders/mandir_site_complex.webp',
  saintShankaracharya: '/assets/saints/shankaracharya_hd.jpg',
  saintThrone: '/assets/saints/shankaracharya_throne.jpg',
  saintHalo: '/assets/saints/shankaracharya_halo.jpg',
  saintBaba: '/assets/saints/baba_jagdishanand.png',
  saintParampara: '/assets/saints/guru_parampara.jpg',
} as const;

export interface AvatarDham {
  id: number;
  name: string;
  nameEn: string;
  district: string;
  yuga: string;
  image: string;
  shloka: string;
  katha: string;
  status: string;
  progress: number;
  featured: boolean;
}

export interface TempleRender {
  id: string;
  cat: 'shikhara' | 'entrance' | 'campus' | 'twilight';
  image: string;
  tag: string;
  title: string;
  sub: string;
  specNum: string;
  specTxt: string;
}

export interface MasterplanZone {
  id: string;
  num: number;
  title: string;
  titleEn: string;
  area: string;
  category: string;
  desc: string;
  image: string;
  coordX: number;
  coordY: number;
}

export interface SevaCause {
  id: string;
  name: string;
  nameEn: string;
  desc: string;
  descEn: string;
  amounts: number[];
  defaultAmount: number;
}

export interface SpiritualArticle {
  id: string;
  title: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  snippet: string;
  paragraphs: string[];
}

export interface DevoteeEntry {
  id: number;
  name: string;
  city: string;
  role: string;
  sevaType: string;
}

export interface ReceiptEmailResult {
  sent: boolean;
  provider: 'smtp' | 'resend' | 'ethereal' | 'none';
  message: string;
  messageId?: string;
  previewUrl?: string;
  inboxPreviewPath?: string;
}

export interface ReceiptData {
  receiptNo: string;
  date: string;
  name: string;
  email?: string;
  phone?: string;
  pan: string;
  cause: string;
  method: string;
  orderId: string;
  payId: string;
  amount: number;
  status: string;
  signaturePreview?: string;
  webhookEventId?: string;
  emailStatus?: ReceiptEmailResult;
}

export const AVATARS: AvatarDham[] = [
  {
    "id": 1,
    "name": "भगवान श्री सनकादि",
    "nameEn": "Sanakadi",
    "district": "चंडीगढ़",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_01_sanakadi.webp",
    "shloka": "सनत्कुमारं च सनन्दनं च सनातनं चापि सनत्सुजातम्। योगेश्वराणां परमं पवित्रं स्मरामि भक्त्या हरिपादपद्मम्॥",
    "katha": "सृष्टि के आदि काल में ब्रह्मा जी के मानस से प्रकट हुए चार कुमार—सनक, सनन्दन, सनातन और सनत्कुमार। इन्होंने सदा ५ वर्ष के बाल स्वरूप में रहकर निष्काम भक्ति, योग और परब्रह्म ज्ञान का उपदेश दिया।",
    "status": "संकल्प",
    "progress": 35,
    "featured": true
  },
  {
    "id": 2,
    "name": "भगवान श्री वराह",
    "nameEn": "Varaha",
    "district": "पंचकुला",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_02_varaha.webp",
    "shloka": "वसति दशनशिखरे धरणी तव लग्ना शशिनि कलङ्ककलेव निमग्ना। केशव धृतशूकररूप जय जगदीश हरे॥",
    "katha": "जब दैत्य हिरण्याक्ष ने पृथ्वी को चुराकर समुद्र के अगाध जल में छिपा दिया, तब भगवान विष्णु ने श्वेत वराह का रूप धारण कर दैत्य का वध किया और पृथ्वी को अपने दंतशिखर पर स्थापित किया।",
    "status": "भूमि पूजन",
    "progress": 45,
    "featured": true
  },
  {
    "id": 3,
    "name": "भगवान श्री नारद",
    "nameEn": "Narada",
    "district": "यमुनानगर",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_03_narada.webp",
    "shloka": "अहो देवर्षिर्धन्योऽयं यत्कीर्तिं शार्ङ्गधन्वनः। गायन्माद्यन्निदं तन्त्र्या रमयत्यातुरं जगत्॥",
    "katha": "देवर्षि नारद भगवान विष्णु के तृतीय अवतार हैं जिन्होंने महती वीणा की झंकार से तीनों लोकों में हरि नाम का अमृत बरसाया और भक्ति सूत्रों की रचना की।",
    "status": "संकल्प",
    "progress": 30,
    "featured": false
  },
  {
    "id": 4,
    "name": "भगवान श्री नर-नारायण",
    "nameEn": "Narnarayana",
    "district": "करनाल",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_04_narnarayana.webp",
    "shloka": "बदरिकाश्रमनिलयाय नरो नारायणाय च। तपस्तप्यमानाय शान्ताय नमः परमहंसाय॥",
    "katha": "धर्म की पत्नी मूर्ति के गर्भ से अवतरित नर और नारायण ने बदरिकाश्रम के पावन हिमशिखरों पर सहस्रों वर्षों तक कठिन तपस्या कर संसार में शांति और तप का मार्ग प्रशस्त किया।",
    "status": "संकल्प",
    "progress": 40,
    "featured": false
  },
  {
    "id": 5,
    "name": "भगवान श्री कपिल",
    "nameEn": "Kapila",
    "district": "पानीपत",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_05_kapila.webp",
    "shloka": "कपिलाय नमस्तस्मै येन सांख्यं प्रवर्तितम्। ज्ञानप्रदीपो लोकस्य यस्यालोकः सनातनः॥",
    "katha": "महर्षि कर्दम और माता देवहूति के पावन गृह में अवतरित भगवान कपिल ने अपनी माता को सांख्य शास्त्र और अष्टांग योग का गूढ़ ज्ञान देकर संसार के आवागमन से मुक्त किया।",
    "status": "संकल्प",
    "progress": 35,
    "featured": false
  },
  {
    "id": 6,
    "name": "भगवान श्री दत्तात्रेय",
    "nameEn": "Dattatreya",
    "district": "सोनीपत",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_06_dattatreya.webp",
    "shloka": "दत्तात्रेयं महात्मानं वरदं भक्तवत्सलम्। प्रपन्नार्तिहरं वन्दे योगिराजं जगद्गुरुम्॥",
    "katha": "महर्षि अत्रि और माता अनसूया के पावन तप से प्रकट हुए भगवान दत्तात्रेय ने प्रकृति के २४ तत्वों को अपना गुरु मानकर समभाव और परमहंस स्थिति का आदर्श स्थापित किया।",
    "status": "संकल्प",
    "progress": 30,
    "featured": false
  },
  {
    "id": 7,
    "name": "भगवान श्री यज्ञ देव",
    "nameEn": "Yajna Deva",
    "district": "रोहतक महम",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_07_yajna_deva.webp",
    "shloka": "यज्ञो वै विष्णुः। सर्वयज्ञप्रणेताय सर्वयज्ञफलप्रदाय नमः॥",
    "katha": "प्रजापति रुचि और आकूति के पुत्र रूप में प्रकट होकर भगवान यज्ञ देव ने स्वायम्भुव मन्वन्तर में इन्द्र का पद संभालकर संसार में धर्म, आहुति और पर्यावरण शुद्धि की व्यवस्था स्थापित की।",
    "status": "भूमि पूजन",
    "progress": 45,
    "featured": false
  },
  {
    "id": 8,
    "name": "भगवान श्री ऋषभ देव",
    "nameEn": "Rishabh Deva",
    "district": "बहादुरगढ़-झज्जर",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_08_rishabh_deva.webp",
    "shloka": "ऋषभाय नमस्तुभ्यं यतिधर्माय धीमते। परमज्ञाननिष्ठाय योगमार्गप्रदर्शकाय॥",
    "katha": "सम्राट नाभि और मेरुदेवी के पुत्र ऋषभदेव ने संपूर्ण पृथ्वी का आदर्श शासन करने के पश्चात परमहंस दीक्षा ली। उन्हीं के ज्येष्ठ पुत्र भरत के नाम पर यह देश 'भारतवर्ष' कहलाया।",
    "status": "संकल्प",
    "progress": 30,
    "featured": false
  },
  {
    "id": 9,
    "name": "भगवान श्री पृथु",
    "nameEn": "Prithu",
    "district": "गुरुग्राम",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_09_prithu.webp",
    "shloka": "पृथुवैष्णवरूपाय प्रजापालनतत्परः। दुग्धा येन मही सर्वा तस्मै राज्ञे नमो नमः॥",
    "katha": "अत्याचारी राजा वेन के मथने पर ऋषियों द्वारा प्रकट हुए भगवान पृथु ने पृथ्वी को धेनु रूप में दुहकर समस्त औषधियों, अन्नों और रत्नों को प्रकट किया तथा कृषि संस्कृति की नींव रखी।",
    "status": "संकल्प",
    "progress": 40,
    "featured": false
  },
  {
    "id": 10,
    "name": "भगवान श्री मत्स्य",
    "nameEn": "Matsya",
    "district": "फरीदाबाद",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_10_matsya.webp",
    "shloka": "प्रलयपयोधिजले धृतवानसि वेदम्। विहितवहित्रचरित्रमखेदम्। केशव धृतमीनशरीर जय जगदीश हरे॥",
    "katha": "जब कल्पान्त प्रलय में संपूर्ण ब्रह्मांड जलमग्न हो गया, तब भगवान ने स्वर्णिम शृंग वाले विशाल मत्स्य का रूप धारण कर राजा सत्यव्रत और वेदों की रक्षा की।",
    "status": "संकल्प",
    "progress": 35,
    "featured": false
  },
  {
    "id": 11,
    "name": "भगवान श्री कूर्म",
    "nameEn": "Kurma",
    "district": "पलवल",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_11_kurma.webp",
    "shloka": "क्षितिरतिविपुलतरे तव तिष्ठति पृष्ठे। धरणीधरणकिणचक्रगरिष्ठे। केशव धृतकच्छपरूप जय जगदीश हरे॥",
    "katha": "समुद्र मंथन में जब मंदराचल पर्वत पाताल में धंसने लगा, तब भगवान ने एक लाख योजन विस्तीर्ण दिव्य कूर्म रूप धारण कर पर्वत को अपनी पीठ पर संभाला।",
    "status": "संकल्प",
    "progress": 35,
    "featured": false
  },
  {
    "id": 12,
    "name": "भगवान श्री धनवंतरी",
    "nameEn": "Dhanvantari",
    "district": "नूह",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_12_dhanvantari.webp",
    "shloka": "नमामि धन्वन्तरिमादिदेवं सुरासुरैर्वन्दितपादपद्मम्। लोके जरारुग्भयमृत्युनाशं दातारमीशं विविधौषधीनाम्॥",
    "katha": "क्षीरसागर मंथन के अंत में चतुर्भुज रूप में शंख, चक्र, जलोका और अमृत कलश लिए भगवान धनवंतरी प्रकट हुए और आयुर्वेद की स्थापना की।",
    "status": "संकल्प",
    "progress": 30,
    "featured": false
  },
  {
    "id": 13,
    "name": "भगवान श्री मोहिनी",
    "nameEn": "Mohini",
    "district": "रेवाड़ी",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_13_mohini.webp",
    "shloka": "मोहिनीरूपधारिण्यै नमः पापहरिण्यै। सुराणां सुखदायिन्यै दैत्यदर्पविनाशिने॥",
    "katha": "भगवान विष्णु ने अत्यंत मनोहर मोहिनी नारी का रूप धारण कर असुरों को मोहित किया और संपूर्ण अमृत देवताओं को पान कराकर धर्म की रक्षा की।",
    "status": "संकल्प",
    "progress": 30,
    "featured": false
  },
  {
    "id": 14,
    "name": "भगवान श्री नरसिंह",
    "nameEn": "Narasimha",
    "district": "महेंद्रगढ़",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_14_narasimha.webp",
    "shloka": "तव करकमलवरे नखमद्भुतशृङ्गम्। दलितहिरण्यकशिपुतनुभृङ्गम्। केशव धृतनरहरिरूप जय जगदीश हरे॥",
    "katha": "परम भक्त प्रहलाद की रक्षा और वरदानी दैत्य हिरण्यकशिपु के संहार हेतु भगवान ने खंभे को चीरकर नृसिंह अवतार लिया और अधर्म का अंत किया।",
    "status": "भूमि पूजन",
    "progress": 45,
    "featured": true
  },
  {
    "id": 15,
    "name": "भगवान श्री वामन",
    "nameEn": "Vamana",
    "district": "कुरुक्षेत्र",
    "yuga": "त्रेता युग",
    "image": "/assets/avatars/avatar_15_vamana.webp",
    "shloka": "बलिर्विद्धः पदक्रान्तस्त्वया त्रिभुवनेश्वर। त्रिपादं पार्थिवं राजन् दत्तं मे देहि सुव्रत॥",
    "katha": "माता अदिति के गर्भ से प्रकट होकर भगवान वामन ने राजा बलि की यज्ञशाला में तीन पग भूमि मांगकर संपूर्ण त्रिलोकी को नाप लिया और बलि को पाताल का राज्य दिया।",
    "status": "शिलान्यास",
    "progress": 55,
    "featured": true
  },
  {
    "id": 16,
    "name": "भगवान श्री परशुराम",
    "nameEn": "Parashurama",
    "district": "अंबाला",
    "yuga": "त्रेता युग",
    "image": "/assets/avatars/avatar_16_parashurama.webp",
    "shloka": "परशुरामस्य वीर्यं च तेजश्च परमद्भुतम्। क्षत्रियान्तकरं घोरं ब्राह्मणप्रियकारिणम्॥",
    "katha": "महर्षि जमदग्नि और माता रेणुका के पुत्र परशुराम ने पृथ्वी को इक्कीस बार अन्यायी क्षत्रियों से रहित कर धर्म एवं मर्यादा की स्थापना की।",
    "status": "संकल्प",
    "progress": 35,
    "featured": false
  },
  {
    "id": 17,
    "name": "भगवान श्री व्यास",
    "nameEn": "Vyasa",
    "district": "झज्जर",
    "yuga": "द्वापर युग",
    "image": "/assets/avatars/avatar_17_vyasa.webp",
    "shloka": "व्यासाय विष्णुरूपाय व्यासरूपाय विष्णवे। नमो वै ब्रह्मनिधये वासिष्ठाय नमो नमः॥",
    "katha": "महर्षि पराशर के पुत्र वेदव्यास ने एक वेद के चार विभाग किए, अठारह पुराणों एवं महाभारत की रचना की और श्रीमद्भागवत रूपी अमृत जगत को प्रदान किया।",
    "status": "भूमि पूजन",
    "progress": 45,
    "featured": false
  },
  {
    "id": 18,
    "name": "भगवान श्री राम",
    "nameEn": "Rama",
    "district": "हिसार (सरसाना)",
    "yuga": "त्रेता युग",
    "image": "/assets/avatars/avatar_18_rama.webp",
    "shloka": "रामो राजमणिः सदा विजयते रामं रमेशं भजे। रामेणाभिहता निशाचरचमू रामाय तस्मै नमः॥",
    "katha": "सूर्यवंश में अवतरित मर्यादा पुरुषोत्तम प्रभु श्रीराम ने लंकापति रावण का संहार कर रामराज्य की स्थापना की। हरियाणा परिक्रमा के प्रथम चरण का भव्य पंचदेव मंदिर हिसार के सरसाना में निर्माणाधीन है।",
    "status": "निर्माण प्रगति पर",
    "progress": 78,
    "featured": true
  },
  {
    "id": 19,
    "name": "भगवान श्री बलराम",
    "nameEn": "Balarama",
    "district": "भिवानी",
    "yuga": "द्वापर युग",
    "image": "/assets/avatars/avatar_19_balarama.webp",
    "shloka": "रामं कमलपत्राक्षं कृष्णं वन्दे जगद्गुरुम्। बलभद्रं च देवं च रेवतीप्रियमच्युतम्॥",
    "katha": "भगवान शेषनाग के अवतार श्री बलराम ने हल और मूसल धारण कर कृषि संस्कृति का संरक्षण किया तथा अनेक आततायी असुरों का संहार किया।",
    "status": "संकल्प",
    "progress": 40,
    "featured": false
  },
  {
    "id": 20,
    "name": "भगवान श्री कृष्ण",
    "nameEn": "Krishna",
    "district": "कुरुक्षेत्र",
    "yuga": "द्वापर युग",
    "image": "/assets/avatars/avatar_20_krishna.webp",
    "shloka": "वसुदेवसुतं देवं कंसचाणूरमर्दनम्। देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम्॥",
    "katha": "मथुरा में जन्म लेकर कंस का वध करने वाले भगवान श्रीकृष्ण ने हरियाणा की पावन कुरुक्षेत्र भूमि पर अर्जुन को श्रीमद्भगवद्गीता का अमर उपदेश प्रदान किया।",
    "status": "शिलान्यास",
    "progress": 55,
    "featured": true
  },
  {
    "id": 21,
    "name": "भगवान श्री बुद्ध",
    "nameEn": "Buddha",
    "district": "जींद सफीदों",
    "yuga": "कलि युग",
    "image": "/assets/avatars/avatar_21_buddha.webp",
    "shloka": "निन्दसि यज्ञविधेरहह श्रुतिजातम्। सदयहृदयदर्शितपशुघातम्। केशव धृतबुद्धशरीर जय जगदीश हरे॥",
    "katha": "शाक्यमुनि गौतम बुद्ध के रूप में अवतरित होकर भगवान ने अहिंसा, करुणा, मैत्री और अष्टांगिक मार्ग द्वारा प्राणीमात्र के कल्याण का मार्ग प्रशस्त किया।",
    "status": "संकल्प",
    "progress": 30,
    "featured": false
  },
  {
    "id": 22,
    "name": "भगवान श्री कल्कि",
    "nameEn": "Kalki",
    "district": "कैथल",
    "yuga": "कलि युग",
    "image": "/assets/avatars/avatar_22_kalki.webp",
    "shloka": "म्लेच्छनिवहनिधने कलयसि करवालम्। धूमकेतुमिव किमपि करालम्। केशव धृतकल्किशरीर जय जगदीश हरे॥",
    "katha": "कलिकाल के अंत में शम्भल ग्राम में विष्णुयशा नामक ब्राह्मण के कुल में भगवान कल्कि अवतरित होंगे और देवदत्त अश्व पर सवार होकर अधर्म का समूल नाश करेंगे।",
    "status": "संकल्प",
    "progress": 35,
    "featured": false
  },
  {
    "id": 23,
    "name": "भगवान श्री हंस हरी",
    "nameEn": "Hamsa Hari",
    "district": "कुरुक्षेत्र",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_23_hamsa_hari.webp",
    "shloka": "हंसाय परमहंसाय योगिने ज्ञानमूर्तये। संशयोच्छेदिने तुभ्यं नमो नारायणाय ते॥",
    "katha": "जब सनकादि ऋषियों ने चित्त और विषयों के संबंध का गूढ़ रहस्य पूछा, तब भगवान विष्णु ने श्वेत हंस का रूप धारण कर अद्वैत तत्व ज्ञान का पावन उपदेश दिया।",
    "status": "शिलान्यास",
    "progress": 50,
    "featured": false
  },
  {
    "id": 24,
    "name": "भगवान श्री हयग्रीव",
    "nameEn": "Hayagriva",
    "district": "अंबाला",
    "yuga": "सत्य युग",
    "image": "/assets/avatars/avatar_24_hayagriva.webp",
    "shloka": "ज्ञानानन्दमयं देवं निर्मलस्फटिकाकृतिम्। आधारं सर्वविद्यानां हयग्रीवमुपास्महे॥",
    "katha": "मधु और कैटभ असुरों द्वारा वेदों का हरण कर लिए जाने पर भगवान ने दिव्य अश्व-ग्रीवा रूप धारण कर पाताल लोक से वेदों का पुनः उद्धार किया।",
    "status": "संकल्प",
    "progress": 35,
    "featured": false
  }
];

export const FEATURED_IDS = AVATARS.filter((a) => a.featured).map((a) => a.id);

export const YUGA_FILTERS = [
  { key: 'ALL', label: 'सभी (24)', labelEn: 'All (24)' },
  { key: 'सत्य युग', label: 'सत्य युग', labelEn: 'Satya Yuga' },
  { key: 'त्रेता युग', label: 'त्रेता युग', labelEn: 'Treta Yuga' },
  { key: 'द्वापर युग', label: 'द्वापर युग', labelEn: 'Dvapara Yuga' },
  { key: 'कलि युग', label: 'कलि युग', labelEn: 'Kali Yuga' },
];

export const RENDERS: TempleRender[] = [
  { id: 'front', cat: 'shikhara', image: MEDIA.frontMain, tag: 'मुख्य शिखर', title: 'पंचदेव श्रीराम मंदिर — मुख्य शिखर दर्शन', sub: 'नागर वास्तुशैली • ऊंचाई 161 फीट', specNum: '161 FT', specTxt: 'शिखर ऊंचाई' },
  { id: 'toran', cat: 'entrance', image: MEDIA.toranDwar, tag: 'तोरण द्वार', title: 'भव्य तोरण द्वार — महाप्रवेश गोपुरम', sub: 'बंसी पहाड़पुर सैंडस्टोन • नक्काशीदार मेहराब', specNum: '54 FT', specTxt: 'तोरण चौड़ाई' },
  { id: 'south', cat: 'shikhara', image: MEDIA.southView, tag: 'दक्षिण पार्श्व', title: 'अष्टदल कमल सरोवर एवं दक्षिण मंडप', sub: 'अमृत कुंड प्रदक्षिणा पथ • पाषाण नक्काशी', specNum: '8 PETAL', specTxt: 'अष्टदल कमल' },
  { id: 'aerial', cat: 'campus', image: MEDIA.aerialCampus, tag: 'विहंगम दृश्य', title: 'हिसार तीर्थ परिसर — मास्टर प्लान', sub: '51 एकड़ संपूर्ण संकुल • गुरुकुल व गौशाला', specNum: '51 ACRE', specTxt: 'कुल क्षेत्रफल' },
  { id: 'twilight', cat: 'twilight', image: MEDIA.twilightView, tag: 'संध्या आरती', title: 'संध्या वेला गोधूलि दर्शन', sub: 'स्वर्णिम दीपमाला • महाआरती प्रांगण', specNum: '1,008', specTxt: 'दीप प्रज्वलन' },
  { id: 'gopuram', cat: 'entrance', image: MEDIA.gopuram, tag: 'गोपुरम', title: 'भव्य द्वार गोपुरम एवं स्वागत द्वार', sub: 'उत्तर भारतीय नागर प्रवेश शैली', specNum: '72 FT', specTxt: 'द्वार ऊंचाई' },
  { id: 'fountain', cat: 'entrance', image: MEDIA.fountain, tag: 'प्रवेश फव्वारा', title: 'दिव्य जल फव्वारा एवं हरित उद्यान', sub: 'प्रवेश पथ • वैदिक वाटिका परिसर', specNum: '12 JET', specTxt: 'जल फव्वारे' },
  { id: 'corridor', cat: 'shikhara', image: MEDIA.corridor, tag: 'प्रदक्षिणा पथ', title: 'भव्य स्तम्भ गलियारा एवं परिक्रमा मार्ग', sub: '108 उत्कीर्ण पाषाण स्तम्भ', specNum: '108', specTxt: 'पाषाण स्तम्भ' },
  { id: 'gurukul', cat: 'campus', image: MEDIA.gurukul, tag: 'गुरुकुल', title: 'वैदिक गुरुकुल एवं ऋषि आवास', sub: 'वेद पाठी बटुकों का आवासीय प्रांगण', specNum: '250+', specTxt: 'विद्यार्थी क्षमता' },
  { id: 'gaushala', cat: 'campus', image: MEDIA.gaushala, tag: 'गौशाला', title: 'सुरभि कामधेनु गौशाला परिसर', sub: 'देसी गोवंश संरक्षण एवं संवर्धन', specNum: '500+', specTxt: 'गोवंश क्षमता' },
  { id: 'north', cat: 'shikhara', image: MEDIA.northView, tag: 'उत्तर दृश्य', title: 'उत्तर पार्श्व एवं सभा मंडप', sub: '1,500 श्रद्धालु क्षमता का विशाल मंडप', specNum: '1,500', specTxt: 'मंडप क्षमता' },
  { id: 'yagya', cat: 'campus', image: MEDIA.yagyashala, tag: 'यज्ञशाला', title: 'द्वादश कुण्डीय महायज्ञशाला', sub: 'अखंड वैदिक हवन एवं आहुति संकुल', specNum: '12 KUND', specTxt: 'यज्ञ कुण्ड' },
];

export const ZONES: MasterplanZone[] = [
  { id: 'panchdev-mandir', num: 1, title: 'पंचदेव श्रीराम मुख्य मंदिर', titleEn: 'PANCHDEV MANDIR (SANCTUM)', area: '12,650 SQFT', category: 'mandir', desc: 'उत्तर भारतीय नागर शैली में भव्य गुलाबी बलुआ पत्थर से निर्मित गर्भगृह, रंगमंडप एवं नृत्यमंडप। यहां प्रभु श्रीराम सहित पंचदेवों की दिव्य प्रतिष्ठा होगी।', image: MEDIA.frontMain, coordX: 26, coordY: 50 },
  { id: 'water-body', num: 2, title: 'अष्टदल कमल अमृत कुण्ड', titleEn: 'OCTAGONAL LOTUS KUND', area: '7,100 SQFT', category: 'nature', desc: 'मंदिर प्रांगण के केंद्र में स्थित दिव्य अष्टकोणीय कमल जलकुंड एवं संगीतमय फव्वारे, जो वातावरण में शांति, दिव्यता और शीतलता का संचार करते हैं।', image: MEDIA.southView, coordX: 48, coordY: 50 },
  { id: 'toran-dwar', num: 3, title: 'भव्य तोरण द्वार एवं गोपुरम', titleEn: 'GRAND TORAN DWAR', area: '1,600 SQFT', category: 'mandir', desc: 'पारंपरिक भारतीय स्थापत्य कला से सुसज्जित तोरण द्वार, जो मंगल, समृद्धि और संरक्षण का प्रतीक है। गजराज प्रतिमाओं और वैदिक नक्काशी से अलंकृत।', image: MEDIA.toranDwar, coordX: 94, coordY: 50 },
  { id: 'yagyashala', num: 4, title: 'अग्निहोत्र यज्ञशाला', titleEn: 'SACRED YAGYASHALA', area: '2,400 SQFT', category: 'vedic', desc: 'वैदिक विधि-विधान से दैनिक अग्निहोत्र, महारुद्र एवं विष्णु महायज्ञों हेतु निर्मित शास्त्रोक्त वेदी युक्त पवित्र यज्ञशाला।', image: MEDIA.yagyashala, coordX: 50, coordY: 22 },
  { id: 'satsang-bhawan', num: 5, title: 'सत्संग एवं प्रवचन भवन', titleEn: 'SATSANG BHAWAN', area: '9,145 SQFT', category: 'vedic', desc: 'हजारों श्रद्धालुओं के बैठने की क्षमता वाला विशाल सभागार, जहां संतों-विद्वानों द्वारा रामायण, गीता एवं वेदान्त का नित्य रसपान कराया जाएगा।', image: MEDIA.twilightView, coordX: 30, coordY: 22 },
  { id: 'gurukul', num: 6, title: 'वैदिक गुरुकुलम् एवं ग्रंथालय', titleEn: 'VEDIC GURUKUL', area: '2,894 SQFT', category: 'vedic', desc: 'बालकों को संस्कृत, वेद, व्याकरण, ज्योतिष एवं आधुनिक विज्ञान की नि:शुल्क शिक्षा। दुर्लभ पांडुलिपियों व सनातन ग्रंथों से समृद्ध ग्रंथालय।', image: MEDIA.gurukul, coordX: 32, coordY: 82 },
  { id: 'gaushala', num: 7, title: 'सुरभि दिव्य गौशाला', titleEn: 'SURABHI GAUSHALA', area: '2,490 SQFT', category: 'nature', desc: 'देशी भारतीय गिर व साहीवाल गायों के संवर्धन, सेवा और चिकित्सा हेतु आधुनिक एवं स्वच्छ गौशाला परिसर। नित्य गौ-ग्रास एवं पूजन की व्यवस्था।', image: MEDIA.gaushala, coordX: 50, coordY: 82 },
  { id: 'bhojnalay', num: 8, title: 'माँ अन्नपूर्णा भोजनालय', titleEn: 'ANNAKSHETRA BHOJNALAY', area: '2,430 SQFT', category: 'utility', desc: 'समस्त तीर्थयात्रियों, साधु-संतों एवं भक्तों के लिए प्रातः से रात्रि तक अनवरत शुद्ध सात्विक प्रसाद वितरण की नि:शुल्क व्यवस्था।', image: MEDIA.siteComplex, coordX: 68, coordY: 78 },
  { id: 'navgrah-vatika', num: 9, title: 'नवग्रह वाटिका व औषधि उद्यान', titleEn: 'NAVGRAH VATIKA', area: '1,864 SQFT', category: 'nature', desc: 'नवग्रहों से संबंधित पवित्र वृक्षों (पीपल, शमी, मदार, पलाश आदि) एवं दुर्लभ आयुर्वेदिक औषधियों से सुसज्जित शांत ध्यान वाटिका।', image: MEDIA.southView, coordX: 68, coordY: 24 },
  { id: 'grand-corridor', num: 10, title: 'परिसर पावन वीथिका', titleEn: 'GRAND CORRIDOR', area: 'All Complex', category: 'mandir', desc: 'नागर स्तंभों से सुसज्जित छायादार भव्य गलियारा जो मंदिर, गुरुकुल, गौशाला और भोजनालय को आपस में जोड़ता है।', image: MEDIA.corridor, coordX: 26, coordY: 68 },
];

export const CAUSES: SevaCause[] = [
  { id: 'shila-seva', name: 'मंदिर निर्माण शिला सेवा', nameEn: 'Mandir Construction Shila Seva', desc: 'गुलाबी बलुआ पत्थर की नक्काशीदार शिला पर परिवार नाम का अंकन।', descEn: 'Family name inscription on hand-carved pink sandstone.', amounts: [5100, 11000, 21000, 51000], defaultAmount: 11000 },
  { id: 'gauseva', name: 'सुरभि गौ-ग्रास एवं सेवा', nameEn: 'Surabhi Gau-Seva & Fodder', desc: 'देशी गायों हेतु नित्य हरा चारा, गुड़ एवं आयुर्वेदिक चिकित्सा।', descEn: 'Daily green fodder, jaggery, and care for indigenous cows.', amounts: [1100, 2100, 5100, 11000], defaultAmount: 2100 },
  { id: 'annakshetra', name: 'नित्य अन्नक्षेत्र महाप्रसाद सेवा', nameEn: 'Daily Annakshetra Mahaprasad', desc: 'तीर्थयात्रियों व साधु-संतों को अनवरत सात्विक भोजन प्रसादी।', descEn: 'Continuous sattvic meals for pilgrims and visiting saints.', amounts: [1100, 3100, 5100, 15000], defaultAmount: 3100 },
  { id: 'gurukul', name: 'वैदिक गुरुकुल छात्र शिक्षा दान', nameEn: 'Vedic Gurukul Education Fund', desc: 'वेदपाठी ब्रह्मचारियों की निःशुल्क शिक्षा, आवास व भोजन।', descEn: 'Free residential education, lodging, and food for Vedic scholars.', amounts: [2100, 5100, 11000, 25000], defaultAmount: 5100 },
  { id: 'aarti-yagya', name: 'दैनिक मंगला आरती व यज्ञ सेवा', nameEn: 'Daily Mangala Aarti & Yagya', desc: 'भगवान विष्णु के 24 अवतारों के सम्मुख परिवार नाम से आरती।', descEn: 'Daily aarti and agnihotra sankalp in your family’s name.', amounts: [501, 1100, 2100, 5100], defaultAmount: 1100 },
];

export const AMOUNTS = [1100, 2100, 5100, 11000, 21000, 51000];

export const AARTI_SCHEDULE = [
  { label: 'प्रातः मंगला', labelEn: 'Mangala Aarti', time: '05:30 AM' },
  { label: 'मध्याह्न भोग', labelEn: 'Madhyahna Bhog', time: '12:15 PM' },
  { label: 'संध्या आरती', labelEn: 'Sandhya Aarti', time: '06:45 PM' },
  { label: 'शयन आरती', labelEn: 'Shayan Aarti', time: '08:30 PM' },
];

export const GURU_LIST = [
  { name: 'जगद्गुरु शंकराचार्य जी', title: 'स्वामी अविमुक्तेश्वरानंद सरस्वती जी', role: 'उत्तर आम्नाय ज्योतिर्मठ पीठाधीश्वर', image: MEDIA.saintShankaracharya },
  { name: 'पावन सिंहासन दर्शन', title: 'धर्मसम्राट परंपरा', role: 'अद्वैत वेदान्त पीठ', image: MEDIA.saintThrone },
  { name: 'दिव्य प्रभामण्डल', title: 'आशीर्वाद एवं संकल्प', role: 'हरियाणा परिक्रमा प्रणेता', image: MEDIA.saintHalo },
  { name: 'बाबा जगदीशानन्द जी', title: 'मुख्य संयोजक', role: 'परिक्रमा प्रभारी संयोजक', image: MEDIA.saintBaba },
  { name: 'अखण्ड गुरु परंपरा', title: 'आदि शंकराचार्य परम्परा', role: 'चार धाम आम्नाय पीठ', image: MEDIA.saintParampara },
];

export const SPIRITUAL_ARTICLES: SpiritualArticle[] = [
  {
    id: 'ram-maryada',
    title: 'श्री राम: मर्यादा पुरुषोत्तम के जीवन से जुड़ी 7 अनमोल शिक्षाएँ',
    author: 'पूज्य ज्योतिर्मठ विद्वत्परिषद',
    date: 'अश्विन शुक्ल, 2026',
    readTime: '5 मिनट पठन',
    category: 'सनातन जीवन मूल्य',
    image: MEDIA.frontMain,
    snippet: 'भगवान राम का चरित्र केवल कथा नहीं अपितु मानव जीवन को मर्यादा, सत्य और समभाव से जीने का कालजयी दर्शन है।',
    paragraphs: [
      'सत्य एवं वचन का पालन: रघुकुल रीति सदा चलि आई, प्राण जाहुं बरु बचनु न जाई। श्रीराम ने पिता के वचन की रक्षा हेतु राजपाट त्यागकर चौदह वर्ष का वनवास सहर्ष स्वीकार किया।',
      'सर्वसमावेशी समभाव: माता शबरी के जूठे बेर प्रेमपूर्वक स्वीकार करना और निषादराज गुह को गले लगाना यह सिद्ध करता है कि प्रभु के दरबार में केवल भक्ति और प्रेम का स्थान है।',
      'प्रजा के प्रति अटूट निष्ठा: रामराज्य की परिकल्पना ही यही है कि जहाँ प्रत्येक नागरिक सुखी, शिक्षित और निर्भय रहे।',
    ],
  },
  {
    id: 'yagya-havan',
    title: 'यज्ञ और हवन: वैदिक दृष्टि से अग्नि अनुष्ठान का महत्व',
    author: 'आचार्य वेदपाठी, ज्योतिर्मठ',
    date: 'कार्तिक मास, 2026',
    readTime: '4 मिनट पठन',
    category: 'वैदिक विज्ञान',
    image: MEDIA.yagyashala,
    snippet: 'अग्निहोत्र केवल कर्मकांड नहीं, यह ब्रह्मांडीय ऊर्जा के साथ आत्मा का सामंजस्य और पर्यावरण की परम शुद्धि का विज्ञान है।',
    paragraphs: [
      "वैदिक सनातन धर्म में 'अग्निमुखो वै देवाः' कहा गया है — अर्थात् अग्नि समस्त देवताओं का मुख है। श्रद्धापूर्वक समर्पित आहुति सूक्ष्म रूप धारण कर संपूर्ण वातावरण को पुष्ट करती है।",
      'यज्ञशाला में देशी गाय के घृत, नवग्रह समिधाओं, गुग्गुल, कर्पूर एवं औषधीय जड़ी-बूटियों की आहुति देने से वातावरण शुद्ध होता है और प्राणवायु का संचार बढ़ता है।',
    ],
  },
  {
    id: 'temple-vastu',
    title: 'मंदिरों की वास्तुकला: नागर शैली में छुपा ब्रह्मांडीय संतुलन',
    author: 'लोलार्क एसोसिएट्स, काशी',
    date: 'भाद्रपद मास, 2026',
    readTime: '6 मिनट पठन',
    category: 'स्थापत्य कला',
    image: MEDIA.aerialCampus,
    snippet: 'नागर शैली के शिखर, मंडप और गर्भगृह का ज्यामितीय अनुपात मानव शरीर और प्रकृति के सामंजस्य का दर्पण है।',
    paragraphs: [
      "भारतीय मंदिर केवल ईंट-पत्थर का ढाँचा नहीं, अपितु 'वास्तुपुरुष मंडल' पर आधारित जीवंत सांस्कृतिक और आध्यात्मिक केंद्र हैं।",
      'हिसार स्थित पंचदेव श्रीराम मंदिर का निर्माण उत्तर भारतीय नागर वास्तुशैली के अनुरूप गुलाबी बलुआ पत्थर से किया जा रहा है। इसका उत्तुंग शिखर मानवीय चेतना को ऊपर उठाने का प्रतीक है।',
    ],
  },
  {
    id: 'shankaracharya-parampara',
    title: 'आदिशंकराचार्य एवं उत्तराम्नाय ज्योतिर्मठ की पावन परंपरा',
    author: 'श्रीविद्या मठ, काशी',
    date: 'वैशाख मास, 2026',
    readTime: '5 मिनट पठन',
    category: 'धर्म परंपरा',
    image: MEDIA.saintParampara,
    snippet: 'भगवान नारायण से आरंभ होकर पूज्यपाद स्वामिश्रीः अविमुक्तेश्वरानन्दः सरस्वती जी तक प्रवाहित अखंड वैदिक ज्ञान परंपरा।',
    paragraphs: [
      'भगवान आद्य शंकराचार्य जी ने भारत को एकता के सूत्र में बाँधने हेतु चारों दिशाओं में चार धर्मपीठों की स्थापना की — उत्तर में ज्योतिर्मठ, दक्षिण में शृंगेरी, पूर्व में गोवर्धन और पश्चिम में द्वारका।',
      'उत्तराम्नाय ज्योतिर्मठ बदरिकाश्रम के वर्तमान पीठाधीश्वर के पावन मार्गदर्शन में हरियाणा के 22 जिलों व चंडीगढ़ में यह 24 अवतार धाम प्रकल्प संचालित हो रहा है।',
    ],
  },
];
