// Navigation and presentation only. The app retains ownership of each original node,
// including form handlers, authorization, filter state, and asynchronous updates.
const views = {
  inventory: [
    ['Stockroom', '.op382-stock-ledger'],
    ['Count stock', '#stockCountForm', 'section.panel'],
  ],
  pricing: [
    ['Current prices', '.owner-pricing-page'],
    ['Price history', '.op382-pricing > section:last-of-type'],
  ],
  sales: [
    ['Summary', '.op382-revenue'],
    ['Sales ledger', '.op382-sales-ledger'],
  ],
  team: [
    ['Staff accounts', '.op382-team-roster'],
    ['Invitations', '.op382-team-invite'],
    ['Owner approval', '.op382-team-security'],
  ],
};
const styles = {
  inventory: '.op382-inventory',
  suppliers: '.op382-supplier',
  pricing: '.op382-pricing',
  sales: '.op382-sales',
  team: '.op382-team',
  compare: '.op382-comparison',
  transactions: '.signature-journal951',
  discoveries: '.j330-review-workspace',
  smart: '#smartOperationsHub',
  profile: '.profile-layout',
};
const stateByRoot = new WeakMap();

export function mountNightOperations(root, page, scope = '') {
  if (!root) return;
  const previous = stateByRoot.get(root);
  const available = Object.hasOwn(styles, page);
  const stage = available ? root.querySelector(styles[page]) : null;
  if (!stage) { stateByRoot.delete(root); return; }
  if (stage.hasAttribute('data-night-ops-stage')) return;
  stage.setAttribute('data-night-ops-stage', page);
  const panels = (Object.hasOwn(views, page) ? views[page] : []).flatMap(([label, selector, ancestor]) => {
    const match = root.querySelector(selector);
    const panel = ancestor ? match?.closest(ancestor) : match;
    return panel && !panel.hidden ? [{ label, panel }] : [];
  });
  if (panels.length < 2) { stateByRoot.delete(root); return; }

  const doc = stage.ownerDocument;
  const tablist = doc.createElement('div');
  tablist.className = 'night-ops-switch';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Page views');
  stage.before(tablist);
  const activate = (index, focus = false) => {
    panels.forEach(({ panel, tab }, i) => {
      const selected = i === index;
      panel.toggleAttribute('data-night-ops-inactive', !selected);
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
    });
    stateByRoot.set(root, { page, scope, index });
    if (focus) panels[index].tab.focus();
  };
  panels.forEach((entry, i) => {
    const { panel, label } = entry;
    const tab = doc.createElement('button');
    entry.tab = tab;
    tab.type = 'button';
    tab.className = 'night-ops-tab';
    tab.textContent = label;
    tab.id = `night-ops-${page}-tab-${i}`;
    panel.id ||= `night-ops-${page}-pane-${i}`;
    panel.setAttribute('data-night-ops-panel', '');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    tab.addEventListener('click', () => activate(i));
    tab.addEventListener('keydown', (event) => {
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (i + 1) % panels.length; break;
        case 'ArrowLeft': next = (i + panels.length - 1) % panels.length; break;
        case 'Home': next = 0; break;
        case 'End': next = panels.length - 1; break;
        default: return;
      }
      event.preventDefault();
      activate(next, true);
    });
    tablist.append(tab);
  });
  // Follow a focused form or control if a business workflow makes it active.
  // No business action is initiated by switching panels.
  panels.forEach(({ panel }, i) => panel.addEventListener('focusin', () => activate(i)));
  const remembered = previous?.page === page && previous.scope === scope ? previous.index : 0;
  activate(remembered < panels.length ? remembered : 0);
}
