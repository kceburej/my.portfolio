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
function speechOnVisible(target, speech, threshold = 0.3) {
  if (!target) return;
  new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? speech.start() : speech.stop());
  }, { threshold }).observe(target);
}

/* блок 1: первый экран */
const speechEl = document.getElementById('speech');

speechOnVisible(
  speechEl,                      // следим за самой речью, а не за всем hero
  createSpeech(speechEl, [
    'Привет! Меня зовут Коди! Моя хозяйка Катя сейчас занята работой над проектами, поэтому дала задание здесь всё тебе показать.',
    'Катя занимается графическим и веб-дизайном. В этой сфере она уже 2 года. Давай начинать!'
  ]),
  0.5
);

/* блок 2: проекты */
const speech2El = document.getElementById('speech2');
speechOnVisible(speech2El, createSpeech(speech2El, [
  'Здесь вы можете посмотреть проекты, созданные Катей. Если захотите, я расскажу вам о них больше.'
  ]), 0.5);

/* блок 3: обо мне */
const speech3El = document.getElementById('speech3');
speechOnVisible(speech3El, createSpeech(speech3El, [
  'Это Катя. Она любит порядок в сетке и аккуратные детали.Работает в Figma, Photoshop и Illustrator, а вёрстку делает сама. Хочешь увидеть, что получилось? Загляни в проекты.'
]), 0.5);

/* блок 4: образование */
speechOnVisible(
  document.getElementById('education'),
  createSpeech(document.getElementById('speech4'), [
    'Вот образование Кати! Совсем скоро она будет дипломированным специалистом!',
  ])
);

/* блок 5: подвал */
const speech5El = document.getElementById('speech5');
speechOnVisible(speech5El, createSpeech(speech5El, [
  'Понравилась экскурсия? Заполняйте форму, пишите интересующий вопрос и в скором времени я свяжусь с вами! Я всегда открыта к сотрудничеству и новым проектам.'
]), 0.5);

/* ---------- Форма ---------- */
const form = document.getElementById('contactForm');

if (form) {
  const submitBtn = form.querySelector('button[type="submit"]');
  const statusEl = document.getElementById('formStatus');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    formData.append('access_key', '845d19af-f295-4505-9fb5-11cf1c7bb656');

    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Отправляю…';
    submitBtn.disabled = true;
    statusEl.textContent = '';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });
      const data = await response.json();

      if (response.ok && data.success) {
        statusEl.textContent = 'Спасибо! Я свяжусь с вами в ближайшее время.';
        form.reset();
      } else {
        statusEl.textContent = 'Не получилось отправить. ' + (data.message || 'Попробуйте ещё раз.');
      }
    } catch (error) {
      statusEl.textContent = 'Ошибка сети. Проверьте подключение.';
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
}

/* ---------- Поп-ап проектов ---------- */
document.querySelectorAll('.project[data-project]').forEach((card) => {
  card.addEventListener('click', (e) => {
    const modal = document.getElementById('modal-' + card.dataset.project);
    if (!modal) return;
    e.preventDefault();
    modal.showModal();
    document.body.classList.add('is-locked');
  });
});

document.querySelectorAll('.pm').forEach((modal) => {
  modal.querySelector('.pm__close').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => document.body.classList.remove('is-locked'));
});