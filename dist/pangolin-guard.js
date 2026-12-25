(()=>{var{defineProperty:x,getOwnPropertyNames:z,getOwnPropertyDescriptor:j}=Object,J=Object.prototype.hasOwnProperty;function M(r){return this[r]}var B=(r)=>{var e=(l??=new WeakMap).get(r),a;if(e)return e;if(e=x({},"__esModule",{value:!0}),r&&typeof r==="object"||typeof r==="function"){for(var g of z(r))if(!J.call(e,g))x(e,g,{get:M.bind(r,g),enumerable:!(a=j(r,g))||a.enumerable})}return l.set(r,e),e},l;var Y=(r)=>r;function K(r,e){this[r]=Y.bind(null,e)}var q=(r,e)=>{for(var a in e)x(r,a,{get:e[a],enumerable:!0,configurable:!0,set:K.bind(e,a)})};var Q={};q(Q,{PangolinGuard:()=>b});var u=`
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
`;var d={shield:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',external:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',refresh:'<svg class="pg-icon-refresh" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>',lock:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'};var k=500,C=15000,P=2500;function s(r){return r.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function m(r,e,a){let g=r.trim();if(!g)return console.warn(`[PangolinGuard] Invalid ${a}: empty value. Falling back to "${e}".`),e;if(/^\s*javascript:/i.test(g)||/^\s*data:/i.test(g))return console.warn(`[PangolinGuard] Blocked unsafe ${a} protocol. Falling back to "${e}".`),e;return g}function y(r,e,a){if(r===void 0)return e;if(!Number.isFinite(r)||r<k)return console.warn(`[PangolinGuard] Invalid ${a} (${String(r)}). Must be >= ${k}ms. Falling back to ${e}ms.`),e;return Math.floor(r)}class b{config;hostElement=null;shadowRoot=null;overlayElement=null;btnPrimary=null;btnSecondary=null;descElement=null;iconRefresh=null;isAuthenticating=!1;isChecking=!1;isVisible=!1;pendingShow=!1;checkTimer=null;fastPollTimer=null;broadcastChannel=null;domObserver=null;constructor(r={}){let e=r.healthUrl??"/api/health",a=r.authUrl??"/auth-callback.html",g=r.logoUrl?.trim();this.config={appName:r.appName?.trim()||(typeof document<"u"?document.title.trim():"")||"Application",subTitle:r.subTitle?.trim()||"Protected Access // Pangolin SSO",description:r.description?.trim()||"This application is protected by Pangolin reverse proxy. Sign in with your credentials to unlock access.",logoUrl:g?m(g,"","logoUrl")||void 0:void 0,loginLabel:r.loginLabel?.trim()||"Sign in with Pangolin",reopenLabel:r.reopenLabel?.trim()||"Reopen sign-in tab",retryLabel:r.retryLabel?.trim()||"Verify session",checkingLabel:r.checkingLabel?.trim()||"Checking session...",footerText:r.footerText?.trim()||"Protected by Pangolin SSO",healthUrl:m(e,"/api/health","healthUrl"),authUrl:m(a,"/auth-callback.html","authUrl"),storageKey:r.storageKey?.trim()||"pangolin_auth_event",broadcastChannel:r.broadcastChannel?.trim()||"pangolin_auth",pollInterval:y(r.pollInterval,C,"pollInterval"),authPollInterval:y(r.authPollInterval,P,"authPollInterval"),debug:r.debug??!1,bypassLocalhost:r.bypassLocalhost??!0}}isLocalhost(){if(typeof window>"u")return!1;let r=window.location.hostname;return r==="localhost"||r==="127.0.0.1"||r==="[::1]"||r==="::1"||r.endsWith(".localhost")}log(...r){if(this.config.debug)console.log("[PangolinGuard]",...r)}init(){if(this.config.bypassLocalhost&&this.isLocalhost()){this.log("Localhost detected: PangolinGuard bypassed in local environment.");return}this.interceptFetch(),this.setupListeners(),this.mountDOM(),this.setupObserver(),this.checkAuth(),this.checkTimer=setInterval(()=>{this.checkAuth()},this.config.pollInterval)}interceptFetch(){if(typeof window>"u"||!window.fetch)return;let r=window.fetch.bind(window),e=this;window.fetch=Object.assign(async function(...a){try{let g=await r(...a);if(g.redirected){let p=g.url||"";if(p.includes("/auth/")||p.includes("pangolin")||p.startsWith("http")&&!p.includes(window.location.hostname))e.log("Fetch redirected to Pangolin proxy:",p),e.show()}else if(g.status===401||g.status===403)e.log("Fetch blocked with status:",g.status),e.show();return g}catch(g){let p=typeof a[0]==="string"?a[0]:a[0]?.url||"";if(e.log("Fetch failed (possible Pangolin CORS redirect):",p),p.startsWith("/")||p.includes(window.location.hostname))e.checkAuth();throw g}},{preconnect:r.preconnect})}mountDOM(){if(this.hostElement&&this.hostElement.isConnected)return;if(!document.body){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>this.mountDOM());else setTimeout(()=>this.mountDOM(),20);return}if(!this.hostElement){this.hostElement=document.createElement("div"),this.hostElement.setAttribute("id","pangolin-guard-root"),this.shadowRoot=this.hostElement.attachShadow({mode:"open"});let r=document.createElement("style");r.textContent=u;let e=document.createElement("div");e.className="pg-overlay",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-labelledby","pg-title");let a=s(this.config.appName),g=s(this.config.subTitle),p=s(this.config.description),v=s(this.config.authUrl),w=s(this.config.loginLabel),i=s(this.config.retryLabel),n=s(this.config.footerText),t=this.config.logoUrl?`<img src="${s(this.config.logoUrl)}" alt="${a}" class="pg-logo-img" />`:`<div class="pg-icon-wrapper">${d.shield}</div>`;e.innerHTML=`
        <div class="pg-card">
          ${t}
          <div class="pg-badge">
            <span class="pg-badge-dot"></span>
            <span>${g}</span>
          </div>
          <h2 id="pg-title" class="pg-title">${a}</h2>
          <p class="pg-description" id="pg-desc">${p}</p>
          <div class="pg-actions">
            <a href="${v}" target="_blank" rel="noopener noreferrer" class="pg-btn pg-btn-primary" id="pg-btn-login">
              ${d.external}
              <span id="pg-login-text">${w}</span>
            </a>
            <button type="button" class="pg-btn pg-btn-secondary" id="pg-btn-retry">
              ${d.refresh}
              <span id="pg-retry-text">${i}</span>
            </button>
          </div>
          <div class="pg-footer">
            ${d.lock}
            <span>${n}</span>
          </div>
        </div>
      `,this.shadowRoot.appendChild(r),this.shadowRoot.appendChild(e),this.overlayElement=e,this.btnPrimary=e.querySelector("#pg-btn-login"),this.btnSecondary=e.querySelector("#pg-btn-retry"),this.descElement=e.querySelector("#pg-desc"),this.iconRefresh=e.querySelector(".pg-icon-refresh"),this.btnPrimary?.addEventListener("click",(o)=>this.handleOpenAuth(o)),this.btnSecondary?.addEventListener("click",()=>this.checkAuth())}if(!this.hostElement.isConnected&&document.body)document.body.appendChild(this.hostElement);if(this.pendingShow||this.isVisible)this.overlayElement?.classList.add("pg-visible")}ensureAttached(){if(!this.hostElement||!document.body)return;if(!this.hostElement.isConnected)this.log("Re-attaching hostElement to document.body..."),document.body.appendChild(this.hostElement)}setupObserver(){try{if(this.domObserver=new MutationObserver(()=>{if((this.isVisible||this.pendingShow)&&this.hostElement&&!this.hostElement.isConnected&&document.body)this.log("Detected node removal by framework hydration, re-attaching..."),document.body.appendChild(this.hostElement)}),document.body)this.domObserver.observe(document.body,{childList:!0});else document.addEventListener("DOMContentLoaded",()=>{if(document.body&&this.domObserver)this.domObserver.observe(document.body,{childList:!0})})}catch{}}handleOpenAuth(r){this.isAuthenticating=!0;let e=this.shadowRoot?.querySelector("#pg-login-text");if(e)e.textContent=this.config.reopenLabel;if(this.startFastPolling(),!r)try{window.open(this.config.authUrl,"_blank")}catch{window.location.href=this.config.authUrl}}startFastPolling(){if(this.fastPollTimer)return;this.log("Starting fast polling while external auth tab is open..."),this.fastPollTimer=setInterval(()=>{this.checkAuth()},this.config.authPollInterval)}stopFastPolling(){if(this.fastPollTimer)clearInterval(this.fastPollTimer),this.fastPollTimer=null}async checkAuth(){if(this.isLocalhost()&&this.config.bypassLocalhost)return this.hide(),!0;if(this.isChecking)return!1;this.isChecking=!0,this.setCheckingUI(!0);try{this.log("Checking auth at:",this.config.healthUrl);let r=await fetch(this.config.healthUrl,{cache:"no-store",headers:{Accept:"application/json"}});if(r.redirected)return this.log("Healthcheck request redirected (Pangolin redirect)"),this.show(),!1;if(r.status===401||r.status===403)return this.log("Healthcheck failed with status:",r.status),this.show(),!1;let e=r.headers.get("content-type")||"";if(!e.includes("application/json"))return this.log("Healthcheck returned non-JSON Content-Type:",e),this.show(),!1;let a=await r.json().catch(()=>null);if(a?.needsAuth||a?.status==="unauthorized")return this.log("Healthcheck payload indicates invalid session:",a),this.show(),!1;return this.log("Valid session confirmed"),this.hide(),!0}catch(r){return this.log("Healthcheck error:",r),this.show(),!1}finally{this.isChecking=!1,this.setCheckingUI(!1)}}setCheckingUI(r){if(!this.shadowRoot)return;if(r){if(this.iconRefresh?.classList.add("pg-spin"),this.btnSecondary)this.btnSecondary.disabled=!0;let e=this.shadowRoot.querySelector("#pg-retry-text");if(e)e.textContent=this.config.checkingLabel}else{if(this.iconRefresh?.classList.remove("pg-spin"),this.btnSecondary)this.btnSecondary.disabled=!1;let e=this.shadowRoot.querySelector("#pg-retry-text");if(e)e.textContent=this.config.retryLabel}}show(){this.isVisible=!0,this.pendingShow=!0,this.mountDOM(),this.ensureAttached(),this.overlayElement?.classList.add("pg-visible"),window.dispatchEvent(new CustomEvent("pangolin:unauthorized")),window.dispatchEvent(new CustomEvent("pangolin:auth_required"))}hide(){this.isVisible=!1,this.pendingShow=!1,this.overlayElement?.classList.remove("pg-visible"),this.stopFastPolling(),this.isAuthenticating=!1;let r=this.shadowRoot?.querySelector("#pg-login-text");if(r)r.textContent=this.config.loginLabel;window.dispatchEvent(new CustomEvent("pangolin:authorized"))}setupListeners(){try{this.broadcastChannel=new BroadcastChannel(this.config.broadcastChannel),this.broadcastChannel.onmessage=(r)=>{if(r.data?.type==="PANGOLIN_AUTH_SUCCESS")this.log("Received BroadcastChannel auth event"),this.checkAuth()}}catch{}window.addEventListener("message",(r)=>{if(r.data?.type==="PANGOLIN_AUTH_SUCCESS")this.log("Received window.postMessage auth event"),this.checkAuth()}),window.addEventListener("storage",(r)=>{if(r.key===this.config.storageKey)this.log("Received localStorage auth event:",r.key),this.checkAuth()}),document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")this.log("Document became visible, re-checking session..."),this.checkAuth()}),window.addEventListener("pangolin:check_auth",()=>{this.checkAuth()})}destroy(){if(this.checkTimer)clearInterval(this.checkTimer);if(this.stopFastPolling(),this.domObserver?.disconnect(),this.domObserver=null,this.broadcastChannel)try{this.broadcastChannel.close()}catch{}this.hostElement?.remove(),this.hostElement=null}}function f(r){if(r===void 0||r===null||r==="")return;return Number(r)}function c(r){if(r===void 0||r===null||r==="")return;if(typeof r==="boolean")return r;if(r==="true")return!0;if(r==="false")return!1;return}function h(r){if(!r)return{};let e={};for(let[a,g]of Object.entries(r))if(g!==void 0&&g!=="")e[a]=g;return e}if(typeof window<"u"){let r=function(){let i=document.currentScript||document.querySelector("script[data-pangolin-guard]")||document.querySelector('script[src*="pangolin-guard"]'),n={};if(i&&i.dataset){let t=i.dataset;n={appName:t.appName,subTitle:t.subTitle,description:t.description,logoUrl:t.logoUrl,loginLabel:t.loginLabel,reopenLabel:t.reopenLabel,retryLabel:t.retryLabel,checkingLabel:t.checkingLabel,footerText:t.footerText,healthUrl:t.healthUrl,authUrl:t.authUrl,storageKey:t.storageKey,broadcastChannel:t.broadcastChannel,pollInterval:f(t.pollInterval),authPollInterval:f(t.authPollInterval),debug:c(t.debug),bypassLocalhost:c(t.bypassLocalhost)}}if(typeof window<"u"&&Array.isArray(window.__next_s)){let t=window.__next_s.find((o)=>Array.isArray(o)&&typeof o[0]==="string"&&o[0].includes("pangolin-guard"));if(t&&t[1]){let o=t[1];n={...n,appName:n.appName??o["data-app-name"],subTitle:n.subTitle??o["data-sub-title"],description:n.description??o["data-description"],logoUrl:n.logoUrl??o["data-logo-url"],loginLabel:n.loginLabel??o["data-login-label"],reopenLabel:n.reopenLabel??o["data-reopen-label"],retryLabel:n.retryLabel??o["data-retry-label"],checkingLabel:n.checkingLabel??o["data-checking-label"],footerText:n.footerText??o["data-footer-text"],healthUrl:n.healthUrl??o["data-health-url"],authUrl:n.authUrl??o["data-auth-url"],storageKey:n.storageKey??o["data-storage-key"],broadcastChannel:n.broadcastChannel??o["data-broadcast-channel"],pollInterval:n.pollInterval??f(o["data-poll-interval"]),authPollInterval:n.authPollInterval??f(o["data-auth-poll-interval"]),debug:n.debug??c(o["data-debug"]),bypassLocalhost:n.bypassLocalhost??c(o["data-bypass-localhost"])}}}return h(n)};window.PangolinGuard=b;let e=h(window.__PANGOLIN_GUARD_DEFAULTS__),a=r(),g=h(window.PangolinGuardConfig),p={...e,...a,...g};if((document.currentScript||document.querySelector("script[data-pangolin-guard]")||document.querySelector('script[src*="pangolin-guard"]'))?.dataset?.autoInit!=="false"){let i=new b(p);window.PangolinGuardInstance=i,i.init()}}})();
