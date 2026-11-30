'use strict';
const fs = require('node:fs');
const path = require('node:path');
const palettes = require('./palettes.cjs');
const { codeInk } = require('./color.cjs');

// Every Aster palette is a contributed IDE theme with the id "Aster <name>", so
// workbench.colorTheme names it directly. Brightness and contrast, when moved
// away from 0, are the only colours written to settings: a token block scoped
// to that theme. Aster 1.x drew palettes over the plain Visual Studio themes;
// those blocks are removed when found.
const PREFIX = 'Aster ';
const LEGACY_BASE = { dark: 'Visual Studio Dark', light: 'Visual Studio Light' };
const KEYS = { colors: 'workbench.colorCustomizations', tokens: 'editor.tokenColorCustomizations', semantic: 'editor.semanticTokenColorCustomizations' };
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const THEMES = palettes.map(([name]) => JSON.parse(fs.readFileSync(path.join(__dirname, 'themes', slug(name) + '.json'), 'utf8')));
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const themeId = theme => PREFIX + theme.name;

function find(name) {
  if (typeof name !== 'string') return undefined;
  let key = name.trim().toLowerCase();
  if (key.startsWith(PREFIX.toLowerCase())) key = key.slice(PREFIX.length);
  return THEMES.find(theme => theme.name.toLowerCase() === key) || THEMES.find(theme => theme.name === palettes.legacy[key]);
}
// The palette behind a workbench.colorTheme value, only for Aster's own ids.
const fromColorTheme = value => typeof value === 'string' && value.startsWith(PREFIX) ? find(value) : undefined;

// Studio brightness and contrast, in percent. They retune only the code
// colours of an Aster palette; workbench colours stay exactly as designed.
const RANGE = { brightness: [-30, 30], contrast: [-20, 30] };
function tuning(value = {}) {
  return Object.fromEntries(Object.entries(RANGE).map(([key, [low, high]]) => {
    const number = Math.round(Number(value[key]) || 0);
    return [key, Math.min(high, Math.max(low, number))];
  }));
}

function blocks(theme, colorCustomizations, tuned = {}) {
  const general = new Set(Object.keys(object(colorCustomizations)).filter(key => !key.startsWith('[')));
  const { brightness, contrast } = tuning(tuned), background = theme.colors['editor.background'];
  const comments = new Set([theme.roles.comment, theme.roles.docComment]);
  const tokenInk = color => codeInk(color, background, brightness, contrast, comments.has(color));
  return {
    colors: Object.fromEntries(Object.entries(theme.colors).filter(([key]) => !general.has(key))),
    tokens: { textMateRules: theme.tokenColors.map(rule => ({ ...rule, settings: { ...rule.settings, foreground: tokenInk(rule.settings.foreground) } })) },
    semantic: { enabled: theme.semanticHighlighting === true, rules: Object.fromEntries(Object.entries(theme.semanticTokenColors).map(([key, color]) => [key, tokenInk(color)])) },
  };
}

// A block is Aster's when it has the shape of one of its palettes (code colours
// may be retuned); anything else in a theme scope belongs to the user.
const scopes = rules => JSON.stringify((Array.isArray(rules) ? rules : []).map(rule => rule?.scope));
function owned(kind, block) {
  return THEMES.some(theme => {
    const expected = blocks(theme, {})[kind];
    if (kind === 'tokens') return Object.keys(object(block)).length === 1 && scopes(block.textMateRules) === scopes(expected.textMateRules);
    if (kind === 'semantic') return object(block).enabled === true && Object.keys(object(block)).length === 2
      && same(Object.keys(object(block.rules)), Object.keys(expected.rules));
    return Object.keys(object(block)).length > 0 && Object.entries(object(block)).every(([key, value]) => expected[key] === value);
  });
}
// Aster 1.x wrote whole palettes (hundreds of colours, ~130 token rules) into
// the Visual Studio base-theme scopes; older palette versions had other values,
// so there the shape decides: only Aster keys, and far more than anyone types.
const ALL_COLOR_KEYS = new Set(THEMES.flatMap(theme => Object.keys(theme.colors)));
const ALL_SEMANTIC_KEYS = new Set(THEMES.flatMap(theme => Object.keys(theme.semanticTokenColors)));
function legacyOwned(kind, block) {
  const value = object(block);
  if (kind === 'colors') return Object.keys(value).length >= 50 && Object.keys(value).every(key => ALL_COLOR_KEYS.has(key));
  if (kind === 'tokens') return Object.keys(value).length === 1 && Array.isArray(value.textMateRules) && value.textMateRules.length >= 50
    && value.textMateRules.every(rule => rule?.scope && typeof rule.settings?.foreground === 'string');
  return value.enabled === true && Object.keys(object(value.rules)).length >= 10 && Object.keys(value.rules).every(key => ALL_SEMANTIC_KEYS.has(key));
}
const isLegacyScope = key => key === `[${LEGACY_BASE.dark}]` || key === `[${LEGACY_BASE.light}]`;
// Scopes Aster may own: the Aster 1.x base themes and every Aster theme id.
const asterScope = key => isLegacyScope(key) || /^\[Aster [^\]]+\]$/.test(key);
const ownedIn = (name, kind, block) => owned(kind, block) || (isLegacyScope(name) && legacyOwned(kind, block));

// The colour blocks after `theme` is on screen with `levels`: Aster-owned blocks
// of other scopes go, the theme's own tuning block is written only when tuned.
function blockChanges(read, theme, levels) {
  const tuned = levels.brightness !== 0 || levels.contrast !== 0, scope = `[${themeId(theme)}]`;
  const desired = tuned ? blocks(theme, {}, levels) : null;
  const changes = {};
  for (const [kind, key] of Object.entries(KEYS)) {
    const current = object(read(key)), next = { ...current };
    for (const [name, block] of Object.entries(current)) if (asterScope(name) && name !== scope && ownedIn(name, kind, block)) delete next[name];
    if (kind !== 'colors') {
      if (desired) next[scope] = desired[kind];
      else if (next[scope] !== undefined && owned(kind, next[scope])) delete next[scope];
    }
    if (!same(next, current)) changes[key] = next;
  }
  return changes;
}

// The settings that put `theme` on screen, in the order they are written: the
// colour blocks first, the theme last, so a switch shows one finished repaint.
function themeChanges(read, theme, tuned) {
  const levels = tuning(tuned || { brightness: read('asterAppearance.brightness'), contrast: read('asterAppearance.contrast') });
  const changes = { ...blockChanges(read, theme, levels), 'workbench.colorTheme': themeId(theme), 'asterAppearance.theme': theme.name };
  if (tuned) {
    changes['asterAppearance.brightness'] = levels.brightness;
    changes['asterAppearance.contrast'] = levels.contrast;
  }
  return changes;
}

// The palette to restore at startup: an Aster theme in workbench.colorTheme, an
// Aster 1.x palette drawn over a Visual Studio base theme, or an earlier
// contributed label (unless another extension really provides that theme).
function pending(read, contributed = () => false) {
  const selected = read('workbench.colorTheme');
  const own = fromColorTheme(selected);
  if (own) return own;
  const recorded = find(read('asterAppearance.theme'));
  if (recorded && selected === LEGACY_BASE[recorded.type]) return recorded;
  return contributed(selected) ? undefined : find(selected);
}

// Settings written by Aster 1.x, moved to the 2.0 model (used by setup before the
// IDE starts): the palette drawn over a Visual Studio theme becomes its own
// theme, and the old colour blocks are removed. A Visual Studio base without its
// palette becomes the default Aster theme of the same kind, so light stays light.
// Returns the changed keys.
const LEGACY_DEFAULT = { dark: 'One Dark Pro', light: 'One Light' };
function migrateLegacy(settings) {
  const changes = {}, recorded = find(settings['asterAppearance.theme']);
  const base = Object.keys(LEGACY_BASE).find(type => LEGACY_BASE[type] === settings['workbench.colorTheme']);
  if (base) changes['workbench.colorTheme'] = themeId(recorded?.type === base ? recorded : find(LEGACY_DEFAULT[base]));
  for (const [kind, key] of Object.entries(KEYS)) {
    const current = object(settings[key]), next = { ...current };
    for (const [name, block] of Object.entries(current)) if (isLegacyScope(name) && ownedIn(name, kind, block)) delete next[name];
    if (!same(next, current)) changes[key] = next;
  }
  return changes;
}

module.exports = { PREFIX, LEGACY_BASE, KEYS, THEMES, RANGE, find, fromColorTheme, themeId, tuning, blocks, owned, legacyOwned, blockChanges, themeChanges, pending, migrateLegacy };
