(function () {
  'use strict';

/**
 * Горизонт — клиентский скрипт:
 * 1. Открытие/закрытие модальных окон, маска телефона и AJAX-отправка форм без перезагрузки страницы.
 * 2. Плавная параллакс-анимация фонового изображения баннера #hero при скролле.
 * 3. Слайдер работ, калькулятор стоимости и интерактивная карта географии работ.
 */

/**
 * Извлекает до 10 цифр номера абонента после кода страны (+7 / 8).
 * Если поле уже начинается с «+7», сохраняет первую цифру «8» (например, 800),
 * а если введено/вставлено целиком «89...» или «79...» — отбрасывает код страны.
 * @param {string} rawValue
 * @returns {string}
 */
function extractRussianSubscriberDigits(rawValue) {
  const digits = rawValue.replace(/\D/g, '');
  if (!digits) {
    return '';
  }
  if (rawValue.trim().startsWith('+7') && digits.startsWith('7')) {
    const afterPrefix = digits.slice(1);
    if (afterPrefix.length === 11 && (afterPrefix.startsWith('7') || afterPrefix.startsWith('8'))) {
      return afterPrefix.slice(1, 11);
    }
    return afterPrefix.slice(0, 10);
  }
  if ((digits.startsWith('7') || digits.startsWith('8')) && digits.length >= 1) {
    return digits.slice(1, 11);
  }
  return digits.slice(0, 10);
}

/**
 * Форматирует цифры номера по маске «+7 (ХХХ) ХХХ-ХХ-ХХ».
 * @param {string} subscriberDigits
 * @returns {string}
 */
function formatPhoneMask(subscriberDigits) {
  const d = subscriberDigits.slice(0, 10);
  if (!d) {
    return '+7 ';
  }
  let formatted = `+7 (${d.slice(0, 3)}`;
  if (d.length > 3) {
    formatted += `) ${d.slice(3, 6)}`;
  }
  if (d.length > 6) {
    formatted += `-${d.slice(6, 8)}`;
  }
  if (d.length > 8) {
    formatted += `-${d.slice(8, 10)}`;
  }
  return formatted;
}

/**
 * Подключает маску ввода телефона «+7 (ХХХ) ХХХ-ХХ-ХХ» к полю input[type="tel"].
 * Не перехватывает отправку формы — валидация и приём данных выполняются в Django.
 * @param {HTMLInputElement} phoneInput
 */
function initPhoneMask(phoneInput) {
  let prevSubscriberDigits = extractRussianSubscriberDigits(phoneInput.value);

  const ensurePrefixOnStart = () => {
    if (!phoneInput.value.trim()) {
      phoneInput.value = '+7 ';
      prevSubscriberDigits = '';
    } else {
      prevSubscriberDigits = extractRussianSubscriberDigits(phoneInput.value);
    }
    window.requestAnimationFrame(() => {
      const len = phoneInput.value.length;
      if (document.activeElement === phoneInput && (phoneInput.selectionStart ?? 0) < 3) {
        phoneInput.setSelectionRange(len, len);
      }
    });
  };

  phoneInput.addEventListener('focus', ensurePrefixOnStart);

  phoneInput.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace') {
      const start = phoneInput.selectionStart ?? 0;
      const end = phoneInput.selectionEnd ?? 0;
      if (start === end && start <= 3 && phoneInput.value.startsWith('+7 ')) {
        event.preventDefault();
      }
    }
  });

  phoneInput.addEventListener('input', (event) => {
    const inputEvent = /** @type {InputEvent} */ (event);
    let subscriberDigits = extractRussianSubscriberDigits(phoneInput.value);

    if (
      inputEvent.inputType === 'deleteContentBackward' &&
      subscriberDigits.length === prevSubscriberDigits.length &&
      subscriberDigits.length > 0
    ) {
      subscriberDigits = subscriberDigits.slice(0, -1);
    }

    phoneInput.value = formatPhoneMask(subscriberDigits);
    prevSubscriberDigits = subscriberDigits;
  });

  phoneInput.addEventListener('blur', () => {
    const subscriberDigits = extractRussianSubscriberDigits(phoneInput.value);
    if (subscriberDigits.length === 0) {
      phoneInput.value = '';
      prevSubscriberDigits = '';
    }
  });

  return {
    reset() {
      phoneInput.value = '';
      prevSubscriberDigits = '';
    },
  };
}

/**
 * Очищает пользовательские поля ввода внутри модального окна,
 * не затрагивая скрытые служебные поля (например, Django csrfmiddlewaretoken).
 * @param {HTMLElement | null} modalEl
 */
function clearModalInputs(modalEl) {
  if (!modalEl) {
    return;
  }

  modalEl
    .querySelectorAll(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), textarea',
    )
    .forEach((field) => {
      if (field instanceof HTMLInputElement) {
        if (field.type === 'checkbox' || field.type === 'radio') {
          field.checked = field.defaultChecked;
        } else {
          field.value = '';
        }
      } else if (field instanceof HTMLTextAreaElement) {
        field.value = '';
      }
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
    });
}

/**
 * Закрывает модальное окно, открытое через CSS :target (#callback-modal, #lightbox-*),
 * сохраняя текущую позицию прокрутки страницы без прыжка к якорю.
 */
function closeTargetModalWithoutScroll() {
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  if (window.location.hash) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
    window.location.hash = '#_modal_closed';
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
  }

  window.scrollTo({
    left: scrollX,
    top: scrollY,
    behavior: 'instant',
  });

  window.requestAnimationFrame(() => {
    window.scrollTo({
      left: scrollX,
      top: scrollY,
      behavior: 'instant',
    });
  });
}

/**
 * Сбрасывает состояние всех модальных окон при первичной загрузке страницы,
 * чтобы ни одно окно не открывалось автоматически из-за сохранённого #hash в URL.
 */
function resetModalsOnInitialLoad() {
  document.querySelectorAll('.css-modal, .lightbox-modal').forEach((modalEl) => {
    modalEl.classList.remove('is-open');
  });

  ['messenger-modal', 'ceiling-type-modal', 'contacts-modal', 'success-modal'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('is-open');
      el.hidden = true;
    }
  });

  document.body.style.overflow = '';

  const modalHashPattern =
    /^#(callback-modal|messenger-modal|ceiling-type-modal|contacts-modal|lightbox-\d+|_modal_closed|modal-closed|lightbox-closed|lead-sent)$/i;

  if (window.location.hash && modalHashPattern.test(window.location.hash)) {
    window.location.hash = '#_modal_closed';
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
    window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  }
}

/**
 * Инициализация открытия/закрытия модального окна «Заказать обратный звонок»
 * и маски ввода телефона. Отправка форм выполняется стандартно на сервер (Django).
 */
function initCallbackModal() {
  const callbackModal = document.getElementById('callback-modal');
  const nameInput = /** @type {HTMLInputElement | null} */ (document.getElementById('modal-name'));
  const phoneInput = /** @type {HTMLInputElement | null} */ (document.getElementById('modal-phone'));
  const leadPhoneInput = /** @type {HTMLInputElement | null} */ (
    document.getElementById('lead-phone')
  );

  const modalPhoneMask = phoneInput ? initPhoneMask(phoneInput) : null;
  if (leadPhoneInput) {
    initPhoneMask(leadPhoneInput);
  }

  if (!callbackModal) {
    return;
  }

  /** @type {HTMLElement | null} */
  let lastCallbackTrigger = null;

  const resetModalFields = () => {
    clearModalInputs(callbackModal);
    if (modalPhoneMask) {
      modalPhoneMask.reset();
    }
  };

  /** @param {EventTarget | null} trigger */
  const openCallbackModal = (trigger) => {
    lastCallbackTrigger = trigger instanceof HTMLElement ? trigger : null;
    callbackModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (nameInput) {
      nameInput.focus({ preventScroll: true });
    }
  };

  const closeCallbackModal = () => {
    callbackModal.classList.remove('is-open');
    document.body.style.overflow = '';
    resetModalFields();

    if (window.location.hash === '#callback-modal') {
      closeTargetModalWithoutScroll();
    }

    if (lastCallbackTrigger && document.contains(lastCallbackTrigger)) {
      lastCallbackTrigger.focus({ preventScroll: true });
      lastCallbackTrigger = null;
    }
  };

  // Перехватываем клики по ссылкам #callback-modal, чтобы не засорять URL-хэш при перезагрузке
  document.querySelectorAll('a[href="#callback-modal"]').forEach((triggerEl) => {
    triggerEl.addEventListener('click', (event) => {
      event.preventDefault();
      openCallbackModal(triggerEl);
    });
  });

  // Закрытие модального окна #callback-modal по клику на фон/крестик и Escape без сдвига скролла
  callbackModal
    .querySelectorAll('.css-modal-backdrop, .css-modal-close')
    .forEach((closeEl) => {
      closeEl.addEventListener('click', (event) => {
        event.preventDefault();
        closeCallbackModal();
      });
    });

  window.addEventListener('hashchange', () => {
    if (
      window.location.hash !== '#callback-modal' &&
      !callbackModal.classList.contains('is-open')
    ) {
      resetModalFields();
    }
  });

  document.addEventListener('keydown', (event) => {
    const isOpen =
      callbackModal.classList.contains('is-open') ||
      window.location.hash === '#callback-modal';
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closeCallbackModal();
    }
  });

  window.CallbackModal = {
    open: openCallbackModal,
    close: closeCallbackModal,
  };
}

function initMobileDrawer() {
  const toggle = document.getElementById('mobile-nav-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  const menuBtn = document.querySelector('.mobile-menu-btn');

  if (!(toggle instanceof HTMLInputElement) || !drawer || !menuBtn) {
    return;
  }

  // Переключаем меню без фокуса на скрытом checkbox — скролл остаётся строго на месте
  menuBtn.addEventListener('click', (event) => {
    event.preventDefault();
    toggle.checked = !toggle.checked;
  });

  // Закрытие при клике/тапе за пределами .mobile-drawer (как по крестику)
  document.addEventListener('click', (event) => {
    if (!toggle.checked) return;

    const target = event.target;
    if (!(target instanceof Node)) return;

    const clickedInsideDrawer = drawer.contains(target);
    const clickedMenuBtn = menuBtn.contains(target) || target === toggle;

    if (!clickedInsideDrawer && !clickedMenuBtn) {
      toggle.checked = false;
    }
  });

  // Закрытие при выборе пункта меню
  drawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      toggle.checked = false;
    });
  });

  // Закрытие по клавише Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.checked) {
      toggle.checked = false;
    }
  });
}


/**
 * Плавная анимация параллакса главного баннера #hero при скролле.
 */
function initHeroParallax() {
  const hero = document.getElementById('hero');
  if (!hero) {
    return;
  }

  const bgImage = /** @type {HTMLElement | null} */ (hero.querySelector('.hero-bg-img'));
  const bgGrid = /** @type {HTMLElement | null} */ (hero.querySelector('.hero-bg-grid'));
  const portraitImg = /** @type {HTMLElement | null} */ (hero.querySelector('.hero-portrait-img'));

  if (!bgImage && !bgGrid && !portraitImg) {
    return;
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;

  const updateParallax = () => {
    rafId = 0;

    if (reducedMotionQuery.matches) {
      if (bgImage) {
        bgImage.style.transform = 'translate3d(0, 0, 0) scale(1.06)';
      }
      if (bgGrid) {
        bgGrid.style.transform = 'translate3d(0, 0, 0)';
      }
      if (portraitImg) {
        portraitImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
      }
      return;
    }

    const rect = hero.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 1;

    // Обновляем только когда баннер в пределах или рядом с областью видимости
    if (rect.bottom < -120 || rect.top > viewportHeight + 120) {
      return;
    }

    // Нормализованный сдвиг от 0 (верх страницы) до 1 (баннер полностью прокручен)
    const scrolled = Math.max(0, -rect.top);
    const progress = Math.min(1.25, scrolled / Math.max(rect.height, 1));

    // Ограничиваем амплитуду на узких мобильных экранах для комфортного скролла
    const isDesktop = window.innerWidth >= 1024;
    const bgOffsetY = Math.round(scrolled * (isDesktop ? 0.34 : 0.2));
    const gridOffsetY = Math.round(scrolled * (isDesktop ? 0.16 : 0.1));
    const portraitOffsetY = Math.round(-progress * (isDesktop ? 22 : 12));
    const portraitScale = (1 + progress * 0.05).toFixed(4);

    if (bgImage) {
      bgImage.style.transform = `translate3d(0, ${bgOffsetY}px, 0) scale(1.12)`;
    }
    if (bgGrid) {
      bgGrid.style.transform = `translate3d(0, ${gridOffsetY}px, 0)`;
    }
    if (portraitImg) {
      portraitImg.style.transform = `translate3d(0, ${portraitOffsetY}px, 0) scale(${portraitScale})`;
    }
  };

  const requestUpdate = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(updateParallax);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', requestUpdate);
  }

  updateParallax();
}

/* ==========================================================================
   my work — Интерактивный слайдер выполненных проектов на чистом JS
   2 фото на экране (десктоп/планшет), 1 фото на мобильных, шаг по 1 фото
   ========================================================================== */

function initMyWorkSlider() {
  const slider = document.getElementById('my-work-slider');
  if (!slider) {
    return;
  }

  const stage = /** @type {HTMLElement | null} */ (slider.querySelector('.carousel-stage'));
  const track = /** @type {HTMLElement | null} */ (slider.querySelector('[data-slider-track]'));
  const viewport = /** @type {HTMLElement | null} */ (slider.querySelector('.carousel-viewport'));
  const prevBtn = /** @type {HTMLButtonElement | null} */ (slider.querySelector('[data-slider-prev]'));
  const nextBtn = /** @type {HTMLButtonElement | null} */ (slider.querySelector('[data-slider-next]'));
  const dotsWrap = /** @type {HTMLElement | null} */ (slider.querySelector('[data-slider-dots]'));
  const counterEl = /** @type {HTMLElement | null} */ (slider.querySelector('[data-slider-counter]'));

  if (!track || !viewport) {
    return;
  }

  const slides = Array.from(track.querySelectorAll('.project-slide'));
  if (!slides.length) {
    return;
  }

  let currentIndex = 0;
  let lastMaxIndex = -1;
  let resizeRaf = 0;

  const formatNum = (n) => String(n).padStart(2, '0');
  const getVisibleCount = () => (window.innerWidth >= 768 ? 2 : 1);

  const syncArrowPosition = () => {
    if (!stage) {
      return;
    }
    const mediaWrap = /** @type {HTMLElement | null} */ (
      slides[0]?.querySelector('.project-media-wrap')
    );
    if (mediaWrap && mediaWrap.offsetHeight > 0) {
      stage.style.setProperty('--slider-arrow-top', `${Math.round(mediaWrap.offsetHeight / 2)}px`);
    }
  };

  const getStepPx = () => {
    const firstSlide = slides[0];
    if (!firstSlide) {
      return 0;
    }
    const slideWidth = firstSlide.getBoundingClientRect().width;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
    return slideWidth + gap;
  };

  const renderDots = (maxIndex) => {
    if (!dotsWrap) {
      return;
    }
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= maxIndex; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Позиция слайдера ${i + 1}`);
      dot.addEventListener('click', () => {
        goTo(i);
      });
      dotsWrap.appendChild(dot);
    }
  };

  const updateUI = (animate = true) => {
    syncArrowPosition();
    const visible = getVisibleCount();
    const maxIndex = Math.max(0, slides.length - visible);

    if (currentIndex > maxIndex) {
      currentIndex = maxIndex;
    }
    if (currentIndex < 0) {
      currentIndex = 0;
    }

    if (maxIndex !== lastMaxIndex) {
      renderDots(maxIndex);
      lastMaxIndex = maxIndex;
    }

    const stepPx = getStepPx();
    const offset = -(currentIndex * stepPx);

    if (!animate) {
      const prevTransition = track.style.transition;
      track.style.transition = 'none';
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      void track.offsetWidth;
      track.style.transition = prevTransition;
    } else {
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
    }

    if (counterEl) {
      const startNum = currentIndex + 1;
      const endNum = Math.min(slides.length, currentIndex + visible);
      counterEl.textContent =
        visible > 1
          ? `${formatNum(startNum)}–${formatNum(endNum)} / ${formatNum(slides.length)}`
          : `${formatNum(startNum)} / ${formatNum(slides.length)}`;
    }

    if (dotsWrap) {
      const dots = dotsWrap.querySelectorAll('.carousel-dot');
      dots.forEach((dot, idx) => {
        const isActive = idx === currentIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });
    }
  };

  const goTo = (nextIndex) => {
    const visible = getVisibleCount();
    const maxIndex = Math.max(0, slides.length - visible);

    if (nextIndex > maxIndex) {
      currentIndex = 0;
    } else if (nextIndex < 0) {
      currentIndex = maxIndex;
    } else {
      currentIndex = nextIndex;
    }
    updateUI(true);
  };

  // Прокрутка строго по 1 фото на клик
  if (prevBtn) {
    prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => goTo(currentIndex + 1));
  }

  // Клавиатурная навигация при фокусе на слайдере
  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(currentIndex + 1);
    }
  });

  // Свайп на мобильных и сенсорных экранах (по 1 фото)
  let touchStartX = 0;
  let touchStartY = 0;
  let isTrackingTouch = false;

  viewport.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) {
        return;
      }
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
      isTrackingTouch = true;
    },
    { passive: true },
  );

  viewport.addEventListener(
    'touchend',
    (event) => {
      if (!isTrackingTouch || !event.changedTouches.length) {
        return;
      }
      isTrackingTouch = false;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;

      // Срабатывает только при выраженном горизонтальном свайпе
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) {
          goTo(currentIndex + 1);
        } else {
          goTo(currentIndex - 1);
        }
      }
    },
    { passive: true },
  );

  // Адаптивный пересчёт при изменении размера окна / повороте телефона
  window.addEventListener(
    'resize',
    () => {
      if (resizeRaf) {
        return;
      }
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        updateUI(false);
      });
    },
    { passive: true },
  );

  /** @type {HTMLElement | null} */
  let lastLightboxTrigger = null;

  const closeAllLightboxes = () => {
    document.querySelectorAll('.lightbox-modal.is-open').forEach((el) => {
      el.classList.remove('is-open');
    });
    document.body.style.overflow = '';

    if (/^#lightbox-\d+$/.test(window.location.hash)) {
      closeTargetModalWithoutScroll();
    }

    if (lastLightboxTrigger && document.contains(lastLightboxTrigger)) {
      lastLightboxTrigger.focus({ preventScroll: true });
      lastLightboxTrigger = null;
    }
  };

  /**
   * @param {string} targetId
   * @param {EventTarget | null} trigger
   */
  const openLightboxById = (targetId, trigger) => {
    const targetModal = document.getElementById(targetId);
    if (!targetModal) {
      return;
    }
    if (trigger instanceof HTMLElement && !trigger.closest('.lightbox-modal')) {
      lastLightboxTrigger = trigger;
    }
    document.querySelectorAll('.lightbox-modal.is-open').forEach((el) => {
      el.classList.remove('is-open');
    });
    targetModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  // Перехватываем переходы к lightbox-# без изменения URL-хэша
  document.querySelectorAll('a[href^="#lightbox-"]').forEach((linkEl) => {
    linkEl.addEventListener('click', (event) => {
      const href = linkEl.getAttribute('href') || '';
      event.preventDefault();
      if (href === '#lightbox-closed') {
        closeAllLightboxes();
        return;
      }
      openLightboxById(href.slice(1), linkEl);
    });
  });

  // Закрытие полноэкранного lightbox по клику на фон/крестик и Escape без сдвига скролла
  document
    .querySelectorAll('.lightbox-modal .lightbox-backdrop-close, .lightbox-modal .lightbox-top .lightbox-icon-btn')
    .forEach((closeEl) => {
      closeEl.addEventListener('click', (event) => {
        event.preventDefault();
        closeAllLightboxes();
      });
    });

  document.addEventListener('keydown', (event) => {
    const hasOpenLightbox =
      Boolean(document.querySelector('.lightbox-modal.is-open')) ||
      /^#lightbox-\d+$/.test(window.location.hash);
    if (event.key === 'Escape' && hasOpenLightbox) {
      event.preventDefault();
      closeAllLightboxes();
    }
  });

  updateUI(false);
}

/**
 * Инициализация компактного модального окна выбора мессенджеров (WhatsApp / Telegram).
 * Открывается по клику на кнопку «Написать мне» ([data-messenger-modal-trigger]),
 * закрывается по кнопке ✕, клику по затемнённому фону или клавише Escape.
 */
function initMessengerModal() {
  const modal = document.getElementById('messenger-modal');
  const triggers = document.querySelectorAll('[data-messenger-modal-trigger]');

  if (!modal || !triggers.length) {
    return;
  }

  const closeControls = modal.querySelectorAll('[data-messenger-modal-close]');
  const firstAction = /** @type {HTMLElement | null} */ (
    modal.querySelector('.messenger-choice-btn')
  );
  /** @type {HTMLElement | null} */
  let lastFocusedTrigger = null;

  // Открывает модальное окно выбора мессенджеров и переводит фокус внутрь диалога
  const openModal = (trigger) => {
    lastFocusedTrigger = trigger instanceof HTMLElement ? trigger : null;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (firstAction) {
      firstAction.focus({ preventScroll: true });
    }
  };

  // Закрывает модальное окно и возвращает фокус на нажатую кнопку без прокрутки
  const closeModal = () => {
    if (!modal.classList.contains('is-open')) {
      return;
    }
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.body.style.overflow = '';

    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus({ preventScroll: true });
      lastFocusedTrigger = null;
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      openModal(trigger);
    });
  });

  closeControls.forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      closeModal();
    });
  });

  // Закрытие окна после выбора мессенджера (переход откроется в новой вкладке)
  modal.querySelectorAll('.messenger-choice-btn').forEach((link) => {
    link.addEventListener('click', () => {
      closeModal();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

/**
 * Прайс-лист и опорные точки периметра для онлайн-калькулятора стоимости потолка.
 */
const CALC_PRICING = {
  materials: {
    'msd-classic': 690,
    'msd-premium': 850,
    bauf: 1090,
    teqtum: 1290,
    descor: 2450,
  },
  profiles: {
    standard: 290,
    shadow: 1150,
    floating: 1650,
    gapless: 1050,
  },
  lighting: {
    chandelier: { base: 2400, perM2: 60 },
    spots: { base: 1800, perM2: 340 },
    lines: { base: 6500, perM2: 620 },
    track: { base: 8900, perM2: 780 },
  },
  curtains: {
    none: 0,
    plastic: 3600,
    pk15: 9400,
    electric: 14800,
  },
  /** Опорные пары [площадь м², ориентировочный периметр м.п.] */
  perimeterAnchors: [
    [10, 13],
    [16, 16],
    [20, 18],
    [24, 20],
    [32, 23],
    [45, 28],
    [60, 32],
    [80, 37],
    [100, 42],
  ],
};

/**
 * Рассчитывает ориентировочный периметр помещения (м.п.) по площади (м²)
 * с помощью кусочно-линейной интерполяции между опорными точками.
 * @param {number} area
 * @returns {number}
 */
function estimatePerimeterByArea(area) {
  const anchors = CALC_PRICING.perimeterAnchors;
  if (area <= anchors[0][0]) {
    return anchors[0][1];
  }
  const last = anchors[anchors.length - 1];
  if (area >= last[0]) {
    return last[1];
  }

  for (let i = 0; i < anchors.length - 1; i += 1) {
    const [a1, p1] = anchors[i];
    const [a2, p2] = anchors[i + 1];
    if (area >= a1 && area <= a2) {
      const ratio = (area - a1) / (a2 - a1);
      return Math.round(p1 + ratio * (p2 - p1));
    }
  }
  return 20;
}

/**
 * Форматирует сумму в рублях с пробелами между разрядами (например, «62 760 ₽»).
 * @param {number} amount
 * @returns {string}
 */
function formatRubles(amount) {
  return `${Math.round(amount).toLocaleString('ru-RU')} ₽`;
}

/**
 * Вычисляет детальную смету по выбранным параметрам калькулятора.
 * @param {{ material: string, profile: string, lighting: string, curtain: string, area: number }} state
 * @returns {{ canvas: number, profile: number, lighting: number, curtain: number, total: number }}
 */
function calculateCeilingEstimate(state) {
  const materialPrice =
    CALC_PRICING.materials[/** @type {keyof typeof CALC_PRICING.materials} */ (state.material)] ?? 850;
  const profilePrice =
    CALC_PRICING.profiles[/** @type {keyof typeof CALC_PRICING.profiles} */ (state.profile)] ?? 1150;
  const lightingRates =
    CALC_PRICING.lighting[/** @type {keyof typeof CALC_PRICING.lighting} */ (state.lighting)] ??
    CALC_PRICING.lighting.spots;
  const curtainPrice =
    CALC_PRICING.curtains[/** @type {keyof typeof CALC_PRICING.curtains} */ (state.curtain)] ?? 0;

  const perimeter = estimatePerimeterByArea(state.area);
  const canvas = state.area * materialPrice;
  const profile = perimeter * profilePrice;
  const lighting = lightingRates.base + state.area * lightingRates.perM2;
  const curtain = curtainPrice;
  const total = canvas + profile + lighting + curtain;

  return { canvas, profile, lighting, curtain, total };
}

/**
 * Инициализация калькулятора стоимости потолка:
 * 1. Управляет горизонтальным ползунком «Площадь помещения» и быстрыми кнопками метража.
 * 2. При изменении любых параметров (материал, профиль, освещение, карниз, площадь)
 *    НЕ меняет сумму на табло автоматически, а показывает красное предупреждение под таблом:
 *    «Параметры изменились, нажмите рассчитать».
 * 3. Пересчитывает и обновляет табло только при нажатии на кнопку «Рассчитать».
 */
function initCeilingCalculator() {
  const section = document.getElementById('calculator');
  if (!section) {
    return;
  }

  const materialEl = /** @type {HTMLSelectElement | null} */ (
    document.getElementById('calc-material')
  );
  const profileEl = /** @type {HTMLSelectElement | null} */ (
    document.getElementById('calc-profile')
  );
  const lightingEl = /** @type {HTMLSelectElement | null} */ (
    document.getElementById('calc-lighting')
  );
  const curtainEl = /** @type {HTMLSelectElement | null} */ (
    document.getElementById('calc-curtain')
  );
  const areaRangeEl = /** @type {HTMLInputElement | null} */ (
    document.getElementById('calc-area-range')
  );
  const areaValueEl = document.getElementById('calc-area-value');
  const presetBtns = Array.from(section.querySelectorAll('[data-area-preset]'));

  const scoreboardEl = document.getElementById('calc-result');
  const areaBadgeEl = document.getElementById('scoreboard-area-badge');
  const totalValueEl = document.getElementById('scoreboard-total-value');
  const statusEl = document.getElementById('scoreboard-status');
  const costCanvasEl = document.getElementById('cost-canvas');
  const costProfileEl = document.getElementById('cost-profile');
  const costLightingEl = document.getElementById('cost-lighting');
  const costCurtainEl = document.getElementById('cost-curtain');
  const submitBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('calc-submit-btn')
  );
  const liveAreaEl = document.getElementById('calc-live-area');
  const liveTotalEl = document.getElementById('calc-live-total');
  const liveJumpBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('calc-live-jump-btn')
  );

  if (
    !materialEl ||
    !profileEl ||
    !lightingEl ||
    !curtainEl ||
    !areaRangeEl ||
    !submitBtn
  ) {
    return;
  }

  // Считывает текущее состояние всех полей калькулятора
  const readState = () => ({
    material: materialEl.value,
    profile: profileEl.value,
    lighting: lightingEl.value,
    curtain: curtainEl.value,
    area: Number(areaRangeEl.value) || 24,
  });

  // Сравнивает два состояния калькулятора, чтобы точно знать, есть ли несохранённые изменения
  const isSameState = (a, b) =>
    a.material === b.material &&
    a.profile === b.profile &&
    a.lighting === b.lighting &&
    a.curtain === b.curtain &&
    a.area === b.area;

  // Обновляет отображение ползунка площади и активной кнопки на шкале
  const syncAreaSliderUI = () => {
    const min = Number(areaRangeEl.min) || 10;
    const max = Number(areaRangeEl.max) || 100;
    const current = Number(areaRangeEl.value) || 24;
    const percent = ((current - min) / (max - min)) * 100;

    areaRangeEl.style.setProperty('--range-progress', `${percent.toFixed(2)}%`);
    if (areaValueEl) {
      areaValueEl.textContent = String(current);
    }

    presetBtns.forEach((btn) => {
      const presetVal = Number(btn.getAttribute('data-area-preset'));
      btn.classList.toggle('is-active', presetVal === current);
    });
  };

  // Записывает рассчитанную смету на табло и скрывает красное предупреждение
  const applyScoreboardEstimate = (state, highlight = false) => {
    const estimate = calculateCeilingEstimate(state);

    if (areaBadgeEl) {
      areaBadgeEl.textContent = `${state.area} м²`;
    }
    if (totalValueEl) {
      totalValueEl.textContent = formatRubles(estimate.total);
    }
    if (costCanvasEl) {
      costCanvasEl.textContent = formatRubles(estimate.canvas);
    }
    if (costProfileEl) {
      costProfileEl.textContent = formatRubles(estimate.profile);
    }
    if (costLightingEl) {
      costLightingEl.textContent = formatRubles(estimate.lighting);
    }
    if (costCurtainEl) {
      costCurtainEl.textContent = formatRubles(estimate.curtain);
    }
    if (statusEl) {
      statusEl.textContent = 'Актуальный расчёт для выбранных параметров';
    }

    if (highlight && scoreboardEl) {
      scoreboardEl.classList.remove('is-updated');
      void scoreboardEl.offsetWidth;
      scoreboardEl.classList.add('is-updated');
    }
  };

  // Мгновенно обновляет компактную мобильную плашку с текущей ориентировочной ценой
  const syncMobileLiveBar = (state) => {
    const estimate = calculateCeilingEstimate(state);
    if (liveAreaEl) {
      liveAreaEl.textContent = `${state.area} м²`;
    }
    if (liveTotalEl) {
      liveTotalEl.textContent = formatRubles(estimate.total);
    }
  };

  let lastCalculatedState = readState();
  syncAreaSliderUI();
  applyScoreboardEstimate(lastCalculatedState, false);
  syncMobileLiveBar(lastCalculatedState);

  // Обновляет статус табло и мобильную живую цену при изменении параметров
  const handleParametersChanged = () => {
    const currentState = readState();
    const isDirty = !isSameState(currentState, lastCalculatedState);
    syncMobileLiveBar(currentState);

    if (statusEl) {
      statusEl.textContent = isDirty
        ? 'Нажмите «Рассчитать», чтобы обновить сумму'
        : 'Актуальный расчёт для выбранных параметров';
    }
    if (scoreboardEl) {
      scoreboardEl.classList.remove('is-updated');
    }
  };

  // Изменение выпадающих списков (материал, профиль, свет, карниз) не меняет табло
  [materialEl, profileEl, lightingEl, curtainEl].forEach((selectEl) => {
    selectEl.addEventListener('change', handleParametersChanged);
  });

  // Горизонтальный ползунок площади обновляет только индикатор м² и включает уведомление под таблом
  areaRangeEl.addEventListener('input', () => {
    syncAreaSliderUI();
    handleParametersChanged();
  });

  // Быстрые кнопки на шкале площади перемещают горизонтальный ползунок
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-area-preset');
      if (!preset) {
        return;
      }
      areaRangeEl.value = preset;
      syncAreaSliderUI();
      handleParametersChanged();
    });
  });

  // Пересчёт суммы на табло выполняется только по нажатию на кнопку «Рассчитать»
  submitBtn.addEventListener('click', () => {
    const nextState = readState();
    lastCalculatedState = nextState;
    applyScoreboardEstimate(nextState, true);
    syncMobileLiveBar(nextState);
  });

  // Кнопка «К смете» в мобильной плашке сразу применяет расчёт и плавно прокручивает к табло
  if (liveJumpBtn) {
    liveJumpBtn.addEventListener('click', () => {
      const nextState = readState();
      lastCalculatedState = nextState;
      applyScoreboardEstimate(nextState, true);
      syncMobileLiveBar(nextState);
      if (scoreboardEl) {
        scoreboardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }
}

/**
 * Склоняет слово «точка» для счётчика локаций на карте географии работы.
 * @param {number} count
 * @returns {string}
 */
function formatGeoPointsCount(count) {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) {
    return `${count} точек`;
  }
  if (mod10 === 1) {
    return `${count} точка`;
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return `${count} точки`;
  }
  return `${count} точек`;
}

/**
 * Интерактивная карта раздела #geography на базе Leaflet + OpenStreetMap:
 * - Переход к любому из 8 районов в списке слева без перезагрузки iframe.
 * - Режим «+ Ставить точки»: добавление, переименование и удаление своих рабочих точек.
 * - Режим «✎ Обвести территорию»: рисование контура зоны работы в цвет кнопок (--accent-cta)
 *   с предпросмотром линии, перетаскиванием узлов и сохранением в localStorage.
 */
function initGeographyMap() {
  const section = document.getElementById('geography');
  const mapEl = document.getElementById('geo-interactive-map');
  if (!section || !mapEl || typeof L === 'undefined') {
    return;
  }

  const STORAGE_KEY = 'gorizont_geography_state_v1';
  const listScrollEl = document.getElementById('geo-list-scroll');
  const pointsCountEl = document.getElementById('geo-points-count');
  const modeHintEl = document.getElementById('geo-mode-hint');
  const territoryBadgeEl = document.getElementById('geo-territory-badge');
  const finishDrawBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('geo-finish-draw-btn')
  );
  const undoBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('geo-undo-btn')
  );
  const clearTerritoryBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('geo-clear-territory-btn')
  );
  const clearPointsBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('geo-clear-points-btn')
  );
  const modeButtons = Array.from(section.querySelectorAll('[data-geo-mode]'));

  const accentColor =
    window.getComputedStyle(document.documentElement).getPropertyValue('--accent-cta').trim() ||
    '#1f6f54';

  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
  const touchGuardBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('geo-touch-guard')
  );
  const touchLockBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('geo-touch-lock-btn')
  );
  const mapWrapEl = section.querySelector('.geo-map-frame-wrap');

  const map = L.map(mapEl, {
    center: [55.7558, 37.6173],
    zoom: 10,
    scrollWheelZoom: !isTouchDevice,
    dragging: !isTouchDevice,
  });

  // На сенсорных экранах защищаем вертикальную прокрутку страницы от «залипания» в карте
  if (isTouchDevice && touchGuardBtn) {
    touchGuardBtn.hidden = false;

    const unlockTouchMap = () => {
      map.dragging.enable();
      touchGuardBtn.hidden = true;
      if (touchLockBtn) {
        touchLockBtn.hidden = false;
      }
    };

    const lockTouchMap = () => {
      map.dragging.disable();
      touchGuardBtn.hidden = false;
      if (touchLockBtn) {
        touchLockBtn.hidden = true;
      }
    };

    touchGuardBtn.addEventListener('click', unlockTouchMap);
    if (touchLockBtn) {
      touchLockBtn.addEventListener('click', lockTouchMap);
    }

    // При переключении инструментов карты сразу разрешаем управление картой
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('data-geo-mode') !== 'view') {
          unlockTouchMap();
        }
      });
    });

    // При касании вне блока карты снова возвращаем защиту прокрутки страницы
    document.addEventListener(
      'touchstart',
      (event) => {
        if (
          mapWrapEl &&
          event.target instanceof Node &&
          !mapWrapEl.contains(event.target) &&
          touchGuardBtn.hidden
        ) {
          lockTouchMap();
        }
      },
      { passive: true },
    );
  }

  // На десктопе блокируем прокрутку основной страницы при зуме колёсиком внутри карты
  if (!isTouchDevice) {
    mapEl.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
      },
      { passive: false },
    );
  }

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 18,
  }).addTo(map);

  const baseLayer = L.layerGroup().addTo(map);
  const customPointsLayer = L.layerGroup().addTo(map);
  const territoryLayer = L.layerGroup().addTo(map);
  const verticesLayer = L.layerGroup().addTo(map);

  /**
   * @typedef {{ id: string, title: string, note: string, lat: number, lng: number }} CustomGeoPoint
   * @typedef {{ customPoints: CustomGeoPoint[], territory: [number, number][], territoryClosed: boolean }} GeoSavedState
   */

  /** @returns {GeoSavedState} */
  const loadState = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { customPoints: [], territory: [], territoryClosed: false };
      }
      const parsed = JSON.parse(raw);
      const customPoints = Array.isArray(parsed.customPoints)
        ? parsed.customPoints.filter(
            (p) =>
              p &&
              typeof p.id === 'string' &&
              typeof p.title === 'string' &&
              typeof p.lat === 'number' &&
              typeof p.lng === 'number',
          )
        : [];
      const territory = Array.isArray(parsed.territory)
        ? parsed.territory.filter(
            (pt) => Array.isArray(pt) && pt.length === 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]),
          )
        : [];
      const territoryClosed = Boolean(parsed.territoryClosed && territory.length >= 3);
      return { customPoints, territory, territoryClosed };
    } catch {
      return { customPoints: [], territory: [], territoryClosed: false };
    }
  };

  /** @type {GeoSavedState} */
  const state = loadState();
  /** @type {'view' | 'point' | 'draw'} */
  let mode = 'view';
  /** @type {L.Polyline | null} */
  let previewLine = null;
  /** @type {Map<string, L.Marker>} */
  const customMarkerMap = new Map();

  const saveState = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Игнорируем ограничения storage в приватном режиме
    }
  };

  /** @param {boolean} isCustom */
  const createPinIcon = (isCustom) =>
    L.divIcon({
      className: 'geo-pin-wrapper',
      html: `<div class="geo-pin${isCustom ? ' geo-pin--custom' : ''}"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 24],
      popupAnchor: [0, -24],
    });

  /** @param {boolean} isFirst */
  const createVertexIcon = (isFirst) =>
    L.divIcon({
      className: 'geo-vertex-wrapper',
      html: `<div class="geo-vertex-handle${isFirst ? ' geo-vertex-handle--first' : ''}"></div>`,
      iconSize: isFirst ? [16, 16] : [14, 14],
      iconAnchor: isFirst ? [8, 8] : [7, 7],
    });

  const baseDistrictLinks = Array.from(section.querySelectorAll('.geo-list-scroll > a.geo-item-link'));

  const setActiveLink = (activeEl) => {
    section.querySelectorAll('.geo-item-link').forEach((el) => {
      el.classList.toggle('is-active', el === activeEl);
    });
  };

  // Создаёт безопасный DOM-контент для всплывающего окна базового района
  const createBasePopupNode = (title, subtitle) => {
    const wrap = document.createElement('div');
    wrap.className = 'geo-popup';
    const h = document.createElement('p');
    h.className = 'geo-popup-title';
    h.textContent = title;
    const p = document.createElement('p');
    p.className = 'geo-popup-sub';
    p.textContent = subtitle;
    wrap.append(h, p);
    return wrap;
  };

  // Инициализация 8 предустановленных районов из HTML-списка
  baseDistrictLinks.forEach((linkEl, index) => {
    const href = linkEl.getAttribute('href') || '';
    let lat = 55.7558;
    let lng = 37.6173;
    try {
      const url = new URL(href);
      const markerParam = url.searchParams.get('marker');
      if (markerParam) {
        const parts = markerParam.split(',').map((n) => Number(n.trim()));
        if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          [lat, lng] = parts;
        }
      }
    } catch {
      // Оставляем координаты центра Москвы при некорректной ссылке
    }

    const title = linkEl.querySelector('.geo-item-title span')?.textContent?.trim() || `Район ${index + 1}`;
    const subtitle = linkEl.querySelector('.geo-item-sub')?.textContent?.trim() || 'Москва и МО';

    const marker = L.marker([lat, lng], { icon: createPinIcon(false) })
      .addTo(baseLayer)
      .bindPopup(() => createBasePopupNode(title, subtitle));

    linkEl.addEventListener('click', (event) => {
      event.preventDefault();
      setActiveLink(linkEl);
      map.flyTo([lat, lng], 13, { duration: 0.5 });
      marker.openPopup();
    });
  });

  const removePreviewLine = () => {
    if (previewLine) {
      map.removeLayer(previewLine);
      previewLine = null;
    }
  };

  const updateToolbarAndHints = () => {
    modeButtons.forEach((btn) => {
      const btnMode = btn.getAttribute('data-geo-mode');
      const isActive = btnMode === mode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    mapEl.classList.toggle('is-crosshair', mode === 'point' || mode === 'draw');

    if (modeHintEl) {
      if (mode === 'point') {
        modeHintEl.textContent =
          'Кликните по карте, чтобы поставить точку объекта. Название можно сразу изменить.';
      } else if (mode === 'draw') {
        if (state.territoryClosed) {
          modeHintEl.textContent =
            'Контур замкнут. Перетаскивайте узлы для корректировки или сбросьте контур.';
        } else if (state.territory.length >= 3) {
          modeHintEl.textContent =
            'Продолжайте добавлять точки или нажмите «Замкнуть контур» (либо первую точку).';
        } else {
          modeHintEl.textContent =
            'Кликайте по карте, чтобы обвести границу территории линией в цвет кнопок.';
        }
      } else {
        modeHintEl.textContent =
          'Нажмите на район слева для перехода или выберите режим для добавления точек и контура.';
      }
    }

    if (territoryBadgeEl) {
      if (state.territoryClosed && state.territory.length >= 3) {
        territoryBadgeEl.textContent = `Контур: задан (${state.territory.length} узлов)`;
      } else if (state.territory.length > 0) {
        territoryBadgeEl.textContent = `Линия: ${state.territory.length} т. (не замкнута)`;
      } else {
        territoryBadgeEl.textContent = 'Контур: не задан';
      }
    }

    if (finishDrawBtn) {
      finishDrawBtn.hidden = !(mode === 'draw' && !state.territoryClosed && state.territory.length >= 3);
    }
    if (undoBtn) {
      const canUndoDraw = mode === 'draw' && state.territory.length > 0;
      const canUndoPoint = mode === 'point' && state.customPoints.length > 0;
      undoBtn.hidden = !(canUndoDraw || canUndoPoint);
    }
    if (clearTerritoryBtn) {
      clearTerritoryBtn.hidden = state.territory.length === 0;
    }
    if (clearPointsBtn) {
      clearPointsBtn.hidden = state.customPoints.length === 0;
    }
    if (pointsCountEl) {
      pointsCountEl.textContent = formatGeoPointsCount(baseDistrictLinks.length + state.customPoints.length);
    }
  };

  /**
   * Удаляет пользовательскую точку по ID.
   * @param {string} id
   */
  const deleteCustomPoint = (id) => {
    state.customPoints = state.customPoints.filter((p) => p.id !== id);
    saveState();
    renderCustomPoints();
    updateToolbarAndHints();
  };

  /**
   * Создаёт безопасный DOM-контент всплывающего окна с редактированием названия и удалением.
   * @param {CustomGeoPoint} point
   * @param {L.Marker} marker
   */
  const createCustomPopupNode = (point, marker) => {
    const wrap = document.createElement('div');
    wrap.className = 'geo-popup';

    const titleEl = document.createElement('p');
    titleEl.className = 'geo-popup-title';
    titleEl.textContent = point.title;

    const coordsEl = document.createElement('p');
    coordsEl.className = 'geo-popup-sub';
    coordsEl.textContent = `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;

    const inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.className = 'geo-popup-input';
    inputEl.value = point.title;
    inputEl.placeholder = 'Название района или ЖК';
    inputEl.setAttribute('aria-label', 'Название точки');

    const actionsEl = document.createElement('div');
    actionsEl.className = 'geo-popup-actions';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'geo-popup-btn';
    saveBtn.textContent = 'Сохранить';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'geo-popup-btn geo-popup-btn--danger';
    deleteBtn.textContent = 'Удалить';

    const commitTitle = () => {
      const nextTitle = inputEl.value.trim();
      if (nextTitle) {
        point.title = nextTitle;
        titleEl.textContent = nextTitle;
        saveState();
        renderCustomPointsList();
        marker.closePopup();
      }
    };

    saveBtn.addEventListener('click', commitTitle);
    inputEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitTitle();
      }
    });
    deleteBtn.addEventListener('click', () => {
      deleteCustomPoint(point.id);
    });

    actionsEl.append(saveBtn, deleteBtn);
    wrap.append(titleEl, coordsEl, inputEl, actionsEl);
    return wrap;
  };

  // Синхронизирует список пользовательских точек в левой панели
  const renderCustomPointsList = () => {
    if (!listScrollEl) {
      return;
    }
    listScrollEl.querySelectorAll('[data-custom-geo-item]').forEach((el) => el.remove());

    state.customPoints.forEach((point) => {
      const itemEl = document.createElement('a');
      itemEl.href = '#geography';
      itemEl.className = 'geo-item-link';
      itemEl.setAttribute('data-custom-geo-item', point.id);

      const rowEl = document.createElement('div');
      rowEl.className = 'geo-item-custom-row';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'geo-item-title';
      titleWrap.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = point.title;
      titleWrap.appendChild(nameSpan);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'geo-item-remove-btn';
      removeBtn.title = 'Удалить точку';
      removeBtn.setAttribute('aria-label', `Удалить точку ${point.title}`);
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        deleteCustomPoint(point.id);
      });

      const subEl = document.createElement('p');
      subEl.className = 'geo-item-sub';
      subEl.textContent = `Моя точка · ${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;

      rowEl.append(titleWrap, removeBtn);
      itemEl.append(rowEl, subEl);

      itemEl.addEventListener('click', (event) => {
        event.preventDefault();
        setActiveLink(itemEl);
        map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 12), { duration: 0.45 });
        const marker = customMarkerMap.get(point.id);
        if (marker) {
          marker.openPopup();
        }
      });

      listScrollEl.appendChild(itemEl);
    });
  };

  // Отрисовывает все пользовательские маркеры на карте
  const renderCustomPoints = () => {
    customPointsLayer.clearLayers();
    customMarkerMap.clear();

    state.customPoints.forEach((point) => {
      const marker = L.marker([point.lat, point.lng], {
        icon: createPinIcon(true),
        draggable: true,
      }).addTo(customPointsLayer);

      marker.bindPopup(() => createCustomPopupNode(point, marker));

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        point.lat = pos.lat;
        point.lng = pos.lng;
        saveState();
        renderCustomPointsList();
      });

      customMarkerMap.set(point.id, marker);
    });

    renderCustomPointsList();
  };

  // Отрисовывает линию / полигон территории в цвет кнопок (--accent-cta) и узлы в режиме рисования
  const renderTerritory = () => {
    territoryLayer.clearLayers();
    verticesLayer.clearLayers();
    removePreviewLine();

    if (state.territory.length >= 2) {
      if (state.territoryClosed && state.territory.length >= 3) {
        L.polygon(state.territory, {
          color: accentColor,
          weight: 3,
          opacity: 0.95,
          fillColor: accentColor,
          fillOpacity: 0.16,
          lineJoin: 'round',
        })
          .addTo(territoryLayer)
          .bindPopup(() =>
            createBasePopupNode(
              'Рабочая территория',
              `Обведено по ${state.territory.length} точкам. Выезд на замер бесплатный.`,
            ),
          );
      } else {
        L.polyline(state.territory, {
          color: accentColor,
          weight: 3,
          opacity: 0.95,
          lineJoin: 'round',
        }).addTo(territoryLayer);
      }
    }

    if (mode === 'draw') {
      state.territory.forEach((coords, index) => {
        const isFirst = index === 0 && !state.territoryClosed && state.territory.length >= 3;
        const vertexMarker = L.marker(coords, {
          icon: createVertexIcon(isFirst),
          draggable: true,
        }).addTo(verticesLayer);

        vertexMarker.on('drag', () => {
          const pos = vertexMarker.getLatLng();
          state.territory[index] = [pos.lat, pos.lng];
          territoryLayer.clearLayers();
          if (state.territory.length >= 2) {
            if (state.territoryClosed && state.territory.length >= 3) {
              L.polygon(state.territory, {
                color: accentColor,
                weight: 3,
                opacity: 0.95,
                fillColor: accentColor,
                fillOpacity: 0.16,
                lineJoin: 'round',
              }).addTo(territoryLayer);
            } else {
              L.polyline(state.territory, {
                color: accentColor,
                weight: 3,
                opacity: 0.95,
                lineJoin: 'round',
              }).addTo(territoryLayer);
            }
          }
        });

        vertexMarker.on('dragend', () => {
          saveState();
          renderTerritory();
        });

        // Клик по первому узлу замыкает контур территории
        if (isFirst) {
          vertexMarker.on('click', (event) => {
            L.DomEvent.stopPropagation(event);
            state.territoryClosed = true;
            saveState();
            renderTerritory();
            updateToolbarAndHints();
          });
        }
      });
    }
  };

  /** @param {'view' | 'point' | 'draw'} nextMode */
  const setMode = (nextMode) => {
    mode = nextMode;
    renderTerritory();
    updateToolbarAndHints();
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.getAttribute('data-geo-mode');
      if (nextMode === 'view' || nextMode === 'point' || nextMode === 'draw') {
        setMode(nextMode);
      }
    });
  });

  if (finishDrawBtn) {
    finishDrawBtn.addEventListener('click', () => {
      if (state.territory.length >= 3) {
        state.territoryClosed = true;
        saveState();
        renderTerritory();
        updateToolbarAndHints();
      }
    });
  }

  if (undoBtn) {
    undoBtn.addEventListener('click', () => {
      if (mode === 'draw' && state.territory.length > 0) {
        if (state.territoryClosed) {
          state.territoryClosed = false;
        } else {
          state.territory.pop();
        }
        saveState();
        renderTerritory();
        updateToolbarAndHints();
      } else if (mode === 'point' && state.customPoints.length > 0) {
        state.customPoints.pop();
        saveState();
        renderCustomPoints();
        updateToolbarAndHints();
      }
    });
  }

  if (clearTerritoryBtn) {
    clearTerritoryBtn.addEventListener('click', () => {
      state.territory = [];
      state.territoryClosed = false;
      saveState();
      renderTerritory();
      updateToolbarAndHints();
    });
  }

  if (clearPointsBtn) {
    clearPointsBtn.addEventListener('click', () => {
      state.customPoints = [];
      saveState();
      renderCustomPoints();
      updateToolbarAndHints();
    });
  }

  map.on('click', (event) => {
    const { lat, lng } = event.latlng;

    if (mode === 'point') {
      /** @type {CustomGeoPoint} */
      const newPoint = {
        id: `pt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: `Точка работ #${state.customPoints.length + 1}`,
        note: 'Мой объект',
        lat,
        lng,
      };
      state.customPoints.push(newPoint);
      saveState();
      renderCustomPoints();
      updateToolbarAndHints();

      const addedMarker = customMarkerMap.get(newPoint.id);
      if (addedMarker) {
        addedMarker.openPopup();
      }
      return;
    }

    if (mode === 'draw' && !state.territoryClosed) {
      state.territory.push([lat, lng]);
      saveState();
      renderTerritory();
      updateToolbarAndHints();
    }
  });

  // Пунктирная «резиновая» линия к курсору в режиме обводки территории
  map.on('mousemove', (event) => {
    if (mode !== 'draw' || state.territoryClosed || state.territory.length === 0) {
      removePreviewLine();
      return;
    }
    const lastVertex = state.territory[state.territory.length - 1];
    const cursorPos = /** @type {[number, number]} */ ([event.latlng.lat, event.latlng.lng]);
    if (!previewLine) {
      previewLine = L.polyline([lastVertex, cursorPos], {
        color: accentColor,
        weight: 2,
        opacity: 0.7,
        dashArray: '6, 6',
      }).addTo(map);
    } else {
      previewLine.setLatLngs([lastVertex, cursorPos]);
    }
  });

  map.on('mouseout', removePreviewLine);

  renderCustomPoints();
  renderTerritory();
  updateToolbarAndHints();
}

/**
 * Каталог видов натяжных потолков: описания, характеристики и пути к фотографиям.
 */
const CEILING_TYPES_DATA = {
  matte: {
    kicker: 'Классическая фактура',
    title: 'Матовые натяжные потолки',
    description:
      'Идеально ровная поверхность без отблесков и отражений — визуально не отличается от дорогой гипсокартонной покраски, но монтируется за один день и выдерживает до 100 литров воды при протечке.',
    specs: [
      'Полотна MSD Premium, Bauf 205 или Teqtum KM2 без запаха',
      'Не желтеет, не выгорает и легко моется мягкой салфеткой',
      'Подходит для спален, детских, гостиных и классических интерьеров',
    ],
    price: 'от 690 ₽/м²',
    image: '/media/ceiling_types/ceiling_matte.jpg',
  },
  gloss: {
    kicker: 'Визуальное расширение',
    title: 'Глянцевые натяжные потолки',
    description:
      'Лаковая фактура с высокой отражающей способностью: удваивает количество света от люстры и светильников и визуально приподнимает потолок в небольших помещениях, ванных комнатах и прихожих.',
    specs: [
      'Высокая отражающая способность и глубокий насыщенный цвет',
      'Не боится высокой влажности и перепадов температуры в санузлах',
      'Помогает сделать компактные комнаты светлее и просторнее',
    ],
    price: 'от 750 ₽/м²',
    image: '/media/ceiling_types/ceiling_gloss.jpg',
  },
  satin: {
    kicker: 'Мягкий перламутр',
    title: 'Сатиновые натяжные потолки',
    description:
      'Тонкий микрорельеф ткани даёт деликатное шелковистое свечение при дневном и вечернем свете без резких зеркальных бликов. Отличный компромисс между строгим матом и ярким глянцем.',
    specs: [
      'Нежный перламутровый оттенок, меняющийся в зависимости от угла света',
      'Поверхность с антистатическим покрытием не притягивает пыль',
      'Гармонично смотрится в спальнях, гостиных и светлых кухнях',
    ],
    price: 'от 740 ₽/м²',
    image: '/media/ceiling_types/ceiling_satin.jpg',
  },
  fabric: {
    kicker: 'Премиальный текстиль',
    title: 'Тканевые натяжные потолки',
    description:
      'Полиэстеровое полотно крупного плетения с полиуретановой пропиткой (Descor, Clipso). Устанавливается холодным способом без тепловой пушки, пропускает воздух и выдерживает отрицательные температуры.',
    specs: [
      'Монтаж без нагрева помещения — безопасно для мебели и растений',
      'Высокая прочность к случайным механическим касаниям',
      'Можно устанавливать на неотапливаемых лоджиях и в загородных домах',
    ],
    price: 'от 2 450 ₽/м²',
    image: '/media/works/work_descor_studio.jpg',
  },
  backlit: {
    kicker: 'Архитектурный свет',
    title: 'Потолки с подсветкой',
    description:
      'Парящий контур по периметру, встроенные световые линии Slott и скрытая закарнизная подсветка штор. Закладываю алюминиевые теплоотводящие профили и вывожу блоки питания в доступный люк.',
    specs: [
      'Лента 24V с высоким индексом цветопередачи (3000K / 4000K) и диммером',
      'Световые линии могут выступать основным освещением без люстры',
      'Сервисный доступ к драйверам без демонтажа потолка',
    ],
    price: 'от 1 650 ₽/м²',
    image: '/media/works/work_floating_bedroom.jpg',
  },
  'two-level': {
    kicker: 'Сложная геометрия',
    title: 'Двухуровневые натяжные потолки',
    description:
      'Конструкции с переходом уровня для чёткого разделения кухни и гостиной, обхода массивных вентиляционных коробов и создания ниш с мягким контурным освещением.',
    specs: [
      'Сборный алюминиевый каркас с идеальным углом 90° без провисаний',
      'Возможность комбинировать матовые, сатиновые и световые зоны',
      'Аккуратно скрывает ригели, балки и трассы кондиционеров',
    ],
    price: 'от 2 900 ₽/м.п.',
    image: '/media/ceiling_types/ceiling_two_level.jpg',
  },
  shadow: {
    kicker: 'Современный стандарт',
    title: 'Теневые натяжные потолки',
    description:
      'Черный алюминиевый профиль EuroKRAAB образует ровный 6-миллиметровый теневой зазор между полотном и стеной. Потолок выглядит монолитным и «парящим» без пластиковых плинтусов и резиновых вставок.',
    specs: [
      'Оригинальный профиль EuroKRAAB и запил всех углов строго под 45°',
      'Удобно перекрашивать или переклеивать обои без снятия потолка',
      'Выразительная графика примыкания к декоративным панелям и рейкам',
    ],
    price: 'от 1 150 ₽/м.п.',
    image: '/media/works/work_shadow_living.jpg',
  },
  gapless: {
    kicker: 'Без маскировочной ленты',
    title: 'Бесщелевые натяжные потолки',
    description:
      'Система KRAAB со встроенным шнуром прижимает полотно вплотную к ровной стене. Никаких декоративных вставок и зазоров по периметру — потолок смотрится как идеально выведенный гипсокартон.',
    specs: [
      'Плотное примыкание полотна к стене без зазора и плинтуса',
      'Отсутствие пластиковой вставки, которая со временем желтеет',
      'Лучше всего раскрывается на ровных окрашенных стенах',
    ],
    price: 'от 1 050 ₽/м.п.',
    image: '/media/works/work_lightlines_kitchen.jpg',
  },
  print: {
    kicker: 'Индивидуальный дизайн',
    title: 'Натяжные потолки с фотопечатью',
    description:
      'Интерьерная УФ-печать высокого разрешения экологичными чернилами: от лёгких облаков и фресок для детской до графичных паттернов и световых картин с внутренней LED-подсветкой.',
    specs: [
      'Экологичные УФ-чернила без запаха, стойкие к выцветанию и влаге',
      'Предварительная цветопроба фрагмента перед запуском полного полотна',
      'Печать на матовых, сатиновых и светопрозрачных (translucent) полотнах',
    ],
    price: 'от 1 950 ₽/м²',
    image: '/media/ceiling_types/ceiling_print.jpg',
  },
};

/**
 * Инициализация секции «Виды натяжных потолков» и модального окна с фото слева и описанием.
 */
function initCeilingTypesModal() {
  const section = document.getElementById('ceiling-types');
  const modal = document.getElementById('ceiling-type-modal');
  if (!section || !modal) {
    return;
  }

  const modalImg = /** @type {HTMLImageElement | null} */ (
    document.getElementById('ceiling-modal-img')
  );
  const modalKicker = document.getElementById('ceiling-modal-kicker');
  const modalTitle = document.getElementById('ceiling-modal-title');
  const modalDesc = document.getElementById('ceiling-modal-desc');
  const modalSpecs = document.getElementById('ceiling-modal-specs');
  const modalPrice = document.getElementById('ceiling-modal-price');
  const closeControls = modal.querySelectorAll('[data-ceiling-modal-close]');
  const ctaLink = modal.querySelector('[data-ceiling-modal-cta]');
  const closeBtn = /** @type {HTMLElement | null} */ (modal.querySelector('.css-modal-close'));
  /** @type {HTMLElement | null} */
  let lastFocusedCard = null;

  const openModal = (typeKey, cardEl) => {
    const item = CEILING_TYPES_DATA[/** @type {keyof typeof CEILING_TYPES_DATA} */ (typeKey)];
    if (!item) {
      return;
    }

    lastFocusedCard = cardEl instanceof HTMLElement ? cardEl : null;

    const cardImg = cardEl.querySelector('img');
    if (modalImg) {
      const cardSrc = cardImg instanceof HTMLImageElement ? cardImg.getAttribute('src') : '';
      modalImg.src = cardSrc || item.image;
      modalImg.alt = item.title;
    }
    if (modalKicker) {
      modalKicker.textContent = item.kicker;
    }
    if (modalTitle) {
      modalTitle.textContent = item.title;
    }
    if (modalDesc) {
      modalDesc.textContent = item.description;
    }
    if (modalPrice) {
      modalPrice.textContent = item.price;
    }
    if (modalSpecs) {
      modalSpecs.innerHTML = '';
      item.specs.forEach((specText) => {
        const li = document.createElement('li');
        li.textContent = specText;
        modalSpecs.appendChild(li);
      });
    }

    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (closeBtn) {
      closeBtn.focus({ preventScroll: true });
    }
  };

  const closeModal = (transferToNextModal = false) => {
    if (!modal.classList.contains('is-open')) {
      return;
    }
    modal.classList.remove('is-open');
    modal.hidden = true;

    if (!transferToNextModal) {
      document.body.style.overflow = '';
      if (lastFocusedCard) {
        lastFocusedCard.focus({ preventScroll: true });
      }
    }
    lastFocusedCard = null;
  };

  section.querySelectorAll('[data-ceiling-type]').forEach((cardEl) => {
    cardEl.addEventListener('click', () => {
      const typeKey = cardEl.getAttribute('data-ceiling-type');
      if (typeKey) {
        openModal(typeKey, cardEl);
      }
    });
  });

  closeControls.forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      closeModal(false);
    });
  });

  if (ctaLink) {
    ctaLink.addEventListener('click', () => {
      closeModal(true);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      event.preventDefault();
      closeModal();
    }
  });
}

/**
 * Инициализация модального окна «Контакты» (адрес, увеличиваемая карта Leaflet, телефон, мессенджеры).
 */
function initContactsModal() {
  const modal = document.getElementById('contacts-modal');
  const triggers = document.querySelectorAll('[data-contacts-modal-trigger]');
  if (!modal || !triggers.length) {
    return;
  }

  const card = document.getElementById('contacts-modal-card');
  const mapEl = document.getElementById('contacts-modal-map');
  const expandBtn = /** @type {HTMLButtonElement | null} */ (
    document.getElementById('contacts-map-expand-btn')
  );
  const closeControls = modal.querySelectorAll('[data-contacts-modal-close]');
  const closeBtn = /** @type {HTMLElement | null} */ (modal.querySelector('.css-modal-close'));
  /** @type {HTMLElement | null} */
  let lastTrigger = null;

  const ADDRESS_COORDS = /** @type {[number, number]} */ ([55.535615, 37.640704]);
  /** @type {L.Map | null} */
  let contactsMap = null;
  let isMapExpanded = false;

  const syncExpandButton = () => {
    if (card) {
      card.classList.toggle('is-map-expanded', isMapExpanded);
    }
    if (expandBtn) {
      expandBtn.setAttribute('aria-expanded', String(isMapExpanded));
      expandBtn.textContent = isMapExpanded ? 'Свернуть карту' : 'Увеличить карту';
    }
  };

  const ensureMapReady = () => {
    if (!mapEl || typeof L === 'undefined') {
      return;
    }
    if (!contactsMap) {
      contactsMap = L.map(mapEl, {
        center: ADDRESS_COORDS,
        zoom: 15,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18,
      }).addTo(contactsMap);

      const markerIcon = L.divIcon({
        className: 'geo-pin-wrapper',
        html: '<div class="geo-pin"></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
      });

      const marker = L.marker(ADDRESS_COORDS, { icon: markerIcon }).addTo(contactsMap);
      marker.bindPopup('<strong>Горизонт</strong><br>ул. Сухановская, 1 стр. 1');

      mapEl.addEventListener(
        'wheel',
        (event) => {
          event.stopPropagation();
        },
        { passive: true },
      );
    }

    window.requestAnimationFrame(() => {
      if (contactsMap) {
        contactsMap.invalidateSize();
        contactsMap.setView(ADDRESS_COORDS, isMapExpanded ? 16 : 15);
      }
    });
  };

  /** @param {EventTarget | null} trigger */
  const openModal = (trigger) => {
    const mobileNavToggle = document.getElementById('mobile-nav-toggle');
    if (mobileNavToggle instanceof HTMLInputElement && mobileNavToggle.checked) {
      mobileNavToggle.checked = false;
    }

    lastTrigger = trigger instanceof HTMLElement ? trigger : null;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    ensureMapReady();
    window.setTimeout(() => {
      if (contactsMap && modal.classList.contains('is-open')) {
        contactsMap.invalidateSize();
      }
    }, 180);

    if (closeBtn) {
      closeBtn.focus({ preventScroll: true });
    }
  };

  const closeModal = () => {
    if (!modal.classList.contains('is-open')) {
      return;
    }
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.body.style.overflow = '';

    if (isMapExpanded) {
      isMapExpanded = false;
      syncExpandButton();
    }

    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      openModal(trigger);
    });
  });

  closeControls.forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      closeModal();
    });
  });

  if (expandBtn) {
    expandBtn.addEventListener('click', () => {
      isMapExpanded = !isMapExpanded;
      syncExpandButton();
      window.setTimeout(() => {
        if (contactsMap) {
          contactsMap.invalidateSize();
          contactsMap.setView(ADDRESS_COORDS, isMapExpanded ? 16 : 15, { animate: true });
        }
      }, 220);
    });
  }

  window.addEventListener('resize', () => {
    if (contactsMap && modal.classList.contains('is-open')) {
      contactsMap.invalidateSize();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      event.preventDefault();
      closeModal();
    }
  });
}

/**
 * Модальное окно «Заявка отправлена».
 * Открывается после PRG-редиректа (?submitted=1) или при data-auto-open="true" от Django,
 * очищает query-параметр через history.replaceState, чтобы при обновлении страницы окно не открывалось повторно.
 */
function initSuccessModal() {
  const modal = document.getElementById('success-modal');
  if (!modal) {
    return;
  }

  const confirmBtn = modal.querySelector('.success-modal-btn');
  const closeControls = modal.querySelectorAll('[data-close-success-modal]');
  /** @type {HTMLElement | null} */
  let lastTrigger = null;

  /** @param {EventTarget | null} [trigger] */
  const openModal = (trigger) => {
    lastTrigger = trigger instanceof HTMLElement ? trigger : null;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (confirmBtn instanceof HTMLElement) {
      window.requestAnimationFrame(() => {
        confirmBtn.focus({ preventScroll: true });
      });
    }
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.hidden = true;
    modal.removeAttribute('data-auto-open');
    document.body.style.overflow = '';

    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    }
  };

  closeControls.forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      closeModal();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      event.preventDefault();
      closeModal();
    }
  });

  const params = new URLSearchParams(window.location.search);
  const openedByQuery = params.get('submitted') === '1';

  if (openedByQuery) {
    params.delete('submitted');
    const nextSearch = params.toString();
    const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', cleanUrl);
    openModal(null);
  } else if (modal.dataset.autoOpen === 'true') {
    openModal(null);
  } else {
    modal.classList.remove('is-open');
    modal.hidden = true;
  }

  window.SuccessModal = {
    open: openModal,
    close: closeModal,
  };
}

/**
 * Извлекает CSRF-токен Django из скрытого поля формы или cookie `csrftoken`.
 * @param {HTMLFormElement} form
 * @returns {string}
 */
function getCsrfToken(form) {
  const tokenInput = form.querySelector('input[name="csrfmiddlewaretoken"]');
  if (tokenInput instanceof HTMLInputElement && tokenInput.value) {
    return tokenInput.value;
  }

  const cookies = document.cookie ? document.cookie.split(';') : [];
  for (let i = 0; i < cookies.length; i += 1) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith('csrftoken=')) {
      return decodeURIComponent(cookie.slice('csrftoken='.length));
    }
  }
  return '';
}

/**
 * Показывает или скрывает статусный баннер формы безопасным способом (через textContent).
 * @param {HTMLElement | null} statusEl
 * @param {string} message
 * @param {'error' | 'success' | null} variant
 */
function setFormStatus(statusEl, message, variant) {
  if (!statusEl) {
    return;
  }
  statusEl.classList.remove('modal-form-status--error', 'modal-form-status--success');
  if (!message || !variant) {
    statusEl.textContent = '';
    statusEl.hidden = true;
    return;
  }
  statusEl.textContent = message;
  statusEl.classList.add(
    variant === 'error' ? 'modal-form-status--error' : 'modal-form-status--success',
  );
  statusEl.hidden = false;
}

/**
 * AJAX-отправка всех контактных форм сайта (form[data-ajax-form]) через Fetch API
 * без перезагрузки страницы: отправка CSRF-токена, валидация, индикация загрузки
 * и открытие #success-modal при успешном ответе сервера.
 */
function initAjaxContactForms() {
  const forms = document.querySelectorAll('form[data-ajax-form]');
  if (!forms.length) {
    return;
  }

  forms.forEach((formEl) => {
    if (!(formEl instanceof HTMLFormElement)) {
      return;
    }

    const statusEl = /** @type {HTMLElement | null} */ (
      formEl.querySelector('.modal-form-status')
    );
    const nameInput = /** @type {HTMLInputElement | null} */ (
      formEl.querySelector('input[name="send_name"], input[name="name"]')
    );
    const phoneInput = /** @type {HTMLInputElement | null} */ (
      formEl.querySelector('input[name="send_phone"], input[name="phone"]')
    );
    const submitBtn = /** @type {HTMLButtonElement | null} */ (
      formEl.querySelector('button[type="submit"]')
    );

    const clearFieldError = (input) => {
      if (!(input instanceof HTMLInputElement)) {
        return;
      }
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      const hint = input.nextElementSibling;
      if (hint instanceof HTMLElement && hint.classList.contains('field-error-hint') && hint.id === 'modal-phone-error') {
        hint.textContent = '';
      }
    };

    const markFieldError = (input, message) => {
      if (!(input instanceof HTMLInputElement)) {
        return;
      }
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      const hint = input.nextElementSibling;
      if (hint instanceof HTMLElement && hint.classList.contains('field-error-hint') && message) {
        hint.textContent = message;
      }
    };

    [nameInput, phoneInput].forEach((input) => {
      if (!input) {
        return;
      }
      input.addEventListener('input', () => {
        clearFieldError(input);
        setFormStatus(statusEl, '', null);
      });
    });

    formEl.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (formEl.dataset.submitting === 'true') {
        return;
      }

      clearFieldError(nameInput);
      clearFieldError(phoneInput);
      setFormStatus(statusEl, '', null);

      const trimmedName = nameInput ? nameInput.value.trim() : '';
      const subscriberDigits = phoneInput
        ? extractRussianSubscriberDigits(phoneInput.value)
        : '';

      if (nameInput && trimmedName.length < 2) {
        markFieldError(nameInput, 'Укажите имя (минимум 2 символа).');
        nameInput.focus();
        return;
      }

      if (phoneInput && subscriberDigits.length < 10) {
        markFieldError(phoneInput, 'Введите корректный номер телефона (+7 (999) 123-45-67).');
        phoneInput.focus();
        return;
      }

      if (!formEl.checkValidity()) {
        formEl.reportValidity();
        return;
      }

      const endpoint = formEl.dataset.ajaxUrl || formEl.getAttribute('action') || window.location.pathname;
      const csrfToken = getCsrfToken(formEl);
      const formData = new FormData(formEl);

      const submitLabelEl = submitBtn ? submitBtn.querySelector('span') || submitBtn : null;
      const originalLabel = submitLabelEl ? submitLabelEl.textContent : '';

      formEl.dataset.submitting = 'true';
      if (submitBtn) {
        submitBtn.disabled = true;
      }
      if (submitLabelEl) {
        submitLabelEl.textContent = 'Отправка...';
      }

      try {
        const response = await window.fetch(endpoint, {
          method: 'POST',
          body: formData,
          credentials: 'same-origin',
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            Accept: 'application/json',
            ...(csrfToken ? { 'X-CSRFToken': csrfToken } : {}),
          },
        });

        const payload = await response.json().catch(() => null);

        if (response.ok && payload && payload.ok) {
          formEl.reset();
          if (phoneInput) {
            phoneInput.value = '';
          }

          const isCallbackForm = Boolean(formEl.closest('#callback-modal'));
          if (isCallbackForm && window.CallbackModal && typeof window.CallbackModal.close === 'function') {
            window.CallbackModal.close();
          }

          if (window.SuccessModal && typeof window.SuccessModal.open === 'function') {
            window.SuccessModal.open(isCallbackForm ? null : submitBtn);
          }
          return;
        }

        const serverErrors = payload && payload.errors && typeof payload.errors === 'object'
          ? payload.errors
          : null;

        if (serverErrors) {
          if (Array.isArray(serverErrors.name) && serverErrors.name.length && nameInput) {
            markFieldError(nameInput, String(serverErrors.name[0]));
          }
          if (Array.isArray(serverErrors.phone) && serverErrors.phone.length && phoneInput) {
            markFieldError(phoneInput, String(serverErrors.phone[0]));
          }
        }

        const errorMessage =
          payload && typeof payload.message === 'string' && payload.message.trim()
            ? payload.message
            : 'Не удалось отправить заявку. Проверьте поля и попробуйте ещё раз.';
        setFormStatus(statusEl, errorMessage, 'error');
      } catch (_networkError) {
        setFormStatus(
          statusEl,
          'Ошибка соединения с сервером. Попробуйте ещё раз или позвоните нам напрямую.',
          'error',
        );
      } finally {
        delete formEl.dataset.submitting;
        if (submitBtn) {
          submitBtn.disabled = false;
        }
        if (submitLabelEl && originalLabel) {
          submitLabelEl.textContent = originalLabel;
        }
      }
    });
  });
}

function bootApp() {
  initMobileDrawer()
  resetModalsOnInitialLoad();
  initCallbackModal();
  initAjaxContactForms();
  initSuccessModal();
  initHeroParallax();
  initMyWorkSlider();
  initMessengerModal();
  initContactsModal();
  initCeilingCalculator();
  initGeographyMap();
  initCeilingTypesModal();
}

resetModalsOnInitialLoad();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApp);
} else {
  bootApp();
}
})();
