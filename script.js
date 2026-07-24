const langButtons = document.querySelectorAll('.lang-option');
const langTrigger = document.querySelector('.lang-trigger');
const languagePicker = document.querySelector('.language-picker');
const elementsToTranslate = document.querySelectorAll('[data-i18n]');

let translations = { zh: {}, en: {} };

function detectLocaleFromHeading(label) {
  const normalized = label.toLowerCase();

  if (normalized.includes('中文') || normalized.includes('zh') || normalized.includes('chinese') || normalized.includes('cn')) {
    return 'zh';
  }

  if (normalized.includes('english') || normalized.includes('en')) {
    return 'en';
  }

  return null;
}

function parseMarkdownContent(markdown) {
  const parsed = { zh: {}, en: {} };
  let currentLocale = null;

  markdown.split(/\n/).forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) {
      return;
    }

    const headingMatch = line.match(/^##\s+(.+)$/);
    if (headingMatch) {
      currentLocale = detectLocaleFromHeading(headingMatch[1]);
      return;
    }

    if (!currentLocale || line.startsWith('###')) {
      return;
    }

    const separatorIndex = line.indexOf(':');
    if (separatorIndex === -1) {
      return;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();

    if (key && value) {
      parsed[currentLocale][key] = value;
    }
  });

  return parsed;
}

function getPreferredLanguage() {
  try {
    const stored = window.localStorage.getItem('zhuai-language');
    if (stored === 'zh' || stored === 'en') {
      return stored;
    }
  } catch (error) {
    console.warn('Unable to read saved language preference', error);
  }

  const browserLanguage = navigator.language || navigator.userLanguage || '';
  return browserLanguage.toLowerCase().startsWith('en') ? 'en' : 'zh';
}

async function loadContent() {
  try {
    const response = await fetch('content.md');
    if (!response.ok) {
      throw new Error('Failed to load content');
    }

    const markdown = await response.text();
    translations = parseMarkdownContent(markdown);
    setLanguage(getPreferredLanguage());
  } catch (error) {
    console.warn('Unable to load translated content', error);
    setLanguage('zh');
  }
}

function setLanguage(lang) {
  const locale = translations[lang] || translations.zh || {};

  elementsToTranslate.forEach((element) => {
    const key = element.getAttribute('data-i18n');
    const value = locale[key];
    if (value) {
      element.textContent = value;
    }
  });

  langButtons.forEach((button) => {
    const isActive = button.getAttribute('data-lang') === lang;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  const currentFlag = lang === 'en' ? '🇺🇸' : '🇨🇳';
  if (langTrigger) {
    langTrigger.querySelector('.flag').textContent = currentFlag;
    langTrigger.setAttribute('aria-label', lang === 'en' ? 'Select language' : '选择语言');
  }

  document.documentElement.lang = lang === 'en' ? 'en' : 'zh';
  document.documentElement.dataset.locale = lang;

  try {
    window.localStorage.setItem('zhuai-language', lang);
  } catch (error) {
    console.warn('Unable to save language preference', error);
  }
}

if (langTrigger) {
  langTrigger.addEventListener('click', () => {
    const isOpen = languagePicker.classList.toggle('open');
    langTrigger.setAttribute('aria-expanded', String(isOpen));
  });
}

langButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const nextLang = button.getAttribute('data-lang');
    setLanguage(nextLang);
    if (languagePicker) {
      languagePicker.classList.remove('open');
      langTrigger.setAttribute('aria-expanded', 'false');
    }
  });
});

document.addEventListener('click', (event) => {
  if (!languagePicker) {
    return;
  }

  if (!languagePicker.contains(event.target)) {
    languagePicker.classList.remove('open');
    if (langTrigger) {
      langTrigger.setAttribute('aria-expanded', 'false');
    }
  }
});

loadContent();
