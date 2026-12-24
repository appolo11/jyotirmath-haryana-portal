export type Lang = 'hi' | 'en';

export interface AvatarDham {
  id: number;
  name: string;
  district: string;
  yuga: string;
  progress: number;
  shloka: string;
  katha: string;
}

export interface MasterplanZone {
  id: number;
  title: string;
  badge: string;
  area: string;
  sub: string;
  desc: string;
  highlights: string[];
  x: number;
  y: number;
}

export interface SevaCause {
  name: string;
  desc: string;
}

export interface BackendLogEntry {
  time: string;
  method: string;
  endpoint: string;
  status: number;
  payload: unknown;
  extra: string;
}

export interface OrderRecord {
  receiptNo: string;
  date: string;
  name: string;
  pan: string;
  cause: string;
  method: string;
  orderId: string;
  payId: string;
  amount: number;
  status: 'CAPTURED' | 'FAILED' | 'PENDING';
}

export const I18N = {
  hi: {
    brand_sub: 'ज्योतिर्मठ संस्थान • हरियाणा',
    brand_title: 'हरियाणा परिक्रमा सह 24 अवतार दर्शन',
    nav_3d_walk: '3D परिक्रमा',
    nav_avatars: '24 अवतार धाम',
    nav_temple_3d: 'मंदिर 3D',
    nav_hisar: 'हिसार प्लान',
    nav_virtual: 'वर्चुअल दर्शन',
    nav_map: 'परिक्रमा नक्शा',
    nav_guru: 'संत परंपरा',
    nav_seva: 'सेवादान 80G',
    nav_cta: 'सेवादान दें',
    hero_cta_1: '🏛️ प्रथम चरण: हिसार धाम',
    hero_cta_2: '📜 समस्त 24 धाम सूची',
    hero_cta_3: '🔔 वर्चुअल आरती एवं दर्शन',
    stat_1: 'पवित्र अवतार धाम',
    stat_2: 'परिक्रमा परिपथ',
    stat_3: 'जिले एवं राजधानी',
    stat_4: '80G आयकर छूट',
    sec_avatars_sub:
      'हरियाणा के प्रत्येक जिले में भगवान विष्णु के 24 पावन धाम स्थापित किए जा रहे हैं। किसी भी धाम पर क्लिक कर संस्कृत श्लोक, पौराणिक कथा, निर्माण प्रगति एवं शिला सेवादान देखें।',
  },
  en: {
    brand_sub: 'JYOTIRMATH SANSTHAN • HARYANA',
    brand_title: 'Haryana Parikrama & 24 Avatar Darshan',
    nav_3d_walk: '3D Walk',
    nav_avatars: '24 Avatars',
    nav_temple_3d: 'Temple 3D',
    nav_hisar: 'Hisar Plan',
    nav_virtual: 'Virtual Aarti',
    nav_map: 'Route Map',
    nav_guru: 'Guru Parampara',
    nav_seva: 'Donate 80G',
    nav_cta: 'Offer Seva',
    hero_cta_1: '🏛️ Phase 1: Hisar Dham',
    hero_cta_2: '📜 All 24 Dhams',
    hero_cta_3: '🔔 Virtual Aarti & Darshan',
    stat_1: 'Sacred Avatar Dhams',
    stat_2: 'Parikrama Corridor',
    stat_3: 'Districts & Capital',
    stat_4: '80G Tax Exemption',
    sec_avatars_sub:
      'Click any Dham card to view its Sanskrit Shloka, Katha summary, construction milestone, and offer Shila Seva.',
  },
} as const;

export const AVATARS: AvatarDham[] = [
  { id: 1, name: 'सनकादि', district: 'चंडीगढ़', yuga: 'सत्य युग', progress: 44, shloka: 'सनत्कुमारः सनकः सनन्दश्च सनातनः। ज्ञानयोगप्रदातारः पातु नः सर्वदा विभो॥', katha: 'ब्रह्मा जी के मानस पुत्र चार कुमार, जिन्होंने सृष्टि के आदि में ज्ञान एवं भक्ति योग का उपदेश दिया।' },
  { id: 2, name: 'वराह', district: 'पंचकुला', yuga: 'सत्य युग', progress: 58, shloka: 'वराहरूपिणे तुभ्यं धरणीधारणाय च। नमः श्रीविष्णवे नित्यं यज्ञमूर्तये नमः॥', katha: 'हिरण्याक्ष से पृथ्वी का उद्धार कर रसातल से धरती को पुनः स्थापित करने वाले श्रीहरि का दिव्य अवतार।' },
  { id: 3, name: 'नारद', district: 'अंबाला', yuga: 'सत्य युग', progress: 38, shloka: 'नारायणप्रियं शान्तं वीणापाणिं तपोधनम्। देवर्षिं नारदं वन्दे भक्तिमार्गप्रदर्शकम्॥', katha: 'देवर्षि नारद, जो निरंतर नारायण नाम संकीर्तन द्वारा समस्त लोकों में भक्ति का प्रसार करते हैं।' },
  { id: 4, name: 'नर-नारायण', district: 'यमुनानगर', yuga: 'सत्य युग', progress: 46, shloka: 'नारायणं नमस्कृत्य नरं चैव नरोत्तमम्। देवीं सरस्वतीं व्यासं ततो जयमुदीरयेत्॥', katha: 'बद्रीकाश्रम में अखंड तपस्यारत ऋषि युगल, जो धर्म एवं मानव कल्याण के आदर्श हैं।' },
  { id: 5, name: 'कपिल', district: 'करनाल', yuga: 'सत्य युग', progress: 42, shloka: 'सांख्ययोगप्रवक्तारं देवहूतिसुतं प्रभुम्। कपिलं मुनिशार्दूलं प्रणमामि मुहुर्मुहुः॥', katha: 'माता देवहूति को सांख्य दर्शन एवं मोक्ष मार्ग का उपदेश देने वाले महर्षि कपिल।' },
  { id: 6, name: 'दत्तात्रेय', district: 'कैथल', yuga: 'सत्य युग', progress: 50, shloka: 'दिगम्बरं भस्मविलेपिताङ्गं त्रिशूलडमरुधरं दयालुम्। श्रीदत्तदेवं शरणं प्रपद्ये॥', katha: 'अत्रि मुनि व माता अनसूया के पुत्र, ब्रह्मा-विष्णु-महेश के समन्वित गुरु अवतार।' },
  { id: 7, name: 'यज्ञ', district: 'जींद', yuga: 'सत्य युग', progress: 35, shloka: 'यज्ञेश्वराय यज्ञाय यज्ञसंरक्षणाय च। नमो भगवते तुभ्यं श्रीहरये परात्मने॥', katha: 'स्वायम्भुव मन्वन्तर में देवताओं व यज्ञ परंपरा की रक्षा करने वाले यज्ञ पुरुष।' },
  { id: 8, name: 'ऋषभदेव', district: 'पानीपत', yuga: 'सत्य युग', progress: 39, shloka: 'ऋषभं धर्मसंस्थापं योगिनां परमं गुरुम्। प्रणमामि महात्मानं नाभिपुत्रं जगद्गुरुम्॥', katha: 'योग, वैराग्य एवं सदाचार का आदर्श प्रस्तुत करने वाले भगवान ऋषभदेव।' },
  { id: 9, name: 'पृथु', district: 'सोनीपत', yuga: 'सत्य युग', progress: 45, shloka: 'पृथुं राजर्षिशार्दूलं प्रजापालनतत्परम्। धरणीदोहनं विष्णुं नमामि करुणानिधिम्॥', katha: 'आदि चक्रवर्ती सम्राट जिन्होंने पृथ्वी को समतल कर कृषि व समृद्धि का आरंभ किया।' },
  { id: 10, name: 'मत्स्य', district: 'रोहतक', yuga: 'सत्य युग', progress: 41, shloka: 'वेदोद्धारणकर्तारं प्रलयार्णवतारकम्। मत्स्यावतारिणं विष्णुं वन्देऽहं जगदीश्वरम्॥', katha: 'महाप्रलय में वेदों एवं सप्तर्षियों की रक्षा करने वाले प्रथम महावतार।' },
  { id: 11, name: 'कूर्म', district: 'झज्जर', yuga: 'सत्य युग', progress: 48, shloka: 'मन्दराचलधारिणं समुद्रमथनप्रियम्। कूर्मरूपधरं देवं प्रणमामि जनार्दनम्॥', katha: 'समुद्र मंथन के समय मंदराचल पर्वत को अपनी पीठ पर धारण करने वाले श्रीहरि।' },
  { id: 12, name: 'धन्वंतरि', district: 'भिवानी', yuga: 'सत्य युग', progress: 52, shloka: 'ॐ नमो भगवते महासुदर्शनाय वासुदेवाय धन्वन्तरये अमृतकलशहस्ताय॥', katha: 'अमृत कलश लेकर प्रकट हुए आयुर्वेद एवं आरोग्य के अधिष्ठाता देव।' },
  { id: 13, name: 'मोहिनी', district: 'चरखी दादरी', yuga: 'सत्य युग', progress: 34, shloka: 'अमृतं देवसङ्घेभ्यो दत्तवत्यै नमो नमः। विष्णुमायास्वरूपायै मोहिन्यै ते नमो नमः॥', katha: 'देवताओं को अमृत पान कराकर धर्म की विजय सुनिश्चित करने वाला दिव्य स्वरूप।' },
  { id: 14, name: 'नरसिंह', district: 'महेंद्रगढ़', yuga: 'सत्य युग', progress: 64, shloka: 'उग्रं वीरं महाविष्णुं ज्वलन्तं सर्वतोमुखम्। नृसिंहं भीषणं भद्रं मृत्युमृत्युं नमाम्यहम्॥', katha: 'भक्त प्रह्लाद की रक्षा हेतु स्तंभ से प्रकट हुए भगवान नरसिंह।' },
  { id: 15, name: 'वामन', district: 'कुरुक्षेत्र', yuga: 'त्रेता युग', progress: 68, shloka: 'त्रिविक्रमं महात्मानं बलिदर्पविनाशनम्। वामनं कमलाकान्तं प्रणमामि सदा हरिम्॥', katha: 'तीन पग में त्रिलोक नापकर राजा बलि का उद्धार करने वाले त्रिविक्रम भगवान।' },
  { id: 16, name: 'परशुराम', district: 'रेवाड़ी', yuga: 'त्रेता युग', progress: 49, shloka: 'जमदग्निसुतं वीरं परशुं धारयन्तम्। धर्मसंस्थापकं रामं भार्गवं प्रणमाम्यहम्॥', katha: 'अधर्म के विनाश एवं सनातन धर्म की रक्षा हेतु चिरंजीवी भार्गव अवतार।' },
  { id: 17, name: 'वेदव्यास', district: 'फतेहाबाद', yuga: 'द्वापर युग', progress: 43, shloka: 'व्यासाय विष्णुरूपाय व्यासरूपाय विष्णवे। नमो वै ब्रह्मनिधये वासिष्ठाय नमो नमः॥', katha: 'वेदों का विभाजन एवं महाभारत-पुराणों की रचना करने वाले महर्षि कृष्णद्वैपायन।' },
  { id: 18, name: 'राम', district: 'हिसार (सरसाना)', yuga: 'त्रेता युग', progress: 84, shloka: 'रामाय रामभद्राय रामचन्द्राय वेधसे। रघुनाथाय नाथाय सीतायाः पतये नमः॥', katha: 'मर्यादा पुरुषोत्तम श्रीराम — हिसार में 51 एकड़ पंचदेव श्रीराम मंदिर प्रथम चरण।' },
  { id: 19, name: 'बलराम', district: 'सिरसा', yuga: 'द्वापर युग', progress: 40, shloka: 'हलधरं महावीर्यं रेवतीरमणं प्रभुम्। बलरामं महाबाहुं प्रणमामि मुहुर्मुहुः॥', katha: 'शेषनाग के अवतार, कृषि एवं बल के प्रतीक भगवान हलधर बलराम।' },
  { id: 20, name: 'कृष्ण', district: 'कुरुक्षेत्र / पलवल', yuga: 'द्वापर युग', progress: 76, shloka: 'वसुदेवसुतं देवं कंसचाणूरमर्दनम्। देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम्॥', katha: 'कुरुक्षेत्र की पावन भूमि पर श्रीमद्भगवद्गीता का अमर उपदेश देने वाले योगेश्वर श्रीकृष्ण।' },
  { id: 21, name: 'बुद्ध', district: 'फरीदाबाद', yuga: 'कलि युग', progress: 38, shloka: 'करुणामूर्तिं शान्तं च अहिंसाधर्मदेशकम्। बुद्धरूपधरं विष्णुं प्रणमामि सदा हरिम्॥', katha: 'करुणा, शांति एवं अहिंसा का दिव्य संदेश देने वाला अवतार।' },
  { id: 22, name: 'कल्कि', district: 'गुरुग्राम', yuga: 'कलि युग', progress: 54, shloka: 'कलिदोषविनाशाय धर्मसंस्थापनाय च। कल्किस्वरूपिणे तुभ्यं नमो भगवते हरे॥', katha: 'कलियुग के अंत में धर्म की पुनः स्थापना करने वाले भावी अवतार।' },
  { id: 23, name: 'हंस', district: 'नूंह', yuga: 'सत्य युग', progress: 36, shloka: 'हंसरूपधरं देवं तत्वज्ञानप्रदायकम्। नीरक्षीरविवेकज्ञं प्रणमामि जनार्दनम्॥', katha: 'विवेक एवं आत्मज्ञान का उपदेश देने वाले भगवान हंस।' },
  { id: 24, name: 'हयग्रीव', district: 'कुरुक्षेत्र', yuga: 'सत्य युग', progress: 47, shloka: 'ज्ञानानन्दमयं देवं निर्मलस्फटिकाकृतिम्। आधारं सर्वविद्यानां हयग्रीवमुपास्महे॥', katha: 'समस्त विद्याओं एवं वेद ज्ञान के संरक्षक भगवान हयग्रीव।' },
];

export const FEATURED_IDS = [1, 2, 14, 15, 18, 20];

export const YUGA_FILTERS = [
  { key: 'ALL', label: 'सभी (24)' },
  { key: 'सत्य युग', label: 'सत्य युग' },
  { key: 'त्रेता युग', label: 'त्रेता युग' },
  { key: 'द्वापर युग', label: 'द्वापर युग' },
  { key: 'कलि युग', label: 'कलि युग' },
];

export const ZONES: MasterplanZone[] = [
  { id: 1, title: 'पंचदेव श्रीराम मुख्य मंदिर', badge: 'MANDIR SANCTUM', area: '12,650 SQFT', sub: 'PANCHDEV MANDIR • 161 FT SHIKHARA', desc: 'उत्तर भारतीय नागर शैली में गुलाबी बलुआ पत्थर से निर्मित गर्भगृह, रंगमंडप एवं नृत्यमंडप।', highlights: ['161 फीट ऊँचा नक्काशीदार मुख्य शिखर', 'लोलार्क एसोसिएट्स, काशी द्वारा वास्तु डिज़ाइन', 'बिना लोहे के पारंपरिक शिला-बंधन निर्माण'], x: 177, y: 195 },
  { id: 2, title: 'अष्टदल कमल अमृत कुण्ड', badge: 'AMRIT KUND', area: '8,400 SQFT', sub: 'ASHTADAL KAMAL SAROVAR', desc: 'आठ पंखुड़ियों वाले कमल आकार का पावन जल कुण्ड, जहाँ नित्य संध्या आरती व दीपदान होगा।', highlights: ['प्राकृतिक जल संचयन एवं शुद्धिकरण', 'चारों ओर परिक्रमा घाट'], x: 350, y: 200 },
  { id: 3, title: 'भव्य तोरण द्वार एवं गोपुरम', badge: 'EAST GOPURAM', area: '5,200 SQFT', sub: 'GRAND TORAN DWAR', desc: 'पूर्वाभिमुख स्वागत द्वार जिस पर 24 अवतारों की कलात्मक शिल्प आकृतियाँ उत्कीर्ण होंगी।', highlights: ['सुगम प्रवेश एवं यात्री स्वागत कक्ष', 'विशाल पार्किंग व्यवस्था'], x: 554, y: 200 },
  { id: 4, title: 'अग्निहोत्र यज्ञशाला', badge: 'VEDIC YAGYA', area: '4,800 SQFT', sub: 'AGNIHOTRA YAGYASHALA', desc: 'नित्य वैदिक मंत्रोच्चार एवं विश्व कल्याण हेतु 24 हवन कुण्डों से युक्त यज्ञ मंडप।', highlights: ['नित्य अग्निहोत्र व हवन सेवा', 'वास्तु-सम्मत ईशान कोण स्थापना'], x: 432, y: 80 },
  { id: 5, title: 'सत्संग एवं प्रवचन भवन', badge: 'SATSANG HALL', area: '15,000 SQFT', sub: 'SATSANG & KATHA BHAVAN', desc: 'पूज्य संतों के प्रवचन, श्रीमद्भागवत कथा एवं आध्यात्मिक संगोष्ठियों हेतु विशाल सभागार।', highlights: ['3,000+ श्रद्धालुओं की क्षमता', 'आधुनिक ध्वनि एवं लाइव प्रसारण'], x: 187, y: 80 },
  { id: 6, title: 'वैदिक गुरुकुलम् एवं ग्रंथालय', badge: 'GURUKULAM', area: '18,500 SQFT', sub: 'VEDIC GURUKULAM & LIBRARY', desc: 'वेदपाठी ब्रह्मचारियों के लिए निःशुल्क आवासीय शिक्षा, संस्कृत, वेद-वेदांग एवं ग्रंथालय।', highlights: ['निःशुल्क शिक्षा, आवास व सात्विक भोजन', 'दुर्लभ पांडुलिपियों का संग्रह'], x: 190, y: 322 },
  { id: 7, title: 'सुरभि गौशाला एवं नित्य अन्नक्षेत्र', badge: 'GAUSEVA & PRASAD', area: '22,000 SQFT', sub: 'SURABHI GAUSHALA & ANNAKSHETRA', desc: 'देशी गौवंश संरक्षण, आयुर्वेदिक चिकित्सा तथा तीर्थयात्रियों हेतु अनवरत सात्विक महाप्रसाद।', highlights: ['नित्य अन्नक्षेत्र महाप्रसाद वितरण', 'देशी गायों हेतु हरा चारा व चिकित्सा'], x: 437, y: 322 },
];

export const CAUSES: SevaCause[] = [
  { name: 'मंदिर निर्माण शिला सेवा', desc: 'गुलाबी बलुआ पत्थर की नक्काशीदार शिला पर परिवार नाम का अंकन।' },
  { name: 'सुरभि गौ-ग्रास एवं सेवा', desc: 'देशी गायों हेतु नित्य हरा चारा, गुड़ एवं आयुर्वेदिक चिकित्सा।' },
  { name: 'नित्य अन्नक्षेत्र महाप्रसाद सेवा', desc: 'तीर्थयात्रियों व साधु-संतों को अनवरत सात्विक भोजन प्रसादी।' },
  { name: 'वैदिक गुरुकुल छात्र शिक्षा दान', desc: 'वेदपाठी ब्रह्मचारियों की निःशुल्क शिक्षा, आवास व भोजन।' },
  { name: 'दैनिक मंगला आरती व यज्ञ सेवा', desc: 'भगवान विष्णु के 24 अवतारों के सम्मुख परिवार नाम से आरती।' },
];

export const AMOUNTS = [1100, 2100, 5100, 11000, 21000, 51000];

export const AARTI_SCHEDULE = [
  { label: 'प्रातः मंगला', time: '05:30 AM' },
  { label: 'मध्याह्न भोग', time: '12:15 PM' },
  { label: 'संध्या आरती', time: '06:45 PM' },
  { label: 'शयन आरती', time: '08:30 PM' },
];

export const MAP_NODES = [
  { title: 'चंडीगढ़ / पंचकुला', desc: 'सनकादि एवं वराह अवतार धाम • उत्तर हरियाणा प्रवेश द्वार', cx: 175, cy: 45, r: 7, fill: '#3B140C', tx: 186, ty: 49, label: 'चंडीगढ़ / पंचकुला', fontSize: 11, fontWeight: 800, strokeW: 2 },
  { title: 'कुरुक्षेत्र', desc: 'वामन, कृष्ण एवं हयग्रीव अवतार धाम • धर्मक्षेत्र', cx: 206, cy: 108, r: 7, fill: '#3B140C', tx: 217, ty: 112, label: 'कुरुक्षेत्र', fontSize: 11, fontWeight: 800, strokeW: 2 },
  { title: 'हिसार (सरसाना)', desc: 'प्रथम चरण: 51 एकड़ पंचदेव श्रीराम मंदिर परिसर', cx: 106, cy: 186, r: 10, fill: '#B84718', tx: 48, ty: 210, label: 'हिसार (प्रथम चरण)', fontSize: 11, fontWeight: 800, strokeW: 2.5 },
  { title: 'रोहतक', desc: 'मत्स्य अवतार धाम • मध्य हरियाणा केंद्र', cx: 165, cy: 212, r: 6, fill: '#3B140C', tx: 175, ty: 216, label: 'रोहतक', fontSize: 10, fontWeight: 700, strokeW: 2 },
  { title: 'गुरुग्राम / फरीदाबाद', desc: 'कल्कि एवं बुद्ध अवतार धाम • एनसीआर द्वार', cx: 222, cy: 245, r: 7, fill: '#3B140C', tx: 232, ty: 249, label: 'गुरुग्राम', fontSize: 10, fontWeight: 800, strokeW: 2 },
  { title: 'महेंद्रगढ़', desc: 'नरसिंह अवतार धाम • दक्षिण हरियाणा', cx: 168, cy: 292, r: 7, fill: '#3B140C', tx: 179, ty: 296, label: 'महेंद्रगढ़', fontSize: 10, fontWeight: 800, strokeW: 2 },
];

export const GURU_LIST = [
  { emoji: '🕉️', name: 'जगद्गुरु शंकराचार्य जी', role: 'स्वामी अविमुक्तेश्वरानन्द सरस्वती जी', desc: 'उत्तर आम्नाय ज्योतिर्मठ पीठाधीश्वर' },
  { emoji: '🪷', name: 'पावन सिंहासन दर्शन', role: 'धर्मसम्राट परंपरा', desc: 'अद्वैत वेदान्त पीठ' },
  { emoji: '☀️', name: 'दिव्य प्रभामण्डल', role: 'आशीर्वाद एवं संकल्प', desc: 'हरियाणा परिक्रमा प्रणेता' },
  { emoji: '🙏', name: 'बाबा जगदीशानन्द जी', role: 'मुख्य संयोजक', desc: 'परिक्रमा प्रभारी संयोजक' },
  { emoji: '🔱', name: 'अखण्ड गुरु परंपरा', role: 'आदि शंकराचार्य परंपरा', desc: 'चार धाम आम्नाय पीठ' },
];

export const SECURITY_PROTOCOLS = [
  { title: '1. TLS 1.3 + HSTS Enforcement', desc: 'Strict-Transport-Security max-age=31536000; includeSubDomains; preload.' },
  { title: '2. Server-Side Amount Authority (Paise)', desc: 'Order totals computed strictly on backend via Razorpay Orders API; client totals ignored.' },
  { title: '3. HMAC-SHA256 Raw-Body Verification', desc: 'Constant-time signature validation on raw webhook buffer prevents spoofed captures.' },
  { title: '4. Idempotent Fulfillment Guard', desc: 'Unique constraint on razorpay_payment_id & event_id prevents duplicate receipts.' },
  { title: '5. RBI & PCI-DSS v4.0.1 Zero-Storage', desc: 'No card/UPI credentials touch trust servers; 100% tokenized Razorpay hosted checkout.' },
  { title: '6. API Rate Limiting & WAF', desc: 'Redis sliding-window throttling on /api/v1/orders and /webhooks/razorpay.' },
  { title: '7. India DPDP Act Compliance', desc: 'Explicit donor consent capture & purpose-limited 80G PAN storage in Mumbai (ap-south-1).' },
];

export const STUDIO_PRESETS = [
  { key: 'all', label: 'समस्त कोण (All)', title: 'पंचदेव श्रीराम मंदिर — समस्त कोण दर्शन', yaw: 0.42, pitch: 0.28, zoom: 1.0, aarti: false },
  { key: 'shikhara', label: 'मुख्य शिखर (161 FT)', title: 'मुख्य शिखर दर्शन — 161 फीट नागर शिखर', yaw: 0.15, pitch: 0.14, zoom: 1.28, aarti: false },
  { key: 'gopuram', label: 'प्रवेश गोपुरम (Gopuram)', title: 'प्रवेश गोपुरम एवं भव्य तोरण द्वार', yaw: 1.15, pitch: 0.22, zoom: 1.08, aarti: false },
  { key: 'campus', label: 'परिसर व गुरुकुल (Campus)', title: '51 एकड़ परिसर एवं वैदिक गुरुकुलम्', yaw: 0.65, pitch: 0.55, zoom: 0.85, aarti: false },
  { key: 'aarti', label: 'संध्या आरती (Aarti)', title: 'संध्या महाआरती एवं दीप प्रज्वलन दृश्य', yaw: 0.35, pitch: 0.24, zoom: 1.12, aarti: true },
] as const;
