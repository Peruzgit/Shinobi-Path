// =============================================================
// i18n.js — traduzioni IT / EN
// t('chiave', { param }) — un parametro può essere { key, params }
// per essere tradotto a sua volta (es. nomi di boss nei log).
// =============================================================

export const LANGS = { it: 'Italiano', en: 'English' };

const DICT = {
  it: {
    'meta.title': 'Sentiero dello Shinobi',
    'meta.docTitle': 'Sentiero dello Shinobi — Auto-battler a ondate',

    'res.coins': 'Monete', 'res.iron': 'Ferro', 'res.scroll': 'Pergamene', 'res.seal': 'Punti Sigillo', 'res.wave': 'Ondata',
    'res.waveDetail': '{n} (max {max} / record {best})',

    'tab.battle': 'Combattimento', 'tab.camp': 'Accampamento', 'tab.seal': 'Sigillo', 'tab.options': 'Opzioni',
    'status.hp': 'HP', 'status.chakra': 'Chakra', 'status.shield': 'Scudo {v}', 'log.title': 'Diario',

    'el.fire': 'Fuoco', 'el.wind': 'Vento', 'el.lightning': 'Fulmine', 'el.earth': 'Terra', 'el.water': 'Acqua',
    'biome.forest': 'Radura della Foresta', 'biome.bridge': 'Ponte sul Fiume', 'biome.canyon': 'Gola di Pietra',
    'boss.forest': 'Capo dei Briganti', 'boss.bridge': 'Guardiano del Ponte', 'boss.canyon': 'Signore della Gola',
    'enemy.bandit': 'Brigante', 'enemy.wolf': 'Lupo Grigio', 'enemy.crow': 'Corvo Ombra', 'enemy.golem': 'Golem di Pietra', 'enemy.wisp': 'Spirito del Fiume',

    'attr.atk': 'Attacco', 'attr.atk.desc': '+3 danno base',
    'attr.spd': 'Velocità', 'attr.spd.desc': '+4% attacchi al secondo',
    'attr.chakra': 'Chakra Max', 'attr.chakra.desc': '+8 chakra max, +4% rigenerazione',
    'attr.def': 'Difesa', 'attr.def.desc': '+2 difesa, +15 HP',

    'tech.fireball': 'Sfera Ardente', 'tech.fireball.desc': 'Colpo da 400% ATK al primo nemico.',
    'tech.windblade': 'Lame del Vento', 'tech.windblade.desc': '120% ATK a tutti i nemici.',
    'tech.thunder': 'Lancia del Tuono', 'tech.thunder.desc': '250% ATK, sempre critico.',
    'tech.rockwall': 'Muro di Roccia', 'tech.rockwall.desc': 'Scudo pari al 35% degli HP max.',
    'tech.waterprison': "Vortice d'Acqua", 'tech.waterprison.desc': '100% ATK a tutti e rallenta i nemici per 3s.',
    'tech.phantom': 'Passo Fantasma', 'tech.phantom.desc': 'I prossimi 6 attacchi infliggono danno doppio.',
    'trigger.chakra': 'Chakra pieno', 'trigger.every': 'Ogni {n} attacchi',

    'slot.weapon': 'Arma', 'slot.armor': 'Protezione', 'slot.accessory': 'Accessorio',
    'item.kunai': 'Kunai di Ferro', 'item.tanto': 'Pugnale Temprato', 'item.chain': 'Falce a Catena', 'item.sealblade': 'Lama del Sigillo',
    'item.padded': 'Giubba Imbottita', 'item.bamboo': 'Corazza di Bambù', 'item.mail': 'Maglia di Ferro', 'item.guardian': 'Mantello del Guardiano',
    'item.amulet': 'Amuleto di Legno', 'item.breeze': 'Anello della Brezza', 'item.talisman': 'Talismano Dorato', 'item.pearl': 'Perla del Fiume',
    'stat.atkFlat': '+{v} ATK', 'stat.atkPct': '+{v}% ATK', 'stat.crit': '+{v}% critico*', 'stat.defFlat': '+{v} DIF',
    'stat.hpFlat': '+{v} HP', 'stat.hpPct': '+{v}% HP', 'stat.chakraRegen': '+{v}% rigen. chakra', 'stat.chakraMax': '+{v} chakra max',
    'stat.spdPct': '+{v}% velocità', 'stat.coinPct': '+{v}% monete',

    'branch.body': 'Corpo', 'branch.chakra': 'Chakra', 'branch.camp': 'Accampamento',
    'skill.c_muscle': 'Muscoli Temprati', 'skill.c_muscle.desc': '+{v}% ATK (+10% per livello)',
    'skill.c_eye': 'Occhio Acuto', 'skill.c_eye.unlock': 'Sblocca i colpi critici: 8%, danno x2', 'skill.c_eye.desc': 'Critico {v}% (+3% per livello)',
    'skill.c_skin': 'Pelle di Ferro', 'skill.c_skin.desc': '+{v}% HP e Difesa (+15% per livello)',
    'skill.c_boss': 'Furia contro i Boss', 'skill.c_boss.desc': '+{v}% danni ai Boss (+25% per livello)',
    'skill.k_flow': 'Flusso Interiore', 'skill.k_flow.desc': '+{v}% rigenerazione chakra (+20% per livello)',
    'skill.k_double': 'Doppio Sigillo', 'skill.k_double.desc': 'Sblocca il secondo slot Tecnica',
    'skill.k_reso': 'Risonanza Elementale', 'skill.k_reso.desc': 'Vantaggio elementale x{v} (+0,15 per livello)',
    'skill.k_comp': 'Compagno di Squadra', 'skill.k_comp.unlock': 'Un compagno combatte al tuo fianco (30% ATK)', 'skill.k_comp.desc': 'Il compagno infligge {v}% ATK',
    'skill.a_purse': 'Borsa del Mercante', 'skill.a_purse.desc': '+{v}% monete (+15% per livello)',
    'skill.a_forge': 'Fucina Esperta', 'skill.a_forge.desc': '-{v}% costo attributi (-8% per livello)',
    'skill.a_med': 'Meditazione', 'skill.a_med.desc': 'Offline: efficienza {v}%, limite {h}h',
    'skill.a_start': 'Partenza Rapida', 'skill.a_start.desc': "Dopo il Rebirth riparti dall'ondata {v}",

    'hud.wave': 'ONDATA {n}', 'hud.iron': '+1 FERRO', 'hud.shield': 'SCUDO', 'hud.retreat': 'RITIRATA...', 'hud.boss': 'BOSS',

    'log.start': 'Il tuo cammino inizia nella Radura della Foresta.',
    'log.welcome': 'Bentornato sul sentiero, shinobi.',
    'log.bossAppears': 'Ondata {n}: appare il Boss {name}!',
    'log.bossDefeated': '{name} sconfitto! +{iron} ferro, +{scroll} pergamene',
    'log.newTech': 'Nuova tecnica appresa: {name}!',
    'log.rebirthReady': 'Il Rituale del Sigillo è ora disponibile (scheda Sigillo).',
    'log.defeat': "Sconfitto! Ritirata all'ondata {n}.",
    'log.forged': 'Forgiato: {name}',
    'log.node': 'Albero: {name} Lv {lvl}',
    'log.rebirth': 'Rituale del Sigillo completato: +{n} Punti Sigillo',
    'log.imported': 'Salvataggio importato.',
    'log.newGame': 'Nuova partita iniziata.',

    'battle.element': 'Infusione Elementale', 'battle.strong': 'Forte contro', 'battle.weak': 'debole contro',
    'battle.equipped': 'Tecniche Equipaggiate', 'battle.slot': 'Slot {n}', 'battle.slotLocked': 'Bloccato · sblocca "Doppio Sigillo"',
    'battle.empty': 'Vuoto', 'battle.remove': 'Rimuovi', 'battle.learned': 'Tecniche Apprese', 'battle.infusion': 'Infusione',
    'battle.unlockAt': "Si sblocca raggiungendo l'ondata {n}", 'battle.shinobi': 'Shinobi',
    'battle.auto': "Avanzamento automatico (se disattivo, ripeti l'ondata attuale)",
    'sk.atk': 'ATK', 'sk.aps': 'Att/s', 'sk.crit': 'Critico', 'sk.def': 'Difesa', 'sk.hp': 'HP max', 'sk.chakra': 'Chakra',
    'sk.coins': 'Monete', 'sk.companion': 'Compagno',

    'camp.training': 'Allenamento', 'camp.lv': 'Lv {n}', 'camp.buy': '+{n} · {cost} monete',
    'camp.forge': 'Fucina',
    'camp.forgeHint': 'Il ferro cade dai nemici, le pergamene dai Boss. L\'equipaggiamento resta dopo il Rebirth. (*il critico richiede "Occhio Acuto")',
    'camp.equipped': 'Equipaggiato', 'camp.equip': 'Equipaggia', 'camp.forgeBtn': 'Forgia',
    'cost.coins': '{v} monete', 'cost.iron': '{v} ferro', 'cost.scroll': '{v} perg.',

    'seal.title': 'Rituale del Sigillo',
    'seal.hint': 'Azzera ondata, monete e livelli degli attributi. Conservi equipaggiamento, materiali, tecniche e Albero. Punti = ⌊3 × (ondata max / 10)^1,5⌋',
    'seal.ready': 'Ondata massima della run: {w}. Otterrai {n} Punti Sigillo.',
    'seal.notReady': "Raggiungi l'ondata {min} (sconfiggi il Boss dell'ondata 10) per eseguire il Rituale. Ora: {w}.",
    'seal.button': 'Esegui il Rituale del Sigillo',
    'seal.stats': 'Rituali eseguiti: {r} · Punti totali ottenuti: {t}',
    'seal.tree': 'Albero delle Abilità', 'seal.current': 'Attuale: {d}', 'seal.next': 'Prossimo: {d}',
    'seal.maxed': 'Completo', 'seal.locked': 'Bloccato', 'seal.learn': 'Apprendi · {n} PS',
    'seal.confirm': 'Ottieni {n} Punti Sigillo. Ondata, monete e attributi verranno azzerati. Procedere?',

    'opt.language': 'Lingua',
    'opt.save': 'Salvataggio', 'opt.autosave': 'Salvataggio automatico ogni 10 secondi. Ultimo: {t}',
    'opt.saveNow': 'Salva ora', 'opt.saved': 'Salvato.', 'opt.export': 'Esporta salvataggio',
    'opt.importText': 'Importa da testo', 'opt.importFile': 'Importa da file', 'opt.placeholder': 'Incolla qui un salvataggio JSON…',
    'opt.exported': 'File scaricato e copiato negli appunti.', 'opt.exportedFile': 'File scaricato.',
    'opt.noText': 'Nessun testo da importare.', 'opt.importOk': 'Importato con successo.',
    'err.json': 'Il testo non è un JSON valido.', 'err.format': 'Il file non sembra un salvataggio di questo gioco.',
    'opt.reset': 'Reset completo', 'opt.resetHint': 'Cancella ogni progresso, inclusi Punti Sigillo e Albero. Non è reversibile.',
    'opt.resetConfirm': 'Tutti i progressi andranno persi. Sei sicuro?',
    'opt.stats': 'Statistiche', 'st.kills': 'Nemici sconfitti', 'st.bosses': 'Boss sconfitti', 'st.coins': 'Monete totali',
    'st.deaths': 'Sconfitte', 'st.best': 'Record ondata', 'st.rituals': 'Rituali', 'st.time': 'Tempo di gioco',

    'modal.cancel': 'Annulla', 'modal.confirm': 'Conferma',
    'offline.title': 'Bentornato!', 'offline.away': 'Sei stato via per {t}.', 'offline.counted': ' (conteggiate {t})',
    'offline.text': 'Mentre meditavi, il tuo shinobi ha continuato ad allenarsi:',
    'offline.kills': '{n} nemici sconfitti', 'offline.coins': '+{n} monete', 'offline.iron': '+{n} ferro', 'offline.resume': 'Riprendi',
  },

  en: {
    'meta.title': 'Path of the Shinobi',
    'meta.docTitle': 'Path of the Shinobi — Wave auto-battler',

    'res.coins': 'Coins', 'res.iron': 'Iron', 'res.scroll': 'Scrolls', 'res.seal': 'Seal Points', 'res.wave': 'Wave',
    'res.waveDetail': '{n} (max {max} / best {best})',

    'tab.battle': 'Battle', 'tab.camp': 'Camp', 'tab.seal': 'Seal', 'tab.options': 'Options',
    'status.hp': 'HP', 'status.chakra': 'Chakra', 'status.shield': 'Shield {v}', 'log.title': 'Journal',

    'el.fire': 'Fire', 'el.wind': 'Wind', 'el.lightning': 'Lightning', 'el.earth': 'Earth', 'el.water': 'Water',
    'biome.forest': 'Forest Clearing', 'biome.bridge': 'River Bridge', 'biome.canyon': 'Stone Gorge',
    'boss.forest': 'Bandit Chief', 'boss.bridge': 'Bridge Warden', 'boss.canyon': 'Lord of the Gorge',
    'enemy.bandit': 'Bandit', 'enemy.wolf': 'Grey Wolf', 'enemy.crow': 'Shadow Crow', 'enemy.golem': 'Stone Golem', 'enemy.wisp': 'River Spirit',

    'attr.atk': 'Attack', 'attr.atk.desc': '+3 base damage',
    'attr.spd': 'Speed', 'attr.spd.desc': '+4% attacks per second',
    'attr.chakra': 'Max Chakra', 'attr.chakra.desc': '+8 max chakra, +4% regeneration',
    'attr.def': 'Defense', 'attr.def.desc': '+2 defense, +15 HP',

    'tech.fireball': 'Blazing Orb', 'tech.fireball.desc': '400% ATK strike on the first enemy.',
    'tech.windblade': 'Wind Blades', 'tech.windblade.desc': '120% ATK to all enemies.',
    'tech.thunder': 'Thunder Spear', 'tech.thunder.desc': '250% ATK, always critical.',
    'tech.rockwall': 'Stone Wall', 'tech.rockwall.desc': 'Shield equal to 35% of max HP.',
    'tech.waterprison': 'Water Vortex', 'tech.waterprison.desc': '100% ATK to all enemies and slows them for 3s.',
    'tech.phantom': 'Phantom Step', 'tech.phantom.desc': 'Your next 6 attacks deal double damage.',
    'trigger.chakra': 'Full chakra', 'trigger.every': 'Every {n} attacks',

    'slot.weapon': 'Weapon', 'slot.armor': 'Armor', 'slot.accessory': 'Accessory',
    'item.kunai': 'Iron Kunai', 'item.tanto': 'Tempered Dagger', 'item.chain': 'Chain Sickle', 'item.sealblade': 'Seal Blade',
    'item.padded': 'Padded Vest', 'item.bamboo': 'Bamboo Armor', 'item.mail': 'Iron Mail', 'item.guardian': "Guardian's Cloak",
    'item.amulet': 'Wooden Amulet', 'item.breeze': 'Breeze Ring', 'item.talisman': 'Golden Talisman', 'item.pearl': 'River Pearl',
    'stat.atkFlat': '+{v} ATK', 'stat.atkPct': '+{v}% ATK', 'stat.crit': '+{v}% crit*', 'stat.defFlat': '+{v} DEF',
    'stat.hpFlat': '+{v} HP', 'stat.hpPct': '+{v}% HP', 'stat.chakraRegen': '+{v}% chakra regen', 'stat.chakraMax': '+{v} max chakra',
    'stat.spdPct': '+{v}% speed', 'stat.coinPct': '+{v}% coins',

    'branch.body': 'Body', 'branch.chakra': 'Chakra', 'branch.camp': 'Camp',
    'skill.c_muscle': 'Tempered Muscles', 'skill.c_muscle.desc': '+{v}% ATK (+10% per level)',
    'skill.c_eye': 'Keen Eye', 'skill.c_eye.unlock': 'Unlocks critical hits: 8%, x2 damage', 'skill.c_eye.desc': 'Crit {v}% (+3% per level)',
    'skill.c_skin': 'Iron Skin', 'skill.c_skin.desc': '+{v}% HP and Defense (+15% per level)',
    'skill.c_boss': 'Boss Fury', 'skill.c_boss.desc': '+{v}% damage to Bosses (+25% per level)',
    'skill.k_flow': 'Inner Flow', 'skill.k_flow.desc': '+{v}% chakra regeneration (+20% per level)',
    'skill.k_double': 'Double Seal', 'skill.k_double.desc': 'Unlocks the second Technique slot',
    'skill.k_reso': 'Elemental Resonance', 'skill.k_reso.desc': 'Elemental advantage x{v} (+0.15 per level)',
    'skill.k_comp': 'Squad Companion', 'skill.k_comp.unlock': 'A companion fights by your side (30% ATK)', 'skill.k_comp.desc': 'Companion deals {v}% ATK',
    'skill.a_purse': "Merchant's Purse", 'skill.a_purse.desc': '+{v}% coins (+15% per level)',
    'skill.a_forge': 'Expert Forge', 'skill.a_forge.desc': '-{v}% attribute cost (-8% per level)',
    'skill.a_med': 'Meditation', 'skill.a_med.desc': 'Offline: {v}% efficiency, {h}h cap',
    'skill.a_start': 'Quick Start', 'skill.a_start.desc': 'After a Rebirth, start from wave {v}',

    'hud.wave': 'WAVE {n}', 'hud.iron': '+1 IRON', 'hud.shield': 'SHIELD', 'hud.retreat': 'RETREAT...', 'hud.boss': 'BOSS',

    'log.start': 'Your journey begins in the Forest Clearing.',
    'log.welcome': 'Welcome back to the path, shinobi.',
    'log.bossAppears': 'Wave {n}: the Boss {name} appears!',
    'log.bossDefeated': '{name} defeated! +{iron} iron, +{scroll} scrolls',
    'log.newTech': 'New technique learned: {name}!',
    'log.rebirthReady': 'The Seal Ritual is now available (Seal tab).',
    'log.defeat': 'Defeated! Retreating to wave {n}.',
    'log.forged': 'Forged: {name}',
    'log.node': 'Tree: {name} Lv {lvl}',
    'log.rebirth': 'Seal Ritual complete: +{n} Seal Points',
    'log.imported': 'Save imported.',
    'log.newGame': 'New game started.',

    'battle.element': 'Elemental Infusion', 'battle.strong': 'Strong against', 'battle.weak': 'weak against',
    'battle.equipped': 'Equipped Techniques', 'battle.slot': 'Slot {n}', 'battle.slotLocked': 'Locked · unlock "Double Seal"',
    'battle.empty': 'Empty', 'battle.remove': 'Remove', 'battle.learned': 'Techniques', 'battle.infusion': 'Infusion',
    'battle.unlockAt': 'Unlocks at wave {n}', 'battle.shinobi': 'Shinobi',
    'battle.auto': 'Auto-advance (when off, repeat the current wave)',
    'sk.atk': 'ATK', 'sk.aps': 'Atk/s', 'sk.crit': 'Crit', 'sk.def': 'Defense', 'sk.hp': 'Max HP', 'sk.chakra': 'Chakra',
    'sk.coins': 'Coins', 'sk.companion': 'Companion',

    'camp.training': 'Training', 'camp.lv': 'Lv {n}', 'camp.buy': '+{n} · {cost} coins',
    'camp.forge': 'Forge',
    'camp.forgeHint': 'Iron drops from enemies, scrolls from Bosses. Equipment is kept after a Rebirth. (*crit requires "Keen Eye")',
    'camp.equipped': 'Equipped', 'camp.equip': 'Equip', 'camp.forgeBtn': 'Forge',
    'cost.coins': '{v} coins', 'cost.iron': '{v} iron', 'cost.scroll': '{v} scrolls',

    'seal.title': 'Seal Ritual',
    'seal.hint': 'Resets wave, coins and attribute levels. You keep equipment, materials, techniques and the Tree. Points = ⌊3 × (max wave / 10)^1.5⌋',
    'seal.ready': 'Highest wave this run: {w}. You will gain {n} Seal Points.',
    'seal.notReady': 'Reach wave {min} (defeat the wave 10 Boss) to perform the Ritual. Now: {w}.',
    'seal.button': 'Perform the Seal Ritual',
    'seal.stats': 'Rituals performed: {r} · Total points earned: {t}',
    'seal.tree': 'Skill Tree', 'seal.current': 'Current: {d}', 'seal.next': 'Next: {d}',
    'seal.maxed': 'Maxed', 'seal.locked': 'Locked', 'seal.learn': 'Learn · {n} SP',
    'seal.confirm': 'Gain {n} Seal Points. Wave, coins and attributes will be reset. Proceed?',

    'opt.language': 'Language',
    'opt.save': 'Save data', 'opt.autosave': 'Autosave every 10 seconds. Last: {t}',
    'opt.saveNow': 'Save now', 'opt.saved': 'Saved.', 'opt.export': 'Export save',
    'opt.importText': 'Import from text', 'opt.importFile': 'Import from file', 'opt.placeholder': 'Paste a JSON save here…',
    'opt.exported': 'File downloaded and copied to clipboard.', 'opt.exportedFile': 'File downloaded.',
    'opt.noText': 'Nothing to import.', 'opt.importOk': 'Imported successfully.',
    'err.json': 'The text is not valid JSON.', 'err.format': "This doesn't look like a save from this game.",
    'opt.reset': 'Full reset', 'opt.resetHint': 'Erases all progress, including Seal Points and the Tree. This cannot be undone.',
    'opt.resetConfirm': 'All progress will be lost. Are you sure?',
    'opt.stats': 'Statistics', 'st.kills': 'Enemies defeated', 'st.bosses': 'Bosses defeated', 'st.coins': 'Total coins',
    'st.deaths': 'Defeats', 'st.best': 'Best wave', 'st.rituals': 'Rituals', 'st.time': 'Play time',

    'modal.cancel': 'Cancel', 'modal.confirm': 'Confirm',
    'offline.title': 'Welcome back!', 'offline.away': 'You were away for {t}.', 'offline.counted': ' ({t} counted)',
    'offline.text': 'While you meditated, your shinobi kept training:',
    'offline.kills': '{n} enemies defeated', 'offline.coins': '+{n} coins', 'offline.iron': '+{n} iron', 'offline.resume': 'Resume',
  },
};

let current = 'it';

export function detectLang() {
  const nav = (globalThis.navigator && navigator.language) || 'it';
  return nav.toLowerCase().startsWith('it') ? 'it' : 'en';
}

export function setLang(lang) {
  current = DICT[lang] ? lang : 'it';
  if (globalThis.document) document.documentElement.lang = current;
}

export const getLang = () => current;

export function t(key, params = {}) {
  const raw = DICT[current][key] ?? DICT.it[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (m, k) => {
    const v = params[k];
    if (v === undefined) return m;
    if (v && typeof v === 'object' && v.key) return t(v.key, v.params);
    return String(v);
  });
}
