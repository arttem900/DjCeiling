(function () {
  'use strict';

  /**
   * Модальное окно «Заявка отправлена» для интеграции с Django.
   *
   * Варианты запуска после успешной отправки формы в Django:
   * 1. Рендерить окно с классом `is-open` или `data-auto-open="true"` внутри `{% if messages %}`.
   * 2. Выполнить redirect с query-параметром `?submitted=1` — скрипт откроет окно
   *    и аккуратно очистит URL через history.replaceState, чтобы при F5 окно не появлялось снова.
   * 3. Вызвать вручную из JS: `window.SuccessModal.open()`.
   */
  function initSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (!modal) {
      return;
    }

    const confirmBtn = modal.querySelector('.success-modal-btn');
    const closeControls = modal.querySelectorAll('[data-close-success-modal]');
    const openTriggers = document.querySelectorAll('[data-open-success-modal]');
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

    openTriggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        openModal(trigger);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        event.preventDefault();
        closeModal();
      }
    });

    // Поддержка PRG-редиректа из Django (например: redirect('/?submitted=1'))
    const params = new URLSearchParams(window.location.search);
    const openedByQuery = params.get('submitted') === '1';

    if (openedByQuery) {
      params.delete('submitted');
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', cleanUrl);
      openModal(null);
    } else if (modal.classList.contains('is-open') || modal.dataset.autoOpen === 'true') {
      openModal(null);
    }

    window.SuccessModal = {
      open: openModal,
      close: closeModal,
    };
  }

  document.addEventListener('DOMContentLoaded', initSuccessModal);
})();
