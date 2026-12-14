(() => {
  const nav = document.querySelector('[data-section-nav]');
  if (!nav) return;

  const title = nav.closest('.page__inner-wrap').querySelector('header');
  title.before(nav);
  if (document.body.classList.contains('section-page--hide-title')) {
    const titleLink = title.querySelector('.page__title a');
    if (titleLink) titleLink.tabIndex = -1;
  }

  const panels = Array.from(document.querySelectorAll('[data-section-panel]'));
  if (!panels.length) return;

  function panelOf(fragment) {
    return document.getElementById(fragment.slice(1))?.closest('[data-section-panel]');
  }

  const links = Array.from(nav.querySelectorAll('a'));
  const tabs = links.filter((link) => link.pathname === window.location.pathname)
    .map((link) => ({ link, panel: link.hash ? panelOf(link.hash) : panels[0] }));
  if (tabs.length !== panels.length || panels.some((panel) => !tabs.some((tab) => tab.panel === panel))) return;

  const hasTablist = links.length === tabs.length;
  if (hasTablist) {
    const list = nav.querySelector('ul');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', nav.getAttribute('aria-label'));
    tabs.forEach(({ link, panel }, index) => {
      link.parentElement.setAttribute('role', 'presentation');
      link.id = 'section-tab-' + index;
      panel.id = 'section-panel-' + index;
      link.setAttribute('role', 'tab');
      link.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', link.id);
      panel.tabIndex = 0;
    });
  }

  function show(selected) {
    for (const { link, panel } of tabs) {
      const active = panel === selected.panel;
      panel.hidden = !active;
      link.removeAttribute('aria-current');
      if (hasTablist) {
        link.setAttribute('aria-selected', String(active));
        link.tabIndex = active ? 0 : -1;
      } else if (active) {
        link.setAttribute('aria-current', link.hash ? 'location' : 'page');
      }
    }
  }

  function activate(tab) {
    if (window.location.href !== tab.link.href) history.pushState(null, '', tab.link.href);
    show(tab);
  }

  function syncLocation() {
    const target = document.getElementById(window.location.hash.slice(1));
    const panel = target?.closest('[data-section-panel]');
    const wasHidden = panel?.hidden;
    show(tabs.find((tab) => tab.panel === panel) || tabs[0]);
    if (wasHidden) target.scrollIntoView();
  }

  for (const tab of tabs) {
    tab.link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate(tab);
    });
  }

  if (hasTablist) {
    nav.addEventListener('keydown', (event) => {
      const index = tabs.findIndex(({ link }) => link === event.target);
      if (index < 0) return;

      const last = tabs.length - 1;
      const next = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last,
        ' ': index,
      }[event.key];
      if (next === undefined) return;

      event.preventDefault();
      activate(tabs[next]);
      tabs[next].link.focus();
    });
  }

  window.addEventListener('hashchange', syncLocation);
  syncLocation();
})();
