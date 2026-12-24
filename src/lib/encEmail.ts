let lastAnnouncement = '';
const resetTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const originalLabels = new WeakMap<HTMLElement, { text: string; ariaLabel: string | null }>();

function announceToScreenReader(message: string): void {
  let liveRegion = document.getElementById('aria-live-region');

  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.id = 'aria-live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    document.body.appendChild(liveRegion);
  }

  let nextMessage = message;
  if (nextMessage === lastAnnouncement) {
    nextMessage += '\u00A0';
  }
  lastAnnouncement = nextMessage;

  liveRegion.textContent = '';
  requestAnimationFrame(() => {
    if (liveRegion) {
      liveRegion.textContent = nextMessage;
    }
  });
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    announceToScreenReader('Email address copied to clipboard.');
    return true;
  } catch {
    announceToScreenReader('Failed to copy email address.');
    return false;
  }
}

export function decodeBase64Email(encoded: string): string | null {
  try {
    const decoded = atob(encoded.trim());
    return decoded.includes('@') ? decoded : null;
  } catch {
    return null;
  }
}

function handleActivate(btn: HTMLElement, email: string): void {
  if (!originalLabels.has(btn)) {
    originalLabels.set(btn, {
      text: btn.textContent ?? '',
      ariaLabel: btn.getAttribute('aria-label'),
    });
  }

  const prevTimer = resetTimers.get(btn);
  if (prevTimer) clearTimeout(prevTimer);

  copyToClipboard(email).then((copied) => {
    const original = originalLabels.get(btn);
    btn.textContent = copied ? 'Copied!' : 'Copy failed';
    btn.setAttribute('data-copied', copied ? 'true' : 'false');

    const timer = setTimeout(() => {
      if (original) {
        btn.textContent = original.text;
        if (original.ariaLabel) {
          btn.setAttribute('aria-label', original.ariaLabel);
        } else {
          btn.removeAttribute('aria-label');
        }
      }
      btn.removeAttribute('data-copied');
    }, 2000);
    resetTimers.set(btn, timer);
  });
}

export function initEncryptedEmail(): void {
  const buttons = document.querySelectorAll<HTMLElement>('.enc-email');

  buttons.forEach((btn) => {
    if (btn.dataset.encInitialized === 'true') return;

    const encoded = btn.getAttribute('data-enc');
    if (!encoded) return;

    const email = decodeBase64Email(encoded);
    if (!email) return;

    btn.dataset.encInitialized = 'true';

    btn.addEventListener('click', (event: MouseEvent) => {
      event.preventDefault();
      handleActivate(btn, email);
    });

    if (btn.tagName !== 'BUTTON') {
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');

      btn.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          handleActivate(btn, email);
        }
        if (event.key === ' ') {
          event.preventDefault();
        }
      });

      btn.addEventListener('keyup', (event: KeyboardEvent) => {
        if (event.key === ' ') {
          handleActivate(btn, email);
        }
      });
    }
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('astro:page-load', initEncryptedEmail);
}