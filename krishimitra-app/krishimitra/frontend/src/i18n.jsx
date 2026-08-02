import { createContext, useContext, useState } from "react";

// Deliberately small: covers navigation + headline copy, the highest-value
// strings for a farmer scanning the screen quickly. Extend this dictionary
// as more of the UI gets translated -- structure is ready for it.
export const STRINGS = {
  en: {
    appName: "KrishiMitra",
    tagline: "Your farming friend for smarter fertilizer choices",
    login: "Log In",
    register: "Create Account",
    home: "Home",
    history: "History",
    profile: "Profile",
    selectCrop: "Select your crop",
    getRecommendation: "Get Recommendation",
    haveSoilData: "I know my soil N-P-K values",
    recommendedFor: "Recommended for",
    topPick: "Top pick",
    daysToEffect: "Visible improvement in",
    boostNaturally: "Boost Naturally",
    didItWork: "Did this fertilizer work for you?",
    yes: "Yes",
    no: "No",
    priceDisclaimer: "Prices are approximate and vary by region and season.",
  },
  hi: {
    appName: "कृषिमित्र",
    tagline: "बेहतर खाद चुनने में आपका साथी",
    login: "लॉग इन करें",
    register: "खाता बनाएं",
    home: "होम",
    history: "इतिहास",
    profile: "प्रोफ़ाइल",
    selectCrop: "अपनी फसल चुनें",
    getRecommendation: "सुझाव पाएं",
    haveSoilData: "मुझे अपनी मिट्टी के N-P-K मान पता हैं",
    recommendedFor: "के लिए अनुशंसित",
    topPick: "सर्वश्रेष्ठ चयन",
    daysToEffect: "असर दिखेगा",
    boostNaturally: "प्राकृतिक रूप से बढ़ाएं",
    didItWork: "क्या यह खाद आपके लिए कारगर रही?",
    yes: "हाँ",
    no: "नहीं",
    priceDisclaimer: "कीमतें अनुमानित हैं और क्षेत्र व मौसम के अनुसार बदल सकती हैं।",
  },
  te: {
    appName: "కృషిమిత్ర",
    tagline: "మెరుగైన ఎరువుల ఎంపిక కోసం మీ మిత్రుడు",
    login: "లాగిన్",
    register: "ఖాతా సృష్టించండి",
    home: "హోమ్",
    history: "చరిత్ర",
    profile: "ప్రొఫైల్",
    selectCrop: "మీ పంటను ఎంచుకోండి",
    getRecommendation: "సిఫార్సు పొందండి",
    haveSoilData: "నాకు నా మట్టి N-P-K విలువలు తెలుసు",
    recommendedFor: "కోసం సిఫార్సు",
    topPick: "ఉత్తమ ఎంపిక",
    daysToEffect: "ఫలితం కనిపించే రోజులు",
    boostNaturally: "సహజంగా పెంచండి",
    didItWork: "ఈ ఎరువు మీకు పనిచేసిందా?",
    yes: "అవును",
    no: "కాదు",
    priceDisclaimer: "ధరలు సుమారుగా ఉంటాయి, ప్రాంతం మరియు కాలానికి అనుగుణంగా మారవచ్చు.",
  },
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem("km_lang") || "en");
  const changeLang = (code) => {
    setLang(code);
    localStorage.setItem("km_lang", code);
  };
  const t = (key) => STRINGS[lang]?.[key] || STRINGS.en[key] || key;
  return (
    <LangContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
