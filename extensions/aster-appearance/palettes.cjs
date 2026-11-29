'use strict';
// Twelve curated editor palettes (7 dark, 5 soft light): distinct backgrounds,
// harmonious chrome and unmistakable colour separation between user functions,
// library/built-in calls, variables, properties, parameters, types, keywords
// and strings. scripts/build-aster.cjs generates the theme files from them.
// Sources and licences are listed in THEMES.md.
// name, kind, editor, chrome, text, accent, muted, syntax roles
const s = (keyword, func, type, variable, property, string, number, tag, attribute, parameter, comment, operator, regex, library) =>
  ({ keyword, func, type, variable, property, string, number, tag, attribute, parameter, comment, operator, regex, ...(library ? { library } : {}) });
module.exports = [
  // --- Dark palettes (7) ---
  ['One Dark Pro','dark','#282c34','#21252b','#abb2bf','#61afef','#7f848e',
    s('#c678dd','#61afef','#e5c07b','#9cdcfe','#e06c75','#98c379','#d19a66','#e8767e','#d6a36e','#e5986e','#7f848e','#56b6c2','#56b6c2','#4ec9b0')],
  ['One Dark Obsidian','dark','#12161f','#0c0f16','#d7dee9','#e8b058','#78859a',
    s('#f2777a','#f0c46c','#56d1e0','#9bcbf5','#c696f2','#7ed48c','#ea9659','#68b5f8','#d89bf0','#e6a682','#72829a','#60cbd4','#f29cb8','#45ccb5')],
  ['One Dark Carbon','dark','#1c2128','#161a20','#cad3df','#5ccfe6','#7d899b',
    s('#56c8e0','#76d48e','#f086a2','#a8baf8','#ed926e','#e6c373','#c892f2','#eab06a','#6eb5f5','#e598b8','#77859a','#d690e8','#74d9c4','#62b2f5')],
  ['Dracula','dark','#282a36','#21222c','#f8f8f2','#bd93f9','#7a87b8',
    s('#ff79c6','#50fa7b','#8be9fd','#c6d8ff','#f2a3c7','#f1fa8c','#bd93f9','#ff79c6','#6ee7a8','#ffb86c','#6272a4','#ff79c6','#ff5555','#5de4c7')],
  ['Tokyo Night','dark','#1a1b26','#16161e','#c0caf5','#7aa2f7','#787c99',
    s('#bb9af7','#7aa2f7','#2ac3de','#a9c8f5','#73daca','#9ece6a','#ff9e64','#f7768e','#bb9af7','#e0af68','#565f89','#89ddff','#b4f9f8','#38d4c8')],
  ['Catppuccin Mocha','dark','#1e1e2e','#181825','#cdd6f4','#cba6f7','#a6adc8',
    s('#cba6f7','#89b4fa','#f9e2af','#f2cdcd','#f2a6b8','#a6e3a1','#fab387','#89b4fa','#f9e2af','#eba0ac','#9399b2','#89dceb','#f5c2e7','#68d3c8')],
  ['GitHub Dark','dark','#0d1117','#010409','#e6edf3','#2f81f7','#8b949e',
    s('#ff7b72','#d2a8ff','#ffa657','#a5d6ff','#79c0ff','#7ee787','#f0b469','#7ee787','#79c0ff','#f2b08a','#8b949e','#ff7b72','#56d4dd','#58c7c7')],

  // --- Soft Light palettes (5) ---
  ['Latte Mist','light','#e6eef2','#dae4ea','#2a3440','#0f768a','#58697a',
    s('#0a738a','#6c34c4','#b83b3b','#1c529e','#a8620c','#247a44','#b8296e','#945b08','#6c34c4','#8a359e','#58697a','#0c6d8c','#b53d56','#147560')],
  ['Catppuccin Latte','light','#eff1f5','#e6e9ef','#4c4f69','#8839ef','#6c6f85',
    s('#8839ef','#1e66f5','#df8e1d','#374e78','#d20f39','#40a02b','#fe640b','#1e66f5','#df8e1d','#e64553','#7c7f93','#04a5e5','#ea76cb','#179299')],
  ['Latte Cream','light','#f4efe6','#eae2d5','#38322b','#0e7c70','#6b6257',
    s('#b5264c','#0b7c70','#3a4cc4','#5c4382','#c24c1a','#7c6306','#a8288a','#2255a8','#0b7c70','#9c4b14','#6e655a','#a8285e','#1e6e8c','#1a62a8')],
  ['One Light','light','#f8f8fa','#eaecef','#383a42','#4763eb','#696c77',
    s('#a626a4','#3b6ee8','#b87b00','#2c5385','#d94a3d','#3e8e41','#986801','#d94a3d','#986801','#8c4d1f','#696c77','#0184bc','#0184bc','#0e827d')],
  ['GitHub Light','light','#ffffff','#f6f8fa','#1f2328','#0969da','#59636e',
    s('#cf222e','#8250df','#953800','#1e4b85','#0550ae','#0a3069','#0550ae','#116329','#0550ae','#953800','#59636e','#cf222e','#116329','#0a7c76')],
];
// Earlier labels (and their typos) open the closest kept palette, so a saved
// choice keeps working after the update. Palettes replaced in Aster 1.8.0 and
// 1.10.0 map to the nearest kept palette of the same kind.
module.exports.legacy = {
  'oceanic pro':'Catppuccin Mocha','neon cyan':'Catppuccin Mocha','nord polar':'One Dark Carbon','one dark':'One Dark Pro',
  'graphite pro':'One Dark Carbon','grafite pro':'One Dark Carbon','slate night':'Tokyo Night','slate nigth':'Tokyo Night',
  'pure black':'GitHub Dark','black':'GitHub Dark','crimson pro':'Catppuccin Mocha','ocean wave':'One Dark Obsidian','ocean wawe':'One Dark Obsidian',
  'amber ledger':'One Dark Obsidian','orchid dusk':'One Dark Carbon','evergreen terminal':'One Dark Obsidian',
  'git hab light':'GitHub Light','nord light':'Latte Mist','titanium':'Latte Mist','show gray':'Catppuccin Latte',
  'material light':'Latte Mist','material ligth':'Latte Mist','horizon light':'Latte Cream','cream light':'Latte Cream','ligth':'Catppuccin Latte',
  'sandstone studio':'Latte Cream','synthwave \'84':'Dracula',
  // Near-duplicates removed in Aster 1.3.0 open the palette they repeated.
  'monokai':'Dracula','material palenight':'Tokyo Night','shades of purple':'One Dark Obsidian',
  // Removed in Aster 1.8.0.
  'night owl':'Catppuccin Mocha','panda':'Catppuccin Mocha','gruvbox dark':'One Dark Obsidian','cobalt2':'One Dark Obsidian','synthwave 84':'Dracula',
  'everforest dark':'One Dark Carbon','rose pine moon':'One Dark Carbon','kanagawa wave':'One Dark Carbon','vitesse dark':'One Dark Carbon',
  'solarized light':'Latte Cream','ayu light':'Latte Cream',
  // Replaced in Aster 1.10.0 with higher-contrast, clearer syntax palettes.
  'nord':'One Dark Carbon','ayu mirage':'One Dark Obsidian','light owl':'Latte Mist',
};
