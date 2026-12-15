const menu = document.querySelector('.menu__body')
const menuBtn = document.querySelector('.menu__icon')

const body = document.body;

if (menu && menuBtn) {
	menuBtn.addEventListener('click', e => {
		menu.classList.toggle('active')
		menuBtn.classList.toggle('active')
		body.classList.toggle('lock')
	})

	menu.addEventListener('click', e => {
		if (e.target.classList.contains('menu__body')) {
			menu.classList.remove('active')
			menuBtn.classList.remove('active')
			body.classList.remove('lock')
		}
	})

	menu.querySelectorAll('.menu__link').forEach(link => {
		link.addEventListener('click', () => {
			menu.classList.remove('active')
			menuBtn.classList.remove('active')
			body.classList.remove('lock')
		})
	})
}

/*===========================================*/

// const anchors = document.querySelectorAll('a[href*="#"]');

// anchors.forEach(anchor => {
// 	anchor.addEventListener('click', event => {
// 		event.preventDefault();

// 		const blockID = anchor.getAttribute('href').substring(1);

// 		document.getElementById(blockID).scrollIntoView({
// 			behavior: 'smooth',
// 			block: 'start'
// 		})
// 	})
// })
const header = document.getElementById('siteHeader');
const burger = document.getElementById('burger');
const nav    = document.getElementById('nav');
let lastY = window.scrollY;

function closeMenu() {
  burger.classList.remove('open');
  nav.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}

burger.addEventListener('click', () => {
  const isOpen = burger.classList.toggle('open');
  nav.classList.toggle('open', isOpen);
  burger.setAttribute('aria-expanded', isOpen);
});

nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 10);

  // при открытом меню хедер не прячем
  if (y > lastY && y > 100 && !nav.classList.contains('open')) {
    header.classList.add('hidden');
  } else {
    header.classList.remove('hidden');
  }
  lastY = y;
});

/* ---------- Речь маскота (общая функция) ---------- */
const WORDS_PER_MIN = 180;                       // средняя скорость чтения
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function createSpeech(el, phrases) {
  let runId = 0;

  async function run(id) {
    let i = 0;
    while (id === runId) {
      const text = phrases[i];
      const words = text.trim().split(/\s+/).length;
      const readMs = Math.max(2000, (words / WORDS_PER_MIN) * 60000);

      el.textContent = '';
      if (reduceMotion) {
        el.textContent = text;
      } else {
        const delay = (readMs * 0.5) / text.length;
        for (const ch of text) {
          if (id !== runId) return;
          el.textContent += ch;
          await sleep(delay);
        }
      }
      await sleep(readMs * 0.5 + 1000);
      i = (i + 1) % phrases.length;
    }
  }

  return {
    start() { runId++; run(runId); },
    stop()  { runId++; el.textContent = ''; }
  };
}

/* запускать, когда блок виден на экране */
function speechOnVisible(section, speech) {
  new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? speech.start() : speech.stop());
  }, { threshold: 0.8 }).observe(section);
}

/* блок 1: первый экран */
speechOnVisible(
  document.getElementById('hero'),
  createSpeech(document.getElementById('speech'), [
    'Привет! Меня зовут Коди! Моя хозяйка Катя сейчас занята работой над проетами, поэтому дала задание здесь всё тебе показать.',
    'Катя занимается графическим и веб-дизайном. В этой сфере она уже 2 года. Давай начинать!'
  ])
);

/* блок 2: проекты */
speechOnVisible(
  document.getElementById('projects'),
  createSpeech(document.getElementById('speech2'), [
    'Здесь вы можете посмотреть проекты, созданные Катей. Если захотите, я расскажу вам о них больше.'
  ])
);

/* блок 3: обо мне */
speechOnVisible(
  document.getElementById('about'),
  createSpeech(document.getElementById('speech3'), [
    'Это Катя. Она любит порядок в сетке и аккуратные детали.',
    'Работает в Figma, Photoshop и Illustrator, а вёрстку делает сама.',
    'Хочешь увидеть, что получилось? Загляни в проекты.'
  ])
);

/* блок 4: образование */
speechOnVisible(
  document.getElementById('education'),
  createSpeech(document.getElementById('speech4'), [
    'Вот образование Кати! Совсем скоро она будет дипломированным специалистом!',
    'Параллельно она проходит курсы и учится на практике.'
  ])
);

/* ---------- Форма ---------- */
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = 'Отправляю…';

  try {
    const res = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error();
    form.reset();
    statusEl.textContent = 'Спасибо! Я скоро свяжусь с тобой.';
  } catch {
    statusEl.textContent = 'Не получилось отправить. Попробуй ещё раз.';
  }
});