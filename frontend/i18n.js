const AIDLINK_I18N = {
  en: {
    brand: 'Aidlink',
    nav_home: 'Home',
    nav_dashboard: 'Dashboard',
    nav_laws: 'Indian Laws',
    nav_directory: 'Directory',
    nav_request: 'Request Aid',
    nav_track: 'Track Status',
    nav_chatbot: 'Legal Chatbot',
    nav_feedback: 'Feedback',
    hero_title: 'Understand Your Rights. Access Free Legal Aid.',
    hero_subtitle: 'Aidlink connects citizens with plain-language legal awareness guides, verified pro bono advocates, and streamlined legal aid support.',
    btn_request_aid: 'Request Legal Aid',
    btn_explore_guides: 'Explore Guides',
    btn_sign_in: 'Sign In'
  },
  ta: {
    brand: 'எய்ட்லிங்க்',
    nav_home: 'முகப்பு',
    nav_dashboard: 'டாஷ்போர்டு',
    nav_laws: 'இந்திய சட்டங்கள்',
    nav_directory: 'சட்ட உதவி அடைவு',
    nav_request: 'உதவி கோர',
    nav_track: 'நிலை அறிதல்',
    nav_chatbot: 'சட்ட உதவியாளர்',
    nav_feedback: 'கருத்து',
    hero_title: 'உங்கள் உரிமைகளை அறிந்து கொள்ளுங்கள். இலவச சட்ட உதவியைப் பெறுங்கள்.',
    hero_subtitle: 'எளிய மொழியில் சட்ட விழிப்புணர்வு வழிகாட்டிகள், இலவச வழக்கறிஞர்கள் மற்றும் சட்ட உதவி சேவைகளை எய்ட்லிங்க் இணைக்கிறது.',
    btn_request_aid: 'சட்ட உதவி கோருக',
    btn_explore_guides: 'வழிகாட்டிகளைப் பார்க்க',
    btn_sign_in: 'உள்நுழைக'
  }
};

function getLanguage() {
  return localStorage.getItem('aidlink_lang') || 'en';
}

function setLanguage(lang) {
  const safeLang = AIDLINK_I18N[lang] ? lang : 'en';
  localStorage.setItem('aidlink_lang', safeLang);
  document.documentElement.lang = safeLang;
  applyTranslations(safeLang);
}

function applyTranslations(lang = getLanguage()) {
  const dict = AIDLINK_I18N[lang] || AIDLINK_I18N.en;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
}

window.AidlinkI18N = { getLanguage, setLanguage, applyTranslations, translations: AIDLINK_I18N };
