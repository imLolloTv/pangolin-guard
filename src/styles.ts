export const guardStyles = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

:host {
  display: contents;

  /* Universal neutral design tokens (inherits host variables if available) */
  --pg-font-sans: var(--font-sans, "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  --pg-font-mono: var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);

  --pg-bg: var(--bg, #0d0f14);
  --pg-surface: var(--surface, rgba(20, 23, 31, 0.82));
  --pg-surface-2: var(--surface-2, rgba(30, 35, 48, 0.65));
  --pg-fg: var(--fg, #f1f5f9);
  --pg-muted: var(--muted, #94a3b8);
  --pg-line: var(--line, rgba(255, 255, 255, 0.10));
  --pg-line-strong: var(--line-strong, rgba(255, 255, 255, 0.20));
  --pg-accent: var(--accent, #ffffff);
  --pg-accent-fg: #0d0f14;
  --pg-danger: var(--danger, #f43f5e);
  --pg-ok: var(--ok, #10b981);
  --pg-warn: var(--warn, #f59e0b);
  --pg-overlay-bg: rgba(6, 8, 12, 0.78);
  --pg-radius: 1rem;
  --pg-radius-btn: 0.625rem;
  --pg-card-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

/* Light mode support */
@media (prefers-color-scheme: light) {
  :host(:not(.dark)) {
    --pg-bg: var(--bg, #f8fafc);
    --pg-surface: var(--surface, rgba(255, 255, 255, 0.88));
    --pg-surface-2: var(--surface-2, rgba(241, 245, 249, 0.85));
    --pg-fg: var(--fg, #0f172a);
    --pg-muted: var(--muted, #64748b);
    --pg-line: var(--line, rgba(0, 0, 0, 0.09));
    --pg-line-strong: var(--line-strong, rgba(0, 0, 0, 0.18));
    --pg-accent: var(--accent, #0f172a);
    --pg-accent-fg: #ffffff;
    --pg-danger: var(--danger, #e11d48);
    --pg-ok: var(--ok, #059669);
    --pg-warn: var(--warn, #d97706);
    --pg-overlay-bg: rgba(248, 250, 252, 0.82);
    --pg-card-shadow: 0 24px 64px -12px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.8);
  }
}

:host-context(.dark) {
  --pg-bg: var(--bg, #0d0f14);
  --pg-surface: var(--surface, rgba(20, 23, 31, 0.82));
  --pg-surface-2: var(--surface-2, rgba(30, 35, 48, 0.65));
  --pg-fg: var(--fg, #f1f5f9);
  --pg-muted: var(--muted, #94a3b8);
  --pg-line: var(--line, rgba(255, 255, 255, 0.10));
  --pg-line-strong: var(--line-strong, rgba(255, 255, 255, 0.20));
  --pg-accent: var(--accent, #ffffff);
  --pg-accent-fg: #0d0f14;
  --pg-danger: var(--danger, #f43f5e);
  --pg-ok: var(--ok, #10b981);
  --pg-warn: var(--warn, #f59e0b);
  --pg-overlay-bg: rgba(6, 8, 12, 0.78);
  --pg-card-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

.pg-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background: var(--pg-overlay-bg);
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  color: var(--pg-fg);
  font-family: var(--pg-font-sans);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}

.pg-overlay *, .pg-overlay *::before, .pg-overlay *::after {
  box-sizing: border-box;
}

.pg-overlay ::selection {
  background-color: var(--pg-accent);
  color: var(--pg-accent-fg);
}

.pg-overlay.pg-visible {
  opacity: 1;
  pointer-events: auto;
}

.pg-card {
  width: 100%;
  max-width: 420px;
  background: var(--pg-surface);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid var(--pg-line);
  border-radius: 1.25rem;
  padding: 2.5rem 2.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 32px 80px -16px rgba(0, 0, 0, 0.65), 0 0 0 1px var(--pg-line), inset 0 1px 0 rgba(255, 255, 255, 0.15);
  transform: scale(0.96) translateY(8px);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
}

.pg-overlay.pg-visible .pg-card {
  transform: scale(1) translateY(0);
}

.pg-icon-wrapper {
  width: 3.75rem;
  height: 3.75rem;
  border-radius: 1rem;
  background: var(--pg-surface-2);
  border: 1px solid var(--pg-line-strong);
  color: var(--pg-fg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.25rem;
  box-shadow: 0 8px 24px -6px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}

.pg-icon-wrapper svg {
  width: 1.85rem;
  height: 1.85rem;
}

.pg-icon-wrapper:hover {
  border-color: var(--pg-fg);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px -6px rgba(0, 0, 0, 0.45);
}

.pg-logo-img {
  width: 3.75rem;
  height: 3.75rem;
  object-fit: contain;
  margin-bottom: 1.25rem;
  border-radius: 1rem;
}

.pg-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--pg-font-sans);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--pg-muted);
  background: var(--pg-surface-2);
  padding: 0.35rem 0.85rem;
  border-radius: 9999px;
  border: 1px solid var(--pg-line);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  margin-bottom: 1.1rem;
}

.pg-badge-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: var(--pg-warn);
  box-shadow: 0 0 10px var(--pg-warn);
  animation: pg-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pg-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}

.pg-title {
  margin: 0 0 0.5rem 0;
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--pg-fg);
  line-height: 1.2;
}

.pg-description {
  margin: 0 0 1.85rem 0;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--pg-muted);
  max-width: 340px;
}

.pg-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}

.pg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.85rem 1.35rem;
  font-family: var(--pg-font-sans);
  font-size: 0.84rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  border-radius: 0.75rem;
  cursor: pointer;
  white-space: nowrap;
  border: 1px solid transparent;
  outline: none;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  text-decoration: none;
}

.pg-btn:focus-visible {
  outline: 2px solid var(--pg-fg);
  outline-offset: 2px;
}

.pg-btn-primary {
  background: var(--pg-fg);
  color: var(--pg-bg);
  border-color: var(--pg-fg);
  box-shadow: 0 4px 14px -2px rgba(0, 0, 0, 0.35);
}

.pg-btn-primary:hover {
  background: transparent;
  color: var(--pg-fg);
  border-color: var(--pg-fg);
  box-shadow: 0 6px 20px -2px rgba(0, 0, 0, 0.4);
}

.pg-btn-primary:active {
  transform: scale(0.98);
}

.pg-btn-secondary {
  background: var(--pg-surface-2);
  color: var(--pg-fg);
  border: 1px solid var(--pg-line);
}

.pg-btn-secondary:hover:not(:disabled) {
  background: var(--pg-surface);
  border-color: var(--pg-line-strong);
}

.pg-btn-secondary:active:not(:disabled) {
  transform: scale(0.98);
}

.pg-btn-secondary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.pg-footer {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--pg-line);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-family: var(--pg-font-sans);
  font-size: 0.70rem;
  font-weight: 500;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--pg-muted);
}

.pg-spin {
  animation: pg-spin-kf 1s linear infinite;
}

@keyframes pg-spin-kf {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
`

