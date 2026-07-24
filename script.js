const langButtons = document.querySelectorAll('.lang-btn');
const elementsToTranslate = document.querySelectorAll('[data-i18n]');

let translations = {};

function parseMarkdownContent(markdown) {
  const sections = {};
  let currentSection = null;

  markdown.split(/\n/).forEach((line) => {
    if (line.startsWith('## ')) {
      currentSection = line.slice(3).trim();
      sections[currentSection] = {};
      return;
    }

    if (!currentSection || !line.includes(':')) {
      return;
    }

    const [key, ...valueParts] = line.split(':');
    sections[currentSection][key.trim()] = valueParts.join(':').trim();
  });

  return sections;
}

async function loadContent() {
  const response = await fetch('content.md');
  const markdown = await response.text();
  translations = parseMarkdownContent(markdown);
  setLanguage('zh');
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

  document.documentElement.lang = lang === 'en' ? 'en' : 'zh';
}

langButtons.forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.getAttribute('data-lang')));
});

loadContent();
