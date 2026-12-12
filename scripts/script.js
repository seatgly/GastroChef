'use strict';

/*
  Скрипт подключён с defer: выполняется после построения DOM,
  поэтому обёртка DOMContentLoaded не требуется.
*/

/* 1. Переключение программ питания и обновление карточки с ценами */

const PROGRAMS_DATA = {
  express: {
    title: 'Express Fit',
    kcal: '800 ккал',
    desc: 'Программа быстрого снижения веса. Идеально для разгрузочных дней и мягкого старта без чувства голода.',
    prices: {
      test: ['460 грн', '322 грн'],
      day1: '460 грн',
      day7: ['460 грн', '440 грн'],
      day14: ['460 грн', '420 грн'],
      day30: ['460 грн', '395 грн'],
      duo: '391 грн'
    }
  },
  slim: {
    title: 'Slim',
    kcal: '1000 ккал',
    desc: 'Сбалансированный рацион для комфортного похудения при низкой физической активности.',
    prices: {
      test: ['490 грн', '343 грн'],
      day1: '490 грн',
      day7: ['490 грн', '470 грн'],
      day14: ['490 грн', '450 грн'],
      day30: ['490 грн', '425 грн'],
      duo: '416 грн'
    }
  },
  fitness: {
    title: 'Fitness',
    kcal: '1300 ккал',
    desc: 'Программа здорового питания Fitness. Идеально для: похудения в кратчайшие сроки, повышения энергии и сил, снижения веса при сидячем образе жизни.',
    prices: {
      test: ['510 грн', '357 грн'],
      day1: '510 грн',
      day7: ['510 грн', '490 грн'],
      day14: ['510 грн', '470 грн'],
      day30: ['510 грн', '445 грн'],
      duo: '433 грн'
    }
  },
  balance: {
    title: 'Balance',
    kcal: '1600 ккал',
    desc: 'Поддержание оптимального веса и энергии в течение всего рабочего дня для женщин и мужчин.',
    prices: {
      test: ['540 грн', '378 грн'],
      day1: '540 грн',
      day7: ['540 грн', '520 грн'],
      day14: ['540 грн', '500 грн'],
      day30: ['540 грн', '475 грн'],
      duo: '459 грн'
    }
  },
  'balance-plus': {
    title: 'Balance +',
    kcal: '1800 ккал',
    desc: 'Увеличенная калорийность для людей с регулярными тренировками и активным ритмом жизни.',
    prices: {
      test: ['570 грн', '399 грн'],
      day1: '570 грн',
      day7: ['570 грн', '550 грн'],
      day14: ['570 грн', '530 грн'],
      day30: ['570 грн', '505 грн'],
      duo: '484 грн'
    }
  },
  strong: {
    title: 'Strong',
    kcal: '2000 ккал',
    desc: 'Полноценный рацион с повышенным содержанием белка для поддержания мышечной массы.',
    prices: {
      test: ['600 грн', '420 грн'],
      day1: '600 грн',
      day7: ['600 грн', '580 грн'],
      day14: ['600 грн', '560 грн'],
      day30: ['600 грн', '535 грн'],
      duo: '510 грн'
    }
  },
  maxi: {
    title: 'Maxi Fit',
    kcal: '2400 ккал',
    desc: 'Максимальный заряд энергии для спортсменов и набора качественной мышечной массы.',
    prices: {
      test: ['640 грн', '448 грн'],
      day1: '640 грн',
      day7: ['640 грн', '620 грн'],
      day14: ['640 грн', '600 грн'],
      day30: ['640 грн', '575 грн'],
      duo: '544 грн'
    }
  }
};

const programButtons = document.querySelectorAll('[data-program-btn]');
const programTitle = document.querySelector('.program-card__title');
const programCalories = document.querySelector('.program-card__calories');
const programText = document.querySelector('.program-card__text');

if (programButtons.length > 0 && programTitle && programCalories && programText) {
  // Начальное состояние читаем из разметки, чтобы данные и DOM не расходились.
  const initialBtn = document.querySelector('[data-program-btn][aria-pressed="true"]');
  let activeProgram = initialBtn ? initialBtn.dataset.programBtn : 'fitness';

  // Одна функция переносит состояние программы в DOM: кнопки, описание и цены.
  const renderProgram = () => {
    const data = PROGRAMS_DATA[activeProgram];
    if (!data) return;

    programButtons.forEach((btn) => {
      const isSelected = btn.dataset.programBtn === activeProgram;
      btn.classList.toggle('programs__option--active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    programTitle.textContent = data.title;
    programCalories.textContent = data.kcal;
    programText.textContent = data.desc;

    Object.entries(data.prices).forEach(([rowKey, priceValue]) => {
      const row = document.querySelector(`[data-price-row="${rowKey}"]`);
      if (!row) return;

      const oldPrice = row.querySelector('del.price-list__old');
      const newPrice = row.querySelector('span:last-child');

      if (Array.isArray(priceValue)) {
        if (oldPrice) oldPrice.textContent = priceValue[0];
        if (newPrice) newPrice.textContent = priceValue[1];
      } else if (newPrice) {
        newPrice.textContent = priceValue;
      }
    });
  };

  programButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedKey = btn.dataset.programBtn;
      if (selectedKey && selectedKey !== activeProgram) {
        activeProgram = selectedKey;
        renderProgram();
      }
    });
  });

  // Синхронизируем DOM при загрузке страницы.
  renderProgram();
}

/*  «Часто задаваемые вопросы» (FAQ) */

const faqButtons = document.querySelectorAll('.faq__button');

if (faqButtons.length > 0) {
  faqButtons.forEach((button) => {
    const item = button.closest('.faq__item');
    const answer = item ? item.querySelector('.faq__answer') : null;

    if (!answer) return;

    // Начальное состояние читаем из разметки, чтобы данные и DOM не расходились.
    let isExpanded = button.getAttribute('aria-expanded') === 'true';

    // Одна функция переносит состояние в DOM: класс кнопки, ARIA-атрибут и видимость ответа.
    const renderFaqItem = () => {
      item.classList.toggle('faq__item--active', isExpanded);
      button.classList.toggle('faq__button--active', isExpanded);
      button.setAttribute('aria-expanded', String(isExpanded));
      answer.hidden = !isExpanded;
    };

    button.addEventListener('click', () => {
      isExpanded = !isExpanded;
      renderFaqItem();
    });

    renderFaqItem();
  });
}

/* Преимущества */


const BENEFITS_URL = 'data/advantages.json';

const fetchBenefits = async () => {
  const response = await fetch(BENEFITS_URL);

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

const benefitsList = document.querySelector('[data-benefits-list]');
const benefitsStatus = document.querySelector('[data-benefits-status]');
const benefitsRetry = document.querySelector('[data-benefits-retry]');
const benefitTemplate = document.querySelector('#benefit-card-template');

if (benefitsList && benefitsStatus && benefitsRetry && benefitTemplate) {
  const createBenefitCard = (benefit) => {
    const card = benefitTemplate.content.firstElementChild.cloneNode(true);

    card.querySelector('.benefits__icon').src = benefit.icon;
    card.querySelector('.benefits__text').textContent = benefit.title;

    return card;
  };

  const loadBenefits = async () => {
    benefitsList.setAttribute('aria-busy', 'true');
    benefitsStatus.textContent = 'Загружаем преимущества…';
    benefitsRetry.hidden = true;

    try {
      const benefits = await fetchBenefits();

      benefitsList.replaceChildren(...benefits.map(createBenefitCard));
      benefitsStatus.textContent = benefits.length === 0 ? 'Список преимуществ пока пуст' : '';
    } catch (error) {
      console.error('Не удалось загрузить преимущества:', error);
      benefitsStatus.textContent = 'Не удалось загрузить преимущества. Проверьте соединение и попробуйте еще раз.';
      benefitsRetry.hidden = false;
    } finally {
      benefitsList.removeAttribute('aria-busy');
    }
  };

  benefitsRetry.addEventListener('click', loadBenefits);
  loadBenefits();
}
