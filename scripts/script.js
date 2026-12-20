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


const BENEFITS_URL = 'api/advantages.php';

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

/*  Валидация и отправка формы «Оформить заказ» */


const pluralize = (count, [one, few, many]) => {
  const lastTwo = count % 100;
  const last = count % 10;

  if (lastTwo >= 11 && lastTwo <= 14) {
    return many;
  }

  if (last === 1) {
    return one;
  }

  return last >= 2 && last <= 4 ? few : many;
};

const SYMBOL_FORMS = ['символ', 'символа', 'символов'];

const getErrorMessage = (field) => {
  const { validity } = field;

  if (validity.valid) {
    return '';
  }

  if (validity.valueMissing) {
    if (field.type === 'checkbox') {
      return 'Необходимо согласиться с условиями сотрудничества';
    }

    return 'Заполните это поле';
  }

  if (validity.tooShort) {
    return `Минимум ${field.minLength} ${pluralize(field.minLength, SYMBOL_FORMS)}, сейчас ${field.value.length}`;
  }

  if (validity.patternMismatch) {
    return field.dataset.patternMessage || 'Значение не подходит по формату';
  }

  // customError: сообщение задано через setCustomValidity()
  return field.validationMessage;
};

const validateField = (field) => {
  const message = getErrorMessage(field);
  const error = field.closest('[data-field]')?.querySelector('[data-error]');

  if (error) {
    error.textContent = message;
  }

  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }

  return message === '';
};

const validateForm = (form) => {
  let firstInvalid = null;

  Array.from(form.elements).forEach((field) => {
    if (!field.willValidate) {
      return;
    }

    if (!validateField(field) && !firstInvalid) {
      firstInvalid = field;
    }
  });

  return firstInvalid;
};

const enableLiveValidation = (form) => {
  const revalidate = (event) => {
    const field = event.target;

    if (field.willValidate && field.getAttribute('aria-invalid') === 'true') {
      validateField(field);
    }
  };

  form.addEventListener('input', revalidate);
  form.addEventListener('change', revalidate);
};

const orderForm = document.querySelector('[data-order-form]');

if (orderForm) {
  const { username, phone } = orderForm.elements;
  const status = orderForm.querySelector('[data-form-status]');
  const submitButtons = Array.from(orderForm.querySelectorAll('button[type="submit"]'));
  let isSending = false;

  const checkCustomRules = () => {
    const normalizedName = username.value.trim().toLowerCase();
    const forbiddenNames = ['тест', 'test', 'admin', 'админ'];

    if (username.value !== '' && normalizedName.length < 2) {
      username.setCustomValidity('Имя не может состоять только из пробелов');
    } else if (forbiddenNames.includes(normalizedName)) {
      username.setCustomValidity('Укажите настоящее имя');
    } else {
      username.setCustomValidity('');
    }

    const trimmedPhone = phone.value.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, '');

    if (phone.value !== '' && trimmedPhone === '') {
      phone.setCustomValidity('Заполните это поле');
    } else if (trimmedPhone !== '' && (digitsOnly.length < 10 || digitsOnly.length > 15)) {
      phone.setCustomValidity('Номер телефона должен содержать от 10 до 15 цифр');
    } else {
      phone.setCustomValidity('');
    }
  };

  const collectOrder = (submitter) => {
    const formData = new FormData(orderForm);

    return {
      username: String(formData.get('username') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      discount: formData.has('discount'),
      agreement: formData.has('agreement'),
      orderType: submitter ? submitter.value : 'online',
    };
  };

  const setSubmittingState = (loading) => {
    isSending = loading;
    submitButtons.forEach((btn) => {
      btn.disabled = loading;
    });
  };

  orderForm.addEventListener('input', checkCustomRules);
  enableLiveValidation(orderForm);

  orderForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSending) return;

    checkCustomRules();
    const firstInvalid = validateForm(orderForm);

    if (firstInvalid) {
      if (status) status.textContent = '';
      firstInvalid.focus();
      return;
    }

    const payload = collectOrder(event.submitter);
    const authorId = currentUser?.id;
    setSubmittingState(true);
    if (status) {
      status.textContent = 'Отправляем заявку…';
    }

    try {
      const response = await post('orders', payload);
      const result = await response.json();
      if (authorId !== currentUser?.id) return;

      if (response.status === 422 && result.errors) {
        if (status) {
          status.textContent = result.error || 'Исправьте ошибки в форме.';
        }
        showErrors(orderForm, result.errors);
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || `Ошибка сервера: ${response.status}`);
      }

      // Успешное сохранение (201 Created)
      if (status) {
        status.textContent = `Заказ №${result.id} оформлен!`;
      }
      orderForm.reset();
      orderForm.querySelector('[data-order-login]').value = currentUser?.login || '';
    } catch (error) {
      if (authorId !== currentUser?.id) return;
      // При сбое сети или 500 введённые данные в форме сохраняются (reset не вызывается)
      if (status) {
        status.textContent = error.message || 'Не удалось отправить заявку. Проверьте соединение и попробуйте снова.';
      }
    } finally {
      setSubmittingState(false);
    }
  });
}

const menuToggle = document.querySelector('.header__toggle');
const headerMenu = document.getElementById('header-menu');

if (menuToggle && headerMenu) {
  menuToggle.hidden = false;
  const setMenuOpen = open => menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menuToggle.contains(event.target) &&
        (!headerMenu.contains(event.target) || event.target.closest('a'))) {
      setMenuOpen(false);
    }
  });
}

const dialog = document.querySelector('[data-auth-modal]');
const loginForm = document.querySelector('[data-login-form]');
const registerForm = document.querySelector('[data-register-form]');
const logout = document.querySelector('[data-logout-btn]');
const sessionStatus = document.querySelector('[data-session-status]');
let csrf = '';
let currentUser = null;

function showErrors(form, errors) {
  let first;
  for (const [name, message] of Object.entries(errors)) {
    const field = form.elements.namedItem(name);
    if (!field?.closest) continue;
    const output = field.closest('[data-field]')?.querySelector('[data-error]');
    if (output) output.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    first ??= field;
  }
  first?.focus();
}

function renderSession({ user, csrf: token }) {
  if (currentUser && currentUser.id !== user?.id) {
    orderForm.reset();
    orderForm.querySelectorAll('input').forEach(field => {
      field.setCustomValidity('');
      field.removeAttribute('aria-invalid');
    });
    orderForm.querySelectorAll('[data-error], [data-form-status]').forEach(el => {
      el.textContent = '';
    });
  }
  csrf = token || '';
  currentUser = user;
  document.querySelector('[data-auth-user]').hidden = !user;
  document.querySelector('[data-auth-guest]').hidden = !!user;
  document.querySelector('[data-auth-login]').textContent = user?.login || '';
  document.querySelector('[data-order-guest-notice]').hidden = !!user;
  orderForm.hidden = !user;
  orderForm.querySelector('[data-order-login]').value = user?.login || '';
  sessionStatus.textContent = '';
}

async function refreshSession() {
  const response = await fetch('api/session.php', { cache: 'no-store' });
  if (!response.ok) throw new Error('Не удалось проверить вход. Попробуйте позже.');
  renderSession(await response.json());
}

async function post(action, data) {
  if (!csrf) await refreshSession();
  const response = await fetch('api/' + action + '.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
    body: JSON.stringify(data),
  });
  if (response.status === 403 || (response.status === 401 && action !== 'login')) {
    await refreshSession();
    sessionStatus.textContent = 'Сессия изменилась. Проверьте вход перед повторной отправкой.';
  }
  return response;
}

function switchView(view) {
  for (const panel of dialog.querySelectorAll('[data-auth-view]')) {
    panel.hidden = panel.dataset.authView !== view;
    panel.querySelector('[role="alert"]').textContent = '';
    if (!panel.hidden) {
      dialog.setAttribute('aria-labelledby', panel.querySelector('h2').id);
      panel.querySelector('input').focus();
    }
  }
}

document.querySelectorAll('[data-open-auth]').forEach(button => {
  button.addEventListener('click', () => {
    dialog.showModal();
    switchView('login');
  });
});
dialog.querySelector('[data-close-auth]').onclick = () => dialog.close();
dialog.querySelectorAll('[data-switch-auth]').forEach(button => {
  button.onclick = () => switchView(button.dataset.switchAuth);
});
const toggle = dialog.querySelector('[data-toggle-password]');
toggle.onchange = () => {
  loginForm.elements.password.type = toggle.checked ? 'text' : 'password';
};
dialog.onclose = () => {
  loginForm.reset();
  registerForm.reset();
  toggle.onchange();
  dialog.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
  dialog.querySelectorAll('[data-error]').forEach(el => { el.textContent = ''; });
};

for (const form of [loginForm, registerForm]) {
  const status = form.querySelector('[role="alert"]');
  const submit = form.querySelector('[type="submit"]');
  enableLiveValidation(form);
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    status.textContent = '';
    const invalid = validateForm(form);
    if (invalid) return invalid.focus();
    submit.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form));
      const response = await post(form === loginForm ? 'login' : 'register', data);
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error;
        showErrors(form, result.errors || {});
      } else if (form === registerForm) {
        form.reset();
        switchView('login');
        loginForm.elements.login.value = data.login;
        loginForm.elements.password.value = '';
        loginForm.querySelector('[role="alert"]').textContent = result.message;
        loginForm.elements.password.focus();
      } else {
        renderSession(result);
        dialog.close();
        orderForm.elements.username.focus();
      }
    } catch {
      status.textContent = 'Не удалось связаться с сервером. Повторите попытку.';
    } finally {
      submit.disabled = false;
    }
  };
}

logout.onclick = async () => {
  if (logout.disabled) return;
  logout.disabled = true;
  try {
    const response = await post('logout', {});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    renderSession(result);
    document.querySelector('[data-open-auth]').focus();
  } catch (error) {
    sessionStatus.textContent = error.message;
  } finally {
    logout.disabled = false;
  }
};

refreshSession().catch(error => { sessionStatus.textContent = error.message; });
