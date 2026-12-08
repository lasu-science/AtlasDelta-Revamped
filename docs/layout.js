// ═══════════════════════════════════════════════════════
// layout.js — Concha de la aplicación: Sidebar + Topbar
// ═══════════════════════════════════════════════════════

// Modelo de navegación. La key es lo que cada página pasa como
// "active" al bootear.
var NAV_GROUPS = [
  { section: 'Aprender', items: [
    { key: 'library', icon: '▤', label: 'Biblioteca', href: 'library.html' }
  ]},
  { section: 'Crear', items: [
    { key: 'models',    icon: '▦', label: 'Modelos',    href: 'workspace.html' },
    { key: 'documents', icon: '¶', label: 'Documentos', href: 'workspace.html#documents' },
    { key: 'plots',     icon: '∿', label: 'Gráficas',   href: 'workspace.html#plots' },
    { key: 'articles',  icon: '✦', label: 'Artículos',  href: 'workspace.html#articles', adminOnly: true }
  ]},
  { section: 'Ajustes', items: [
    { key: 'settings', icon: '⚙', label: 'Copiloto', href: 'settings.html' }
  ]}
];

// ── Dropdown (menú flotante) ──────────────────────────
var _openDropdown = null;
function closeDropdown(){
  if (_openDropdown) {
    _openDropdown.wrap.classList.remove('open');
    _openDropdown = null;
  }
}
if (!window._dropdownInit) {
  window._dropdownInit = true;
  document.addEventListener('click', closeDropdown);
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeDropdown(); });
}

function Dropdown(triggerContent, items, opts) {
  opts = opts || {};
  var wrap = h('div', {className:'dropdown' + (opts.align === 'right' ? ' dropdown-right' : '')});

  var trigger = h('button', {
    className: opts.triggerClass || 'dropdown-trigger',
    type: 'button',
    'aria-haspopup': 'menu'
  }, triggerContent);

  var menu = h('div', {className:'dropdown-menu', role: 'menu'});

  items.forEach(function(it) {
    if (it === 'divider') { menu.appendChild(h('div', {className:'dropdown-divider'})); return; }
    if (it && it.section)  { menu.appendChild(h('div', {className:'dropdown-section'}, it.section)); return; }
    if (it && it.custom)   { menu.appendChild(it.custom); return; }

    var cls = 'dropdown-item' + (it.tone ? ' tone-'+it.tone : '');
    var body = [
      it.icon ? h('span', {className:'dropdown-item-icon'}, it.icon) : null,
      h('span', {className:'dropdown-item-body'},
        h('span', {className:'dropdown-item-label'}, it.label),
        it.hint ? h('span', {className:'dropdown-item-hint'}, it.hint) : null
      ),
      it.badge ? h('span', {className:'dropdown-item-badge'}, it.badge) : null
    ];
    var el = it.href
      ? h('a', {className: cls, href: it.href, role: 'menuitem'}, body)
      : h('button', {
          className: cls, type: 'button', role: 'menuitem',
          onClick: function(){ closeDropdown(); if (it.onClick) it.onClick(); }
        }, body);
    menu.appendChild(el);
  });

  wrap.appendChild(trigger);
  wrap.appendChild(menu);

  trigger.addEventListener('click', function(e){
    e.stopPropagation();
    var isOpen = wrap.classList.contains('open');
    closeDropdown();
    if (!isOpen) {
      wrap.classList.add('open');
      _openDropdown = { wrap: wrap };
    }
  });

  return wrap;
}

// ── Sidebar ───────────────────────────────────────────
function Sidebar(activeKey) {
  var user = getUser();
  var admin = isAdmin();

  var sidebar = h('aside', {className: 'sidebar', id: 'app-sidebar'});

  // Brand
  sidebar.appendChild(
    h('a', {className: 'sidebar-brand', href: 'index.html'},
      'AtlasDelta',
      h('span', {className: 'mark'}, 'Δ'),
      h('span', {className: 'sub'}, 'revamped')
    )
  );

  // Buscador / command palette
  sidebar.appendChild(
    h('button', {
      className: 'sidebar-search',
      type: 'button',
      onClick: function(){ openCommandPalette(); }
    },
      h('span', {className: 'ico'}, '⌕'),
      h('span', {}, 'Buscar…'),
      h('kbd', {}, '⌘K')
    )
  );

  // Grupos
  NAV_GROUPS.forEach(function(group) {
    var items = group.items.filter(function(it){ return !it.adminOnly || admin; });
    if (!items.length) return;
    var sec = h('div', {className: 'sidebar-section'},
      h('div', {className: 'sidebar-section-label'}, group.section)
    );
    items.forEach(function(it) {
      var isActive = it.key === activeKey;
      sec.appendChild(
        h('a', {
          className: 'sidebar-item' + (isActive ? ' active' : ''),
          href: it.href
        },
          h('span', {className: 'ico'}, it.icon),
          h('span', {className: 'label'}, it.label),
          it.badge ? h('span', {className: 'badge'}, it.badge) : null
        )
      );
    });
    sidebar.appendChild(sec);
  });

  // Footer con usuario
  var footer = h('div', {className: 'sidebar-footer'});

  if (user) {
    var initial = (user.email || '?')[0].toUpperCase();
    var userBtn = Dropdown(
      [
        h('span', {className: 'sidebar-avatar'}, initial),
        h('span', {className: 'info'},
          h('span', {className: 'email'}, user.email),
          h('span', {className: 'role'}, admin ? 'Administrador' : 'Usuario')
        ),
        h('span', {className: 'caret'}, '▾')
      ],
      [
        { label: 'Abrir workspace', icon: '▸', href: 'workspace.html' },
        { label: 'Configuración',   icon: '⚙', href: 'settings.html' },
        'divider',
        { label: 'Ver sitio público', icon: '↗', href: 'library.html' },
        { label: 'Cerrar sesión',     icon: '⏻', tone: 'danger', onClick: signOut }
      ],
      { triggerClass: 'sidebar-user', align: 'right' }
    );
    footer.appendChild(userBtn);
  } else {
    footer.appendChild(
      h('a', {className: 'sidebar-item', href: 'auth.html'},
        h('span', {className: 'ico'}, '○'),
        h('span', {className: 'label'}, 'Iniciar sesión')
      )
    );
    footer.appendChild(
      h('a', {className: 'sidebar-item', href: 'auth.html', style: {color:'var(--primary)'}},
        h('span', {className: 'ico'}, '＋'),
        h('span', {className: 'label'}, 'Crear cuenta')
      )
    );
  }

  sidebar.appendChild(footer);
  return sidebar;
}

// ── Topbar ────────────────────────────────────────────
// crumbs: [{label, href?}, ...] — el último se marca como actual.
// actions: nodo | [nodos] | fn que devuelve nodos
function Topbar(crumbs, actions) {
  var crumbNodes = [];
  (crumbs || []).forEach(function(c, i) {
    if (i > 0) crumbNodes.push(h('span', {className: 'sep'}, '/'));
    if (i === (crumbs.length - 1) || !c.href) {
      crumbNodes.push(h('span', {className: 'current'}, c.label));
    } else {
      crumbNodes.push(h('a', {href: c.href}, c.label));
    }
  });

  var actWrap = h('div', {className: 'topbar-actions'});
  var list = typeof actions === 'function' ? actions() : actions;
  if (list) {
    if (!Array.isArray(list)) list = [list];
    list.forEach(function(a){ if (a) actWrap.appendChild(a); });
  }

  return h('div', {className: 'topbar'},
    h('button', {
      className: 'mobile-toggle',
      type: 'button',
      onClick: function(){
        var sb = document.getElementById('app-sidebar');
        var bd = document.getElementById('sidebar-backdrop');
        if (sb) sb.classList.toggle('open');
        if (bd) bd.classList.toggle('open');
      }
    }, '☰'),
    h('nav', {className: 'topbar-crumbs'}, crumbNodes),
    actWrap
  );
}

// ── Command Palette (⌘K) ──────────────────────────────
function openCommandPalette() {
  if (document.getElementById('cmd-overlay')) return;

  // Aplana el NAV + algunas acciones extra en comandos.
  var commands = [];
  NAV_GROUPS.forEach(function(g){
    g.items.forEach(function(it){
      if (it.adminOnly && !isAdmin()) return;
      commands.push({ label: it.label, hint: g.section, icon: it.icon, href: it.href });
    });
  });
  commands.push({ label: 'Configuración del copiloto', hint: 'Ajustes', icon: '⚙', href: 'settings.html' });
  commands.push({ label: 'Inicio',                     hint: 'Navegación', icon: '⌂', href: 'index.html' });
  if (getUser()) commands.push({ label: 'Cerrar sesión', hint: 'Cuenta', icon: '⏻', danger: true, onClick: signOut });

  var overlay = h('div', {className: 'cmd-overlay', id: 'cmd-overlay'});
  var input = h('input', {
    className: 'cmd-input',
    placeholder: 'Buscar o ir a…',
    autofocus: true
  });
  var list = h('div', {className: 'cmd-list'});

  var filtered = commands.slice();
  var activeIdx = 0;

  function render() {
    list.innerHTML = '';
    if (!filtered.length) {
      list.appendChild(h('div', {className: 'cmd-empty'}, 'Sin resultados.'));
      return;
    }
    filtered.slice(0, 40).forEach(function(c, i) {
      var item = h('button', {
        className: 'cmd-item' + (i === activeIdx ? ' active' : ''),
        type: 'button',
        onClick: function(){ runCommand(c); }
      },
        h('span', {className: 'cmd-item-icon'}, c.icon || '·'),
        h('span', {className: 'cmd-item-body'},
          h('span', {className: 'cmd-item-label'}, c.label),
          h('span', {className: 'cmd-item-hint'}, c.hint)
        )
      );
      list.appendChild(item);
    });
  }

  function runCommand(c) {
    closePalette();
    if (c.onClick) c.onClick();
    else if (c.href) location.href = c.href;
  }

  function closePalette() {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') { closePalette(); return; }
    if (e.key === 'ArrowDown') { activeIdx = Math.min(activeIdx+1, filtered.length-1); render(); e.preventDefault(); }
    if (e.key === 'ArrowUp')   { activeIdx = Math.max(activeIdx-1, 0); render(); e.preventDefault(); }
    if (e.key === 'Enter')     { if (filtered[activeIdx]) runCommand(filtered[activeIdx]); }
  }

  input.addEventListener('input', function() {
    var q = input.value.trim().toLowerCase();
    filtered = commands.filter(function(c){
      return (c.label + ' ' + (c.hint||'')).toLowerCase().indexOf(q) >= 0;
    });
    activeIdx = 0;
    render();
  });

  overlay.addEventListener('click', function(e){ if (e.target === overlay) closePalette(); });
  document.addEventListener('keydown', onKey);

  var card = h('div', {className: 'cmd-card'},
    h('div', {className: 'cmd-head'},
      h('span', {className: 'cmd-head-icon'}, '⌕'),
      input
    ),
    list
  );
  overlay.appendChild(card);
  document.body.appendChild(overlay);
  render();
  setTimeout(function(){ input.focus(); }, 30);
}

// Atajo global: ⌘K / Ctrl+K
document.addEventListener('keydown', function(e){
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openCommandPalette();
  }
});

