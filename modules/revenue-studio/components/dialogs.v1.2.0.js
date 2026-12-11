/**
 * Revenue Studio — Accessible Modal & Confirmation Dialogs (v1.0.0)
 * Enforces explicit Save and Cancel actions with isolated draft state.
 */

import { el } from '../core/utils.v1.2.0.js';
import { iconSvg } from '../core/icons.v1.2.0.js';

export function openModal({
  title,
  subtitle = '',
  body,
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  showSave = true,
  danger = false,
  wide = false,
  xl = false,
  onSave = null,
  onCancel = null,
}) {
  const overlay = el('div', {
    className: 'rs-modal-overlay',
    role: 'dialog',
    'aria-modal': 'true',
  });

  const sizeClass = xl ? ' is-xl' : (wide ? ' is-wide' : '');
  const panel = el('div', { className: `rs-modal${sizeClass}` });

  const close = () => {
    document.removeEventListener('keydown', onKey);
    overlay.remove();
  };

  const handleCancel = () => {
    close();
    if (typeof onCancel === 'function') onCancel();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') handleCancel();
  };
  document.addEventListener('keydown', onKey);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) handleCancel();
  });

  const header = el('div', { className: 'rs-modal-header' }, [
    el('div', {}, [
      el('h3', { className: 'rs-modal-title', text: title }),
      subtitle ? el('p', { className: 'rs-modal-subtitle', text: subtitle }) : null,
    ]),
    el('button', {
      type: 'button',
      className: 'rs-btn-icon',
      'aria-label': cancelLabel,
      html: iconSvg('x', 16),
      onClick: handleCancel,
    }),
  ]);

  const content = el('div', { className: 'rs-modal-body' });
  if (typeof body === 'function') {
    const built = body({ close });
    if (built instanceof Node) content.appendChild(built);
  } else if (body instanceof Node) {
    content.appendChild(body);
  } else if (typeof body === 'string') {
    content.appendChild(el('p', { text: body }));
  }

  const errorBox = el('div', { className: 'rs-form-error', style: { display: 'none' } });
  content.appendChild(errorBox);

  const footer = el('div', { className: 'rs-modal-footer' }, [
    el('button', {
      type: 'button',
      className: 'rs-btn rs-btn-secondary',
      text: cancelLabel,
      onClick: handleCancel,
    }),
    showSave
      ? el('button', {
          type: 'button',
          className: `rs-btn ${danger ? 'rs-btn-danger' : 'rs-btn-primary'}`,
          text: saveLabel,
          onClick: async () => {
            errorBox.style.display = 'none';
            errorBox.textContent = '';
            if (typeof onSave === 'function') {
              try {
                const res = await onSave();
                if (res === false) return;
                close();
              } catch (err) {
                errorBox.textContent = err?.message || 'Unable to save.';
                errorBox.style.display = 'block';
              }
            } else {
              close();
            }
          },
        })
      : null,
  ]);

  panel.append(header, content, footer);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);
  return { close, overlay, panel };
}

export function confirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    openModal({
      title,
      body: el('p', { className: 'rs-confirm-text', text: message }),
      saveLabel: confirmLabel,
      cancelLabel,
      danger,
      onSave: () => { resolve(true); },
      onCancel: () => { resolve(false); },
    });
  });
}

export function showToast(message, type = 'info') {
  let host = document.querySelector('.rs-toast-stack');
  if (!host) {
    host = el('div', { className: 'rs-toast-stack', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(host);
  }
  const toast = el('div', { className: `rs-toast is-${type}`, text: message });
  host.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}
