// =============================================================
// uiManager.js — DOM: barra risorse, schede, acquisti, albero, modali
// Ogni scheda ha build() (struttura) e una lista di updater (valori live).
// =============================================================
import {
  ATTRIBUTES, BALANCE, ELEMENTS, ELEMENT_ORDER, EQUIPMENT, EQUIP_SLOTS, SKILL_BRANCHES, SKILL_TREE,
  TECHNIQUES, TECHNIQUES_BY_ID, formatDuration, formatNumber, skillDesc, statText, triggerText, weakTo,
} from '../data/gameData.js';
import {
  attributePrice, buyAttribute, buyNode, canAfford, canRebirth, equipItem, equipTechnique, exportSave,
  forgeItem, game, hardReset, importSave, isTechniqueUnlocked, nodeState, on, performRebirth,
  rebirthReward, saveGame, setAutoAdvance, setBuyAmount, setElement, setLanguage,
} from '../state/gameState.js';
import { LANGS, getLang, t } from '../i18n/i18n.js';
import { ICON_FOR, icon } from '../render/icons.js';

const fmt = formatNumber;
const $ = (sel) => document.querySelector(sel);

/** Piccolo costruttore DOM: el('div', {class:'x', text:'y', onclick}, ...figli) */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'style') node.style.cssText = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const ch of children.flat()) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(ch instanceof Node ? ch : document.createTextNode(String(ch)));
  }
  return node;
}

/** Etichetta elemento: icona + nome. */
const elemChip = (id) => el('span', { class: 'chip' }, icon(id), t(`el.${id}`));

/** Titolo di sezione con icona. */
const heading = (iconName, text, tag = 'h3') => el(tag, {}, iconName && icon(iconName), text);

export class UIManager {
  constructor(loop) {
    this.loop = loop;
    this.activeTab = 'battle';
    this.updaters = [];
    this.logLines = [];
    this.dirty = true;

    this.tabRoot = $('#tab-content');
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => this.showTab(btn.dataset.tab));
    });

    on('change', (d) => { if (!d || d.structural !== false) this.dirty = true; });
    on('reset', () => { this.dirty = true; });
    on('lang', () => { this.applyStatic(); this.renderLog(); this.dirty = true; });
    on('log', (entry) => this.pushLog(entry));

    this.mountStaticIcons();
    this.buildLangSwitch();
    this.applyStatic();
    this.buildStatus();
    this.showTab('battle');
    setInterval(() => this.tick(), 200);
  }

  // -------------------------------------------------------------
  // Testi e icone statici di index.html
  // -------------------------------------------------------------
  mountStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((slot) => {
      slot.replaceWith(icon(slot.dataset.icon, Number(slot.dataset.size) || 16));
    });
  }

  applyStatic() {
    document.title = t('meta.docTitle');
    document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach((n) => { n.title = t(n.dataset.i18nTitle); });
    document.querySelectorAll('#lang-switch button').forEach((b) => b.classList.toggle('selected', b.dataset.lang === getLang()));
  }

  buildLangSwitch() {
    const box = $('#lang-switch');
    box.replaceChildren(...Object.keys(LANGS).map((code) => el('button', {
      class: 'btn small', 'data-lang': code, title: LANGS[code], text: code.toUpperCase(),
      onclick: () => setLanguage(code),
    })));
  }

  // -------------------------------------------------------------
  // Ciclo di aggiornamento
  // -------------------------------------------------------------
  tick() {
    if (this.dirty) {
      this.dirty = false;
      this.buildTab();
    }
    this.updateStatus();
    for (const fn of this.updaters) fn();
  }

  showTab(id) {
    this.activeTab = id;
    document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === id));
    this.buildTab();
  }

  buildTab() {
    this.updaters = [];
    this.tabRoot.replaceChildren();
    const builders = { battle: this.buildBattle, camp: this.buildCamp, seal: this.buildSeal, options: this.buildOptions };
    builders[this.activeTab].call(this, this.tabRoot);
    for (const fn of this.updaters) fn();
  }

  /** Registra un aggiornamento live. */
  live(fn) { this.updaters.push(fn); }

  // -------------------------------------------------------------
  // Barra risorse + stato del giocatore
  // -------------------------------------------------------------
  buildStatus() {
    this.res = {
      coins: $('#res-coins'), iron: $('#res-iron'), scroll: $('#res-scroll'), seal: $('#res-seal'), wave: $('#res-wave'),
      hpFill: $('#hp-fill'), hpText: $('#hp-text'), ckFill: $('#ck-fill'), ckText: $('#ck-text'), shield: $('#shield-text'),
    };
  }

  updateStatus() {
    const s = game.state;
    const p = this.loop.combat.player;
    const st = this.loop.stats;
    const r = this.res;
    r.coins.textContent = fmt(s.coins);
    r.iron.textContent = fmt(s.materials.iron);
    r.scroll.textContent = fmt(s.materials.scroll);
    r.seal.textContent = fmt(s.seal.points);
    r.wave.textContent = t('res.waveDetail', { n: s.wave, max: s.maxWave, best: s.bestWave });
    r.hpFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    r.hpText.textContent = `${fmt(Math.max(0, p.hp))} / ${fmt(p.maxHp)}`;
    r.ckFill.style.width = `${(p.chakra / st.maxChakra) * 100}%`;
    r.ckText.textContent = `${fmt(p.chakra)} / ${fmt(st.maxChakra)}`;
    r.shield.textContent = p.shield > 0 ? t('status.shield', { v: fmt(p.shield) }) : '';
  }

  pushLog(entry) {
    this.logLines.unshift(entry);
    this.logLines.length = Math.min(this.logLines.length, 7);
    this.renderLog();
  }

  renderLog() {
    $('#log').replaceChildren(...this.logLines.map((l) => el('li', { class: `log-${l.kind}`, text: t(l.key, l.params) })));
  }

  // -------------------------------------------------------------
  // Scheda: Combattimento
  // -------------------------------------------------------------
  buildBattle(root) {
    const s = game.state;
    const st = this.loop.stats;

    // infusione elementale
    const elemRow = el('div', { class: 'elem-row' },
      ELEMENT_ORDER.map((id) => el('button', {
        class: `btn elem-btn ${s.element === id ? 'selected' : ''}`,
        onclick: () => setElement(id),
      }, icon(id), t(`el.${id}`))));
    const cur = ELEMENTS[s.element];
    root.append(
      el('section', { class: 'card' },
        heading(s.element, t('battle.element')),
        elemRow,
        el('p', { class: 'hint' },
          `${t('battle.strong')} `, elemChip(cur.beats), ` (x${(1.5 + st.elemBonus).toFixed(2)}) · ${t('battle.weak')} `,
          elemChip(weakTo(s.element)), ' (x0.75)')),
    );

    // slot tecniche
    const slots = el('div', { class: 'slot-row' });
    for (let i = 0; i < 2; i++) {
      const locked = i >= st.techSlots;
      const id = s.techniques.equipped[i];
      const tech = id && TECHNIQUES_BY_ID[id];
      slots.append(el('div', { class: `slot ${locked ? 'locked' : ''}` },
        el('div', { class: 'slot-label', text: t('battle.slot', { n: i + 1 }) }),
        locked
          ? el('div', { class: 'slot-name muted', text: t('battle.slotLocked') })
          : tech
            ? el('div', {},
                el('div', { class: 'slot-name' }, icon(tech.element || s.element), t(`tech.${tech.id}`)),
                el('div', { class: 'muted small', text: triggerText(tech) }),
                el('button', { class: 'btn tiny', text: t('battle.remove'), onclick: () => equipTechnique(i, null) }))
            : el('div', { class: 'slot-name muted', text: t('battle.empty') })));
    }
    root.append(el('section', { class: 'card' }, heading('scroll', t('battle.equipped')), slots));

    // elenco tecniche
    const list = el('div', { class: 'list' });
    for (const tech of TECHNIQUES) {
      const unlocked = isTechniqueUnlocked(tech.id);
      const slotIdx = s.techniques.equipped.indexOf(tech.id);
      list.append(el('div', { class: `row ${unlocked ? '' : 'locked'}` },
        el('div', { class: 'row-main' },
          el('div', { class: 'row-title' }, t(`tech.${tech.id}`), ' ',
            tech.element ? elemChip(tech.element) : el('span', { class: 'chip' }, icon(s.element), t('battle.infusion'))),
          el('div', { class: 'small' }, `${triggerText(tech)} — ${t(`tech.${tech.id}.desc`)}`),
          !unlocked && el('div', { class: 'small muted', text: t('battle.unlockAt', { n: tech.unlockWave }) })),
        unlocked && el('div', { class: 'row-actions' },
          [0, 1].map((i) => el('button', {
            class: `btn small ${slotIdx === i ? 'selected' : ''}`,
            text: t('battle.slot', { n: i + 1 }),
            disabled: i >= st.techSlots || slotIdx === i,
            onclick: () => equipTechnique(i, tech.id),
          })))));
    }
    root.append(el('section', { class: 'card' }, heading('scroll', t('battle.learned')), list));

    // opzioni e statistiche
    const auto = el('input', { type: 'checkbox', id: 'auto-adv', onchange: (e) => setAutoAdvance(e.target.checked) });
    auto.checked = s.settings.autoAdvance;
    const statsBox = el('div', { class: 'stat-grid' });
    this.live(() => {
      const x = this.loop.stats;
      statsBox.replaceChildren(
        ...[
          ['kunai', 'sk.atk', fmt(x.atk)], ['wind', 'sk.aps', x.aps.toFixed(2)],
          ['fire', 'sk.crit', x.critUnlocked ? `${Math.round(x.critChance * 100)}%` : '—'],
          ['shield', 'sk.def', fmt(x.def)], ['heart', 'sk.hp', fmt(x.maxHp)], ['chakra', 'sk.chakra', fmt(x.maxChakra)],
          ['coin', 'sk.coins', `x${x.coinMult.toFixed(2)}`], ['tent', 'sk.companion', x.companion ? `${Math.round(x.companion * 100)}%` : '—'],
        ].map(([ic, k, v]) => el('div', { class: 'stat' }, el('span', {}, icon(ic), t(k)), el('b', { text: v }))),
      );
    });
    root.append(el('section', { class: 'card' },
      heading('shuriken', t('battle.shinobi')),
      el('label', { class: 'toggle', for: 'auto-adv' }, auto, ` ${t('battle.auto')}`),
      statsBox));
  }

  // -------------------------------------------------------------
  // Scheda: Accampamento
  // -------------------------------------------------------------
  buildCamp(root) {
    const s = game.state;
    const amount = s.settings.buyAmount;

    const toggle = el('div', { class: 'seg' },
      [1, 10].map((n) => el('button', { class: `btn small ${amount === n ? 'selected' : ''}`, text: `x${n}`, onclick: () => setBuyAmount(n) })));

    const attrList = el('div', { class: 'list' });
    for (const a of Object.values(ATTRIBUTES)) {
      const lvl = el('span', { class: 'lvl' });
      const btn = el('button', { class: 'btn buy', onclick: () => buyAttribute(a.id, amount) });
      attrList.append(el('div', { class: 'row' },
        el('div', { class: 'row-main' },
          el('div', { class: 'row-title' }, icon(ICON_FOR.attr[a.id], 24), t(`attr.${a.id}`), ' ', lvl),
          el('div', { class: 'small', text: t(`attr.${a.id}.desc`) })),
        el('div', { class: 'row-actions' }, btn)));
      this.live(() => {
        const price = attributePrice(a.id, amount);
        lvl.textContent = t('camp.lv', { n: game.state.attrs[a.id] });
        btn.replaceChildren(icon('coin'), t('camp.buy', { n: amount, cost: fmt(price) }));
        btn.disabled = game.state.coins < price;
      });
    }
    root.append(el('section', { class: 'card' },
      el('div', { class: 'card-head' }, heading('tent', t('camp.training')), toggle),
      attrList));

    // fucina
    const forge = el('div', { class: 'forge' });
    for (const slot of EQUIP_SLOTS) {
      const col = el('div', { class: 'forge-col' }, heading(ICON_FOR.slot[slot], t(`slot.${slot}`), 'h4'));
      for (const item of EQUIPMENT.filter((e) => e.slot === slot)) {
        const owned = s.equipment.owned.includes(item.id);
        const equipped = s.equipment.equipped[slot] === item.id;
        const cost = el('div', { class: 'small cost' },
          el('span', {}, icon('coin'), fmt(item.cost.coins)),
          item.cost.iron && el('span', {}, icon('iron'), item.cost.iron),
          item.cost.scroll && el('span', {}, icon('scroll'), item.cost.scroll));
        let action;
        if (equipped) action = el('span', { class: 'chip equipped', text: t('camp.equipped') });
        else if (owned) action = el('button', { class: 'btn small', text: t('camp.equip'), onclick: () => equipItem(item.id) });
        else {
          action = el('button', { class: 'btn small', text: t('camp.forgeBtn'), onclick: () => forgeItem(item.id) });
          this.live(() => { action.disabled = !canAfford(item.cost); });
        }
        col.append(el('div', { class: `item ${equipped ? 'is-equipped' : ''}` },
          el('div', { class: 'row-title', text: t(`item.${item.id}`) }),
          el('div', { class: 'small', text: statText(item.stats) }),
          !owned && cost,
          action));
      }
      forge.append(col);
    }
    root.append(el('section', { class: 'card' },
      heading('iron', t('camp.forge')),
      el('p', { class: 'hint', text: t('camp.forgeHint') }),
      forge));
  }

  // -------------------------------------------------------------
  // Scheda: Sigillo (Rebirth + Albero)
  // -------------------------------------------------------------
  buildSeal(root) {
    const s = game.state;
    const info = el('p', {});
    const btn = el('button', { class: 'btn big seal', onclick: () => this.confirmRebirth() }, icon('seal'), t('seal.button'));
    this.live(() => {
      const ok = canRebirth();
      btn.disabled = !ok;
      info.textContent = ok
        ? t('seal.ready', { w: game.state.maxWave, n: rebirthReward() })
        : t('seal.notReady', { min: BALANCE.rebirthMinWave, w: game.state.maxWave });
    });
    root.append(el('section', { class: 'card seal-card' },
      heading('seal', t('seal.title')),
      el('p', { class: 'hint', text: t('seal.hint') }),
      info, btn,
      el('p', { class: 'small muted', text: t('seal.stats', { r: s.seal.rebirths, t: s.seal.totalEarned }) })));

    const tree = el('div', { class: 'tree' });
    for (const branch of SKILL_BRANCHES) {
      const col = el('div', { class: `tree-col branch-${branch}` }, heading(ICON_FOR.branch[branch], t(`branch.${branch}`), 'h4'));
      for (const node of SKILL_TREE.filter((n) => n.branch === branch)) {
        const ns = nodeState(node.id);
        const b = el('button', { class: 'btn small', onclick: () => buyNode(node.id) });
        this.live(() => {
          const x = nodeState(node.id);
          b.disabled = !x.affordable;
          b.textContent = x.maxed ? t('seal.maxed') : !x.reqMet ? t('seal.locked') : t('seal.learn', { n: x.cost });
        });
        col.append(el('div', { class: `node ${ns.maxed ? 'maxed' : ''} ${ns.reqMet ? '' : 'locked'} ${ns.level > 0 ? 'owned' : ''}` },
          el('div', { class: 'row-title' }, t(`skill.${node.id}`), ' ', el('span', { class: 'lvl', text: `${ns.level}/${node.max}` })),
          ns.level > 0 && el('div', { class: 'small', text: t('seal.current', { d: skillDesc(node, ns.level) }) }),
          !ns.maxed && el('div', { class: `small ${ns.level > 0 ? 'muted' : ''}` },
            ns.level > 0 ? t('seal.next', { d: skillDesc(node, ns.level + 1) }) : skillDesc(node, 1)),
          b));
      }
      tree.append(col);
    }
    root.append(el('section', { class: 'card' }, heading('seal', t('seal.tree')), tree));
  }

  async confirmRebirth() {
    const ok = await this.confirm(t('seal.title'), t('seal.confirm', { n: rebirthReward() }));
    if (ok) performRebirth();
  }

  // -------------------------------------------------------------
  // Scheda: Opzioni (lingua, salvataggi)
  // -------------------------------------------------------------
  buildOptions(root) {
    const s = game.state;

    root.append(el('section', { class: 'card' },
      heading('scroll', t('opt.language')),
      el('div', { class: 'btn-row' }, Object.entries(LANGS).map(([code, name]) => el('button', {
        class: `btn ${getLang() === code ? 'selected' : ''}`, text: name, onclick: () => setLanguage(code),
      })))));

    const area = el('textarea', { class: 'save-area', rows: '6', spellcheck: 'false', placeholder: t('opt.placeholder') });
    const msg = el('p', { class: 'small' });
    const file = el('input', { type: 'file', accept: '.json,application/json', class: 'hidden' });
    file.addEventListener('change', async () => {
      const f = file.files[0];
      if (!f) return;
      area.value = await f.text();
      file.value = '';
      this.doImport(area.value, msg);
    });

    root.append(el('section', { class: 'card' },
      heading('gear', t('opt.save')),
      el('p', { class: 'hint', text: t('opt.autosave', { t: new Date(s.lastSave).toLocaleTimeString() }) }),
      el('div', { class: 'btn-row' },
        el('button', { class: 'btn', text: t('opt.saveNow'), onclick: () => { saveGame(); msg.textContent = t('opt.saved'); } }),
        el('button', {
          class: 'btn', text: t('opt.export'),
          onclick: async () => {
            const json = exportSave();
            area.value = json;
            const blob = new Blob([json], { type: 'application/json' });
            const a = el('a', { href: URL.createObjectURL(blob), download: `shinobi-save-${new Date().toISOString().slice(0, 10)}.json` });
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            try { await navigator.clipboard.writeText(json); msg.textContent = t('opt.exported'); } catch { msg.textContent = t('opt.exportedFile'); }
          },
        }),
        el('button', { class: 'btn', text: t('opt.importText'), onclick: () => this.doImport(area.value, msg) }),
        el('button', { class: 'btn', text: t('opt.importFile'), onclick: () => file.click() })),
      area, file, msg));

    root.append(el('section', { class: 'card danger-zone' },
      heading('fire', t('opt.reset')),
      el('p', { class: 'hint', text: t('opt.resetHint') }),
      el('button', {
        class: 'btn danger', text: t('opt.reset'),
        onclick: async () => {
          if (await this.confirm(t('opt.reset'), t('opt.resetConfirm'))) hardReset();
        },
      })));

    const st = s.stats;
    root.append(el('section', { class: 'card' },
      heading('shuriken', t('opt.stats')),
      el('div', { class: 'stat-grid' },
        [['st.kills', fmt(st.kills)], ['st.bosses', fmt(st.bossKills)], ['st.coins', fmt(st.coinsEarned)],
          ['st.deaths', fmt(st.deaths)], ['st.best', s.bestWave], ['st.rituals', s.seal.rebirths], ['st.time', formatDuration(st.playTime)]]
          .map(([k, v]) => el('div', { class: 'stat' }, el('span', { text: t(k) }), el('b', { text: String(v) }))))));
  }

  doImport(text, msg) {
    if (!text.trim()) { msg.textContent = t('opt.noText'); return; }
    const res = importSave(text);
    msg.textContent = res.ok ? t('opt.importOk') : t(res.error);
  }

  // -------------------------------------------------------------
  // Modali
  // -------------------------------------------------------------
  modal(title, body, buttons) {
    return new Promise((resolve) => {
      const root = $('#modal');
      const close = (v) => { root.classList.add('hidden'); root.replaceChildren(); resolve(v); };
      root.replaceChildren(el('div', { class: 'modal-box card' },
        el('h3', { text: title }),
        body,
        el('div', { class: 'btn-row' }, buttons.map(([label, value, cls]) => el('button', { class: `btn ${cls || ''}`, text: label, onclick: () => close(value) })))));
      root.classList.remove('hidden');
    });
  }

  confirm(title, text) {
    return this.modal(title, el('p', { text }), [[t('modal.cancel'), false], [t('modal.confirm'), true, 'seal']]);
  }

  showOfflineReport(r) {
    const away = t('offline.away', { t: formatDuration(r.seconds) }).replace(/\.$/, '')
      + (r.effective < r.seconds ? t('offline.counted', { t: formatDuration(r.effective) }) : '') + '.';
    const body = el('div', {},
      el('p', { text: away }),
      el('p', { text: t('offline.text') }),
      el('ul', { class: 'offline-list' },
        el('li', {}, icon('shuriken'), t('offline.kills', { n: fmt(r.kills) })),
        el('li', {}, icon('coin'), t('offline.coins', { n: fmt(r.coins) })),
        el('li', {}, icon('iron'), t('offline.iron', { n: fmt(r.iron) }))));
    return this.modal(t('offline.title'), body, [[t('offline.resume'), true, 'seal']]);
  }
}
