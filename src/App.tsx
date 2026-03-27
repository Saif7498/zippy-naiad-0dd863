import React, { useState, useMemo, useEffect } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { 
  Calculator, 
  Coins, 
  Gem, 
  Landmark, 
  TrendingUp, 
  HeartHandshake,
  Info,
  Wallet,
  Globe,
  MapPin,
  X,
  FileText,
  ShieldCheck,
  RefreshCw,
  Loader2,
  MessageSquareWarning,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { translations, LANGUAGES, Language } from './translations';
import { COUNTRY_DIAL_CODES } from './countryCodes';
import { COUNTRIES, Country } from './countries';

const formatCurrency = (amount: number, lang: Language, currency: string, isRtl: boolean) => {
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'ur' ? 'ur-PK' : lang === 'ar' ? 'ar-SA' : 'en-IN';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
  
  return isRtl ? `${formatted} ${currency}` : `${currency} ${formatted}`;
};

const PreciousMetalInput = ({
  label,
  value,
  onChange,
  icon: Icon,
  tooltip,
  lang,
  currency,
  isRtl
}: {
  label: string,
  value: string,
  onChange: (val: string) => void,
  icon: any,
  tooltip?: string,
  lang: Language,
  currency: string,
  isRtl: boolean
}) => {
  const [isWeightMode, setIsWeightMode] = useState(true);
  const [weight, setWeight] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [unit, setUnit] = useState<'g' | 'tola'>('g');

  const handleWeightChange = (newWeight: string, newPrice: string) => {
    setWeight(newWeight);
    setPricePerUnit(newPrice);
    
    const w = parseFloat(newWeight) || 0;
    const p = parseFloat(newPrice) || 0;
    
    const total = w * p;
    onChange(total > 0 ? total.toString() : '');
  };

  const getPriceLabel = () => {
    if (unit === 'g') {
      return lang === 'hi' ? 'प्रति ग्राम मूल्य' : lang === 'ur' ? 'فی گرام قیمت' : 'Price per gram';
    } else {
      return lang === 'hi' ? 'प्रति तोला मूल्य' : lang === 'ur' ? 'فی تولہ قیمت' : 'Price per tola';
    }
  };

  return (
    <div className="flex flex-col gap-1.5 mb-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
          <Icon className="w-4 h-4 text-emerald-600" />
          {label}
          {tooltip && (
            <div className="group relative inline-block ms-1">
              <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg z-10 text-center">
                {tooltip}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
              </div>
            </div>
          )}
        </label>
        <button
          onClick={() => setIsWeightMode(!isWeightMode)}
          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md transition-colors"
        >
          {isWeightMode ? (lang === 'hi' ? 'सीधे मूल्य दर्ज करें' : lang === 'ur' ? 'براہ راست مالیت درج کریں' : 'Enter Value Directly') : (lang === 'hi' ? 'वजन से गणना करें' : lang === 'ur' ? 'وزن سے حساب کریں' : 'Calculate by Weight')}
        </button>
      </div>

      {isWeightMode ? (
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3 mt-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">{lang === 'hi' ? 'वजन' : lang === 'ur' ? 'وزن' : 'Weight'}</label>
              <div className="flex">
                <input
                  type="number"
                  min="0"
                  value={weight}
                  onChange={(e) => handleWeightChange(e.target.value, pricePerUnit)}
                  className="block w-full px-3 py-2 border border-slate-200 rounded-s-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-slate-900 text-sm"
                  placeholder="0"
                  dir="ltr"
                />
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as 'g' | 'tola')}
                  className="bg-slate-100 border border-s-0 border-slate-200 rounded-e-lg px-2 py-2 text-sm text-slate-700 outline-none cursor-pointer"
                  dir="ltr"
                >
                  <option value="g">g</option>
                  <option value="tola">tola</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                {getPriceLabel()}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-2.5 flex items-center pointer-events-none">
                  <span className="text-slate-500 text-xs">{currency}</span>
                </div>
                <input
                  type="number"
                  min="0"
                  value={pricePerUnit}
                  onChange={(e) => handleWeightChange(weight, e.target.value)}
                  className="block w-full ps-8 pe-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-slate-900 text-sm"
                  placeholder="0"
                  dir="ltr"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-slate-200">
            <span className="text-xs font-medium text-slate-500">{lang === 'hi' ? 'कुल मूल्य' : lang === 'ur' ? 'کل مالیت' : 'Total Value'}</span>
            <span className="text-sm font-semibold text-emerald-700" dir="ltr">{formatCurrency(parseFloat(value) || 0, lang, currency, isRtl)}</span>
          </div>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none">
            <span className="text-slate-500 sm:text-sm">{currency}</span>
          </div>
          <input
            type="number"
            min="0"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="block w-full ps-10 pe-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-slate-900 transition-shadow text-start"
            placeholder="0"
            dir="ltr"
          />
        </div>
      )}
    </div>
  );
};

const InputField = ({ 
  label, 
  value, 
  onChange, 
  icon: Icon, 
  placeholder = "0",
  tooltip,
  rightElement,
  currency
}: { 
  label: string, 
  value: string, 
  onChange: (val: string) => void, 
  icon: any,
  placeholder?: string,
  tooltip?: string,
  rightElement?: React.ReactNode,
  currency: string
}) => (
  <div className="flex flex-col gap-1.5 mb-4">
    <div className="flex items-center justify-between">
      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
        <Icon className="w-4 h-4 text-emerald-600" />
        {label}
        {tooltip && (
          <div className="group relative inline-block ms-1">
            <Info className="w-3.5 h-3.5 text-slate-400 cursor-help" />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded-lg shadow-lg z-10 text-center">
              {tooltip}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
            </div>
          </div>
        )}
      </label>
      {rightElement}
    </div>
    <div className="relative">
      <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none">
        <span className="text-slate-500 sm:text-sm">{currency}</span>
      </div>
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full ps-10 pe-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-slate-900 transition-shadow text-start"
        placeholder={placeholder}
        dir="ltr"
      />
    </div>
  </div>
);

const ComplaintModal = ({ 
  isOpen, 
  onClose, 
  lang, 
  isRtl 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  lang: Language; 
  isRtl: boolean 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    mobileCode: '+91',
    mobile: '',
    countryIso: 'IN',
    country: 'India',
    state: '',
    city: '',
    pinCode: '',
    title: '',
    description: ''
  });
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  useEffect(() => {
    const fetchLocation = async () => {
      const { pinCode, countryIso } = formData;
      if (!pinCode) return;

      if (countryIso === 'IN' && pinCode.length !== 6) return;
      if (pinCode.length < 3) return;

      setIsLoadingLocation(true);
      try {
        if (countryIso === 'IN') {
          const res = await fetch(`https://api.postalpincode.in/pincode/${pinCode}`);
          const data = await res.json();
          if (data && data[0] && data[0].Status === 'Success') {
            const postOffice = data[0].PostOffice[0];
            setFormData(prev => ({
              ...prev,
              state: postOffice.State,
              city: postOffice.District || postOffice.Name
            }));
            setIsLoadingLocation(false);
            return;
          }
        }

        const res = await fetch(`https://api.zippopotam.us/${countryIso.toLowerCase()}/${pinCode}`);
        if (res.ok) {
          const data = await res.json();
          const place = data.places[0];
          setFormData(prev => ({
            ...prev,
            state: place.state,
            city: place['place name']
          }));
        }
      } catch (error) {
        console.error("Error fetching location:", error);
      } finally {
        setIsLoadingLocation(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchLocation();
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [formData.pinCode, formData.countryIso]);

  if (!isOpen) return null;

  const t = translations[lang];

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Save to Firebase
      await addDoc(collection(db, 'complaints'), {
        name: formData.name,
        mobile: `${formData.mobileCode} ${formData.mobile}`,
        country: formData.country,
        state: formData.state,
        city: formData.city,
        pinCode: formData.pinCode,
        title: formData.title,
        description: formData.description,
        createdAt: serverTimestamp()
      });
      
      // Also open WhatsApp
      const text = `*New Complaint/Issue Report*\n\n*Name:* ${formData.name}\n*Mobile/WhatsApp:* ${formData.mobileCode} ${formData.mobile}\n*Country:* ${formData.country}\n*State:* ${formData.state}\n*City/Village:* ${formData.city}\n*Pin Code:* ${formData.pinCode}\n\n*Title:* ${formData.title}\n*Description:* ${formData.description}`;
      const encodedText = encodeURIComponent(text);
      window.location.href = `https://wa.me/918379975036?text=${encodedText}`;
      
      onClose();
    } catch (error) {
      console.error("Error saving complaint:", error);
      alert("Failed to submit issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedIso = e.target.value;
    const countryObj = COUNTRY_DIAL_CODES.find(c => c.code === selectedIso);
    if (countryObj) {
      setFormData(prev => ({
        ...prev,
        countryIso: countryObj.code,
        country: countryObj.name,
        mobileCode: countryObj.dial_code,
        state: '',
        city: '',
        pinCode: ''
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" dir={isRtl ? 'rtl' : 'ltr'}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <h2 className="text-lg font-semibold text-slate-800">{t.reportIssue || 'Report an Issue'}</h2>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4 overflow-y-auto">
          <form id="complaint-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.formName || 'Name'}</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.formCountry || 'Country'}</label>
              <select 
                value={formData.countryIso} 
                onChange={handleCountryChange} 
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                dir="ltr"
              >
                {COUNTRY_DIAL_CODES.map(c => (
                  <option key={c.code} value={c.code}>{c.name} ({c.dial_code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.formMobile || 'WhatsApp / Mobile Number'}</label>
              <div className="flex gap-2">
                <div className="w-1/3 px-2 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-sm" dir="ltr">
                  {formData.mobileCode}
                </div>
                <input required type="tel" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} className="w-2/3 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" dir="ltr" placeholder="Number" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.formPinCode || 'Pin Code'}</label>
              <div className="relative">
                <input required type="text" value={formData.pinCode} onChange={e => setFormData({...formData, pinCode: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                {isLoadingLocation && <div className="absolute right-3 top-2.5 text-emerald-600"><Loader2 className="w-5 h-5 animate-spin" /></div>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.formState || 'State'}</label>
                <input required type="text" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.formCity || 'City / Village'}</label>
                <input required type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.formTitle || 'Issue Title'}</label>
              <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.formDescription || 'Description'}</label>
              <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"></textarea>
            </div>
          </form>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <button disabled={isSubmitting} type="submit" form="complaint-form" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
            {isSubmitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
            )}
            {isSubmitting ? 'Submitting...' : (t.submitComplaint || 'Send via WhatsApp')}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const installAppText: Record<string, string> = {
  en: "Install App",
  hi: "ऐप इंस्टॉल करें",
  ur: "ایپ انسٹال کریں",
  ar: "تثبيت التطبيق",
  bn: "অ্যাপ ইনস্টল করুন",
  id: "Instal Aplikasi",
  tr: "Uygulamayı Yükle",
  fr: "Installer l'app",
  es: "Instalar App",
  mr: "अॅप इंस्टॉल करा",
  te: "యాప్ ఇన్‌స్టాల్ చేయండి",
  ta: "செயலியை நிறுவு",
  gu: "એપ ઇન્સ્ટોલ કરો",
  kn: "ಅಪ್ಲಿಕೇಶನ್ ಸ್ಥಾಪಿಸಿ",
  ml: "ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക",
  pa: "ਐਪ ਇੰਸਟਾਲ ਕਰੋ",
  or: "ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ",
  as: "এপ ইনষ্টল কৰক"
};

const acceptTermsText: Record<string, string> = {
  en: "I Accept & Continue",
  hi: "मैं स्वीकार करता हूँ",
  ur: "میں قبول کرتا ہوں",
  ar: "أوافق والمتابعة",
  bn: "আমি স্বীকার করছি",
  id: "Saya Setuju & Lanjutkan",
  tr: "Kabul Ediyorum",
  fr: "J'accepte et je continue",
  es: "Acepto y Continuo",
  mr: "मी स्वीकारतो",
  te: "నేను అంగీకరిస్తున్నాను",
  ta: "நான் ஏற்கிறேன்",
  gu: "હું સ્વીકારું છું",
  kn: "ನಾನು ಒಪ್ಪುತ್ತೇನೆ",
  ml: "ഞാൻ അംഗീകരിക്കുന്നു",
  pa: "ਮੈਂ ਸਵੀਕਾਰ ਕਰਦਾ ਹਾਂ",
  or: "ମୁଁ ଗ୍ରହଣ କରୁଛି",
  as: "মই গ্ৰহণ কৰিছোঁ"
};

const TermsModal = ({ 
  onAccept, 
  lang, 
  setLang,
  isRtl 
}: { 
  onAccept: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  isRtl: boolean;
}) => {
  const t = translations[lang];
  const acceptText = acceptTermsText[lang] || "I Accept & Continue";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-emerald-50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-semibold text-emerald-900">{t.termsTitle || 'Terms & Conditions'}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-600" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-transparent text-sm font-medium text-emerald-800 outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700">
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t.terms1Title}</h3>
            <p className="text-sm leading-relaxed">{t.terms1Desc}</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t.terms2Title}</h3>
            <p className="text-sm leading-relaxed">{t.terms2Desc}</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t.terms4Title}</h3>
            <p className="text-sm leading-relaxed">{t.terms4Desc}</p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t.terms5Title}</h3>
            <p className="text-sm leading-relaxed">{t.terms5Desc}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-800 text-sm font-medium">
            {t.termsDisclaimer}
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <button 
            onClick={onAccept} 
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5" />
            {acceptText}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('IN');
  const selectedCountry = COUNTRIES.find(c => c.code === selectedCountryCode) || COUNTRIES[0];
  const currency = selectedCountry.currencySymbol;
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<'zakat' | 'sadqa'>('zakat');
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(() => {
    return localStorage.getItem('termsAccepted') === 'true';
  });

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
    }
    setDeferredPrompt(null);
  };

  const handleAcceptTerms = () => {
    localStorage.setItem('termsAccepted', 'true');
    setHasAcceptedTerms(true);
  };

  const t = translations[lang];
  const isRtl = ['ur', 'ar', 'fa', 'ps', 'dv', 'sd', 'ug'].includes(lang);
  
  // Assets
  const [cash, setCash] = useState<string>('');
  const [bank, setBank] = useState<string>('');
  const [gold, setGold] = useState<string>('');
  const [silver, setSilver] = useState<string>('');
  const [investments, setInvestments] = useState<string>('');
  const [inventory, setInventory] = useState<string>('');

  // Sadqa States
  const [monthlyIncome, setMonthlyIncome] = useState<string>('');
  const [sadqaPercentage, setSadqaPercentage] = useState<string>('5');

  // Calculations
  const parseVal = (val: string) => parseFloat(val) || 0;

  const totalAssets = useMemo(() => {
    return parseVal(cash) + parseVal(bank) + parseVal(gold) + 
           parseVal(silver) + parseVal(investments) + parseVal(inventory);
  }, [cash, bank, gold, silver, investments, inventory]);

  const netWealth = useMemo(() => {
    return Math.max(0, totalAssets);
  }, [totalAssets]);

  const isEligibleForZakat = useMemo(() => {
    return netWealth > 0;
  }, [netWealth]);

  const zakatPayable = useMemo(() => {
    return isEligibleForZakat ? netWealth * 0.025 : 0;
  }, [isEligibleForZakat, netWealth]);

  const sadqaAmount = useMemo(() => {
    return (parseVal(monthlyIncome) * parseVal(sadqaPercentage)) / 100;
  }, [monthlyIncome, sadqaPercentage]);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className={`min-h-screen bg-slate-50 font-sans selection:bg-emerald-200 selection:text-emerald-900 pb-24 ${isRtl ? 'font-urdu' : ''}`}>
      <AnimatePresence>
        {!hasAcceptedTerms && (
          <TermsModal 
            onAccept={handleAcceptTerms} 
            lang={lang} 
            setLang={setLang} 
            isRtl={isRtl} 
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-emerald-600 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <Calculator className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">{t.appTitle}</h1>
                <p className="text-emerald-100 text-sm font-medium">{t.appSubtitle}</p>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Install App Button */}
              {isInstallable && (
                <button
                  onClick={handleInstallClick}
                  className="flex items-center gap-1.5 bg-white text-emerald-700 hover:bg-emerald-50 transition-colors rounded-lg py-1.5 px-3 font-bold text-sm shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>{installAppText[lang] || "Install App"}</span>
                </button>
              )}

              {/* Complaint Button */}
              <button
                onClick={() => setIsComplaintModalOpen(true)}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 transition-colors rounded-lg py-1.5 px-3 backdrop-blur-sm text-white text-sm font-medium"
              >
                <MessageSquareWarning className="w-4 h-4 text-emerald-100" />
                <span>{t.reportIssue}</span>
              </button>
              
              {/* Language Selector Dropdown */}
              <div className="flex items-center bg-white/10 rounded-lg p-1 backdrop-blur-sm">
                <Globe className="w-4 h-4 text-emerald-100 ms-2 me-1" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Language)}
                  className="bg-transparent text-white text-sm font-medium py-1.5 px-2 outline-none cursor-pointer appearance-none [&>option]:text-slate-900"
                  dir="ltr"
                >
                  {LANGUAGES.map(l => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Country Selector */}
              <div className="flex items-center bg-white/10 rounded-lg p-1 backdrop-blur-sm">
                <MapPin className="w-4 h-4 text-emerald-100 ms-2 me-1" />
                <select
                  value={selectedCountryCode}
                  onChange={(e) => setSelectedCountryCode(e.target.value)}
                  className="bg-transparent text-white text-sm font-medium py-1.5 px-2 outline-none cursor-pointer appearance-none [&>option]:text-slate-900"
                  dir="ltr"
                >
                  {COUNTRIES.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.currencySymbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-emerald-700/50 rounded-xl backdrop-blur-sm w-full max-w-md">
            <button
              onClick={() => setActiveTab('zakat')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'zakat' ? 'bg-white text-emerald-700 shadow-sm' : 'text-emerald-50 hover:bg-white/10'
              }`}
            >
              {t.zakatTab}
            </button>
            <button
              onClick={() => setActiveTab('sadqa')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'sadqa' ? 'bg-white text-emerald-700 shadow-sm' : 'text-emerald-50 hover:bg-white/10'
              }`}
            >
              {t.sadqaTab}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <AnimatePresence mode="wait">
          {activeTab === 'zakat' ? (
            <motion.div
              key="zakat"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-6">
                {/* Assets */}
                <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="p-1.5 bg-emerald-100 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">{t.assetsTitle}</h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                    <InputField label={t.cashAtHome} value={cash} onChange={setCash} icon={Wallet} currency={currency} />
                    <InputField label={t.cashInBank} value={bank} onChange={setBank} icon={Landmark} currency={currency} />
                  </div>
                  <PreciousMetalInput label={t.gold} value={gold} onChange={setGold} icon={Gem} tooltip={t.goldTooltip} lang={lang} currency={currency} isRtl={isRtl} />
                  <PreciousMetalInput label={t.silver} value={silver} onChange={setSilver} icon={Coins} tooltip={t.silverTooltip} lang={lang} currency={currency} isRtl={isRtl} />
                  <InputField label={t.investments} value={investments} onChange={setInvestments} icon={TrendingUp} tooltip={t.investmentsTooltip} currency={currency} />
                  <InputField label={t.inventory} value={inventory} onChange={setInventory} icon={Landmark} tooltip={t.inventoryTooltip} currency={currency} />
                  
                  <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-500">{t.totalAssets}</span>
                    <span className="text-lg font-semibold text-slate-900" dir="ltr">{formatCurrency(totalAssets, lang, currency, isRtl)}</span>
                  </div>
                </section>
              </div>

              {/* Results */}
              <section className="bg-slate-900 rounded-2xl shadow-xl overflow-hidden relative">
                <div className="absolute top-0 end-0 p-8 opacity-10 pointer-events-none">
                  <Calculator className="w-32 h-32 text-white" />
                </div>
                <div className="p-6 sm:p-8 relative z-10">
                  <h2 className="text-xl font-semibold text-white mb-6">{t.zakatSummary}</h2>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-center text-slate-300">
                      <span>{t.totalAssets}</span>
                      <span dir="ltr">{formatCurrency(totalAssets, lang, currency, isRtl)}</span>
                    </div>
                    <div className="flex justify-between items-center text-white font-medium pt-4 border-t border-slate-700">
                      <span>{t.netWealth}</span>
                      <span dir="ltr">{formatCurrency(netWealth, lang, currency, isRtl)}</span>
                    </div>
                  </div>

                  <div className="bg-white/10 rounded-xl p-6 backdrop-blur-md border border-white/10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-emerald-400 font-medium mb-1">
                          {isEligibleForZakat ? t.eligible : t.notEligible}
                        </p>
                        <p className="text-slate-300 text-sm">
                          {isEligibleForZakat ? t.eligibleDesc : t.notEligibleDesc}
                        </p>
                      </div>
                      <div className="text-start sm:text-end">
                        <p className="text-sm text-slate-400 mb-1">{t.totalZakat}</p>
                        <p className={`text-3xl sm:text-4xl font-bold ${isEligibleForZakat ? 'text-white' : 'text-slate-500'}`} dir="ltr">
                          {formatCurrency(zakatPayable, lang, currency, isRtl)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="sadqa"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-100 rounded-xl">
                    <HeartHandshake className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">{t.sadqaTitle}</h2>
                    <p className="text-sm text-slate-500">{t.sadqaDesc}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                  <InputField 
                    label={t.monthlyIncome} 
                    value={monthlyIncome} 
                    onChange={setMonthlyIncome} 
                    icon={Wallet} 
                    placeholder={t.egIncome}
                    currency={currency}
                  />
                  <div className="flex flex-col gap-1.5 mb-4">
                    <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      {t.sadqaPercent}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={sadqaPercentage}
                        onChange={(e) => setSadqaPercentage(e.target.value)}
                        className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white text-slate-900 transition-shadow text-start"
                        dir="ltr"
                      />
                      <div className="absolute inset-y-0 end-0 pe-3 flex items-center pointer-events-none">
                        <span className="text-slate-500 sm:text-sm">%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
                  <h3 className="text-emerald-800 font-semibold mb-4">{t.suggestedBreakdown}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100/50">
                      <p className="text-sm text-slate-500 mb-1">{t.monthly}</p>
                      <p className="text-xl font-bold text-emerald-700" dir="ltr">{formatCurrency(sadqaAmount, lang, currency, isRtl)}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100/50">
                      <p className="text-sm text-slate-500 mb-1">{t.weekly}</p>
                      <p className="text-xl font-bold text-emerald-700" dir="ltr">{formatCurrency(sadqaAmount / 4, lang, currency, isRtl)}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100/50">
                      <p className="text-sm text-slate-500 mb-1">{t.daily}</p>
                      <p className="text-xl font-bold text-emerald-700" dir="ltr">{formatCurrency(sadqaAmount / 30, lang, currency, isRtl)}</p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-start gap-3 text-sm text-emerald-700 bg-emerald-100/50 p-4 rounded-xl">
                    <Info className="w-5 h-5 shrink-0 mt-0.5" />
                    <p>{t.hadith}</p>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help Section */}
        <div className="mt-8 bg-emerald-50 rounded-2xl p-6 border border-emerald-100 text-center">
          <h3 className="text-lg font-semibold text-emerald-900 mb-2">{t.helpSectionTitle}</h3>
          <p className="text-emerald-700 text-sm mb-4">{t.helpSectionDesc}</p>
          <button 
            onClick={() => window.location.href = 'https://wa.me/918379975036'}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-emerald-700 transition-colors"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
            {t.contactWhatsApp}
          </button>
        </div>

        <AnimatePresence>
          {isComplaintModalOpen && (
            <ComplaintModal 
              isOpen={isComplaintModalOpen} 
              onClose={() => setIsComplaintModalOpen(false)} 
              lang={lang} 
              isRtl={isRtl} 
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}