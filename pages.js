// Every page of the guide. Hand-edited; coordinates are pixels on the page's screenshot (1440 wide).
// Shapes: {c:[cx,cy,r]} circle, {e:[x0,y0,x1,y1]} ellipse, {r:[x0,y0,x1,y1,radius]} rounded box, {p:[[x,y],...]} polygon.
// A page: title, ver (game version of the screenshot), shot, optional view (crop [x0,y0,x1,y1]; a cropped page is a popup, shown at its in-game spot on top of its parent's screenshot), parent, optional badge (tab letter),
//   toggle (optional [label, page] pairs shown as a switch on the screenshot's top-left, for versions of one screen),
//   marks (badges drawn on the screenshot), tabbadges (extra shapes sticking out above the tab bar on this screenshot), lit (not explained, but stays lit when everything else is grayed out), optional intro / note (HTML above / below the items),
//   items (numbered, in screen order) and taps (unnumbered close / back buttons; lit like items, so their shape gets the same ~8px margin).
// A tap: {to: page} or {back: true} (goes to the parent page), shape, label.
// An item: n, name, text (HTML, optional), at (callout center), lit (shapes; also its tap area), to (page it opens, optional)
//   or back: true (goes to the parent page; no Open button), tap (with to: only this area opens the page; the rest of lit just selects the item).
//   overlay ({ title, html } shown in a box over the page when the item is tapped, for info with no screen of its own; adds a button labeled
//   button, default Open).
// A list page (the Options tabs) has list instead of items: the game's scrolling settings list redrawn in English, working like the game's, with no explanations.
//   list: title, optional tabs ([label, page] pairs), optional example (a line above the game's header), sections;
//   optional skin (a class for a screen with its own look, e.g. navi) and extra (HTML drawn over the header). A tab without a page is [label].
//   optional levels (names): buttons at the top show only the sections with that level.
//   optional wide: true: on a wide window its sections sit side by side with the game's header at the top left (style.css lays them out).
//   A section: title, optional level, rows (or html, for a panel that isn't a list of settings), or areas ([header, picture] pairs that the area's blue button switches between), optional library: true (the To Library button), optional help (an overlay, on its ? button).
//   A row: text, and on (a toggle; its starting state), to (a Change button opening that popup page, whose settings are summed up under the text),
//   notes (bullet lines), volume (slider names) or choices (button names) with sel (the selected one).
// A popup page of a list page has popup instead of items, drawn over its parent's list. title, and either
//   boxes: each has optional text with on (a toggle), prompt, note, choices with sel; as (its name in the parent row's summary), unit (added to the choice there), or
//   help: [heading, text] pairs under a plate title (the ? popup).
// The Monspot page has two versions, switched by the region toggle on its screenshot.
// The Powers chart, shown over the page from Monspot's ? button and the Spot screen's power.
const POWERS = { title: 'Powers', html: 'Values are Main (Active as host) / Sub (Active as co-op guest)<br><span class="yellow">Every power except Soul Badges Upgrade can also appear as a boosted Plus version</span><table class="powers"><tr><th></th><th></th><th class="plus">Plus</th><th>Regular</th></tr><tr><td class="icons"><img src="icons/power_stamina.png" alt=""></td><td>On quest clear, returns x% of stamina spent back</td><td class="plus">30% / 20%</td><td>20% / 10%</td></tr><tr><td class="icons"><img src="icons/power_exp.png" alt=""></td><td>On quest clear, gives EXP Bonus</td><td class="plus">75% / 50%</td><td>50% / 25%</td></tr><tr><td class="icons"><img src="icons/power_score.png" alt=""></td><td>On quest clear, gives Score Bonus</td><td class="plus">60pt / 40pt</td><td>40pt / 20pt</td></tr><tr><td class="icons"><img src="icons/power_luck.png" alt=""></td><td>Monsters get bonus luck</td><td class="plus">+30 / +20</td><td>+20 / +10</td></tr><tr><td class="icons"><img src="icons/power_nocon.png" alt=""></td><td>No-Continue Clear Bonus x2 Chance</td><td class="plus">75% / 50%</td><td>50% / 25%</td></tr><tr><td class="icons"><img src="icons/power_soul.png" alt=""></td><td>Soul Badges Upgrade</td><td class="plus">—</td><td>+2 / +1 levels</td></tr><tr><td class="icons"><img src="icons/power_fire.png" alt=""><img src="icons/power_water.png" alt=""><img src="icons/power_wood.png" alt=""><img src="icons/power_light.png" alt=""><img src="icons/power_dark.png" alt=""></td><td>Stat Boost for that element</td><td class="plus">ATK 2000 / 1500<br>HP 2000 / 1500<br>SPD 40.8 / 30.6</td><td>ATK 1500 / 500<br>HP 1500 / 500<br>SPD 30.6 / 10.2</td></tr><tr><td class="icons"><img src="icons/power_luckskill.png" alt=""></td><td>Luck Skill Activation Rate Up</td><td class="plus">2.2x / 2x</td><td>2x / 1.2x</td></tr><tr><td class="icons"><img src="icons/power_king.png" alt=""></td><td colspan="3">ALL of the above at Plus values. Only for Premium Monpass owners. Their MySpot power is ALWAYS the King icon</td></tr></table>※ Powers have no effect in some quests' };

const MONSPOT_REGIONS = [['Outside Japan', 'monspot'], ['In Japan', 'monspot-japan']];
// The map area stays lit on both versions, so their different backgrounds show.
const MONSPOT_MAP = { p: [[0, 736], [778, 736], [820, 640], [820, 636], [1440, 636], [1440, 2470], [0, 2470]] };

// The Notification Settings popups differ only in the quest, the note and whether there's a start toggle.
const DAYS = ['5 days', '4 days', '3 days', '2 days', '1 day'];
const NOT_CLEARED = '※No notification if already cleared', LEFTOVERS = '※Only notifies if you have uncleared stages or unclaimed rewards left';
const notifyPage = (quest, note, start = true, end = 'ends', as = 'Ends') => ({
  title: `Notification Settings (${quest})`, ver: '33.2', parent: 'options-notifications', shot: 'screens/options.png', items: [], taps: [],
  popup: { title: 'Notification Settings', boxes: [
    ...(start ? [{ text: `When ${quest} starts`, on: true, as: 'Start' }] : []),
    { text: `Before ${quest} ${end}`, on: true, as, unit: ' before', prompt: 'Choose how many days before to notify', note, choices: DAYS, sel: 2 },
  ] },
});
// Lucky Mons: a grid of portraits (icons/lucky_<n>.png; the most luck owned stays in Japanese, with 極 explained on the Max Luck Mons Owned line), and the two halves of a week.
const luckyGrid = mons => `<div class="g-mons">${mons.map(n => `<img src="icons/lucky_${n}.png" alt="">`).join('')}</div>`;
const LUCKY_FIRST = [1, 2, 3, 4], LUCKY_SECOND = [5, 6, 7, 8];
// Navi: each section keeps its Japanese header (icons/navi_h_<id>.png, cut from the game) over one button with the section's English name. orbs: the header's count, the one part of it in English.
const naviRow = (id, name, orbs, left) => ({ title: name, html: `<img class="n-head" src="icons/navi_h_${id}.png" alt=""><p class="n-orbs">Earnable Orbs: ${orbs}</p><div class="n-row"><img src="icons/navi_${id}.png" alt=""><b>${name}</b>${left ? `<span class="n-left">${left} left</span>` : ''}</div>` });
const collectRow = (id, name, luck) => ({ title: name, html: `<img class="n-head" src="icons/navi_h_${id}.png" alt=""><div class="n-row plain"><img src="icons/navi_${id}.png" alt=""><b>${name}</b><span class="n-luck">Highest Luck Owned: <i>${luck}</i></span><span class="n-left">3 hours left</span></div>` });
const NAVI = {
  title: 'Striker Navi', skin: 'navi', tabs: [['Limited Time', 'navi'], ['Regular', 'navi-regular']],
  extra: '<p class="n-total">Orbs You Can Earn Now</p><a class="n-icon n-collect" href="#navi-collect">Collect<br>Mons &amp; Mats</a><a class="n-icon n-ranking" href="#navi-ranking">Ranking</a>',
};
// Missions: one step = its header, the red complete-all bar and its numbered missions, [text, reward icon (icons/rw_<name>.png), count] each.
// Step Up shows one level at a time, all of its steps together (the game shows only the step you're on).
const reward = (icon, count) => `<span class="m-tile"><img src="icons/rw_${icon}.png" alt=""><i>${count}</i></span>`;
const ORBS = ['orb', '×5'], GACHA = ['gacha', '×1'];
const missionStep = (level, step, first, prize, missions) => ({ title: `${level} Step ${step}`, level, html:
  `<p class="m-step">${level}: Step ${step}</p><div class="m-all"><p>Complete All Step ${step} Missions</p><b>0/${missions.length}</b>${reward(...prize)}</div>`
  + missions.map(([text, icon, count], i) => `<div class="m-row"><b>${first + i}</b><p>${text}</p>${reward(icon, count)}<span class="m-hint">Hint</span></div>`).join('') });
// Regular and Recurring: one example card per kind of mission, exactly as in the game (icons/mis_c_<id>.png), with the English under its Japanese line (X for the part that changes; head: beside its yellow heading, times: a second line, for the repeat count or reset; left: under the time left) and our note on how the kind works below it (top: true puts it above, for a note on the whole column; under: a second note, below the card).
const missionNote = (note) => note ? `<div class="n-note"><p>${note}</p></div>` : '';
const missionCard = (id, name, text, note, { head, times, left, top, under } = {}) => ({ title: name, html:
  `${top ? missionNote(note) : ''}<div class="m-card"><img src="icons/mis_c_${id}.png" alt="">${head ? `<h4 class="${id}">${head}</h4>` : ''}<p>${text}</p>${times ? `<span>${times}</span>` : ''}${left ? `<i>${left}</i>` : ''}</div>${top ? '' : missionNote(note)}${missionNote(under)}` });
// The Castle missions' rewards: [battles, [icon, count]...].
const CASTLE_REWARDS = [
  [5, ['orb', '×5']], [10, ['wakuwakuminel', '×1']], [15, ['berryscroll', '×1']], [20, ['typescroll', '×1']],
  [25, ['cmskip', '×10'], ['soul', '×60000']], [30, ['eraberu', '×2'], ['biscuit', '×2']], [35, ['wakuwakumin', '×2'], ['stick', '×2']], [40, ['templeticket', '×3'], ['okawaridice', '×2']],
  [45, ['wakuwakuminel', '×1']], [50, ['berryscroll', '×1']], [55, ['typescroll', '×1']], [60, ['connect', '×1']],
];
const castleRewards = () => `<div class="m-castle"><h3>Castle Rewards (total Battles cleared)</h3>${CASTLE_REWARDS.map(([n, ...rs]) =>
  `<div><b>${n}</b>${rs.map((r) => reward(...r)).join('')}</div>`).join('')}</div>`;
const MISSION_TABS = [['Step Up', 'missions'], ['Regular', 'missions-regular'], ['Recurring', 'missions-recurring'], ['Limited Time']];
const MISSION_EXTRA = '<span class="n-icon m-zetsu">Zetsu<br>Records</span><span class="n-icon m-record">Strike<br>Record</span><span class="m-active">Active</span>';
const OPTION_TABS = [['Basic', 'options-basic'], ['Quest', 'options-quest'], ['Notifications', 'options-notifications']];

window.SITE = {
  title: 'English Monst UI Guide',
  start: 'home',
  // The game's tab bar, at the bottom of every screenshot: always lit, and each tab with a page opens it from any page.
  // badges: the ! circles on the Shop and Striker tabs, which stick out above the bar (lit too, so they aren't cut off).
  tabbar: { top: 2476, badges: [{ c: [683, 2498, 31] }, { c: [1392, 2498, 31] }], tabs: [{ label: 'Home', to: 'home', r: [0, 2476, 240, 2825, 0] }] },
  menu: ['home', 'gacha-ridora-lab', 'increase-limit', 'generate-screen', 'generate-screen-perk', 'monspot', 'monspot-japan', 'training-status', 'speed-up', 'spot', 'change-powers', 'shortcut-settings', 'lucky-mons', 'navi', 'navi-regular', 'navi-collect', 'navi-ranking', 'missions', 'missions-regular', 'missions-recurring', 'more-options', 'options-basic', 'options-quest', 'host-settings', 'collab-help', 'options-notifications', 'notify-tower-of-champions', 'notify-abyss', 'notify-abyss-depths', 'notify-uncharted-caves', 'notify-zetsu-tournament', 'notify-castle', 'notify-mausoleum', 'data-backup', 'backup'],
  pages: {
    'home': {
      title: 'Home Screen', ver: '33.2', badge: 'A', parent: null, shot: 'screens/home.png',
      marks: [{ badge: 'A', at: [123, 2735] }],
      tabbadges: [{ r: [481, 2453, 661, 2553, 18] }],
      items: [
        { n: 1, name: 'Oragon Navi', text: 'Gives advice on what to do next. Tap to perform its suggestion', at: [46, 416], lit: [{ p:[[21,476],[21,498],[24,513],[34,536],[41,546],[68,570],[89,579],[115,584],[1071,584],[1099,577],[1121,564],[1145,537],[1152,523],[1158,499],[1158,474],[1155,459],[1145,436],[1138,426],[1111,402],[1090,393],[1071,389],[115,389],[80,398],[58,411],[34,438],[27,452]] }] },
        { n: 2, name: 'More Options', at: [1250, 489], lit: [{ c: [1327, 557, 87] }], to: 'more-options' },
        { n: 3, name: 'Notices', text: 'Current notices or news', at: [1250, 713], lit: [{ c: [1327, 781, 87] }] },
        { n: 4, name: 'Gift Box', text: 'In-game presents can be collected here. Tap the blue button to delete all messages', at: [1250, 937], lit: [{ c: [1327, 1005, 87] }] },
        { n: 5, name: 'Gacha Ridora Lab', at: [46, 1217], lit: [{ p:[[97,1168],[91,1170],[82,1181],[82,1211],[84,1216],[60,1238],[43,1269],[22,1265],[15,1269],[2,1301],[2,1306],[17,1320],[16,1362],[32,1386],[37,1402],[51,1410],[82,1438],[85,1452],[98,1460],[110,1473],[138,1474],[142,1473],[152,1461],[164,1457],[168,1452],[170,1441],[200,1412],[215,1404],[219,1388],[236,1362],[234,1335],[236,1319],[249,1307],[250,1300],[237,1269],[230,1265],[209,1270],[192,1238],[174,1220],[166,1215],[168,1211],[168,1181],[159,1170],[153,1168]] }], to: 'gacha-ridora-lab' },
        { n: 6, name: 'Campaigns', text: 'Active campaigns or Limited Time Events', at: [49, 1645], lit: [{ r: [17, 1592, 1428, 1870, 130] }] },
        { n: 7, name: 'Monspot', at: [88, 1930], lit: [{ r: [67, 1911, 434, 2114, 22] }], to: 'monspot' },
        { n: 8, name: 'Shortcut', at: [614, 1974], tap: { c: [880, 1980, 58] }, lit: [{ p: [[937, 1966], [930, 1950], [917, 1935], [902, 1926], [887, 1922], [873, 1922], [858, 1926], [843, 1935], [831, 1948], [800, 1937], [700, 1935], [606, 1953], [567, 1982], [544, 2019], [542, 2029], [548, 2054], [577, 2079], [585, 2083], [700, 2089], [855, 2080], [863, 2075], [891, 2037], [910, 2030], [928, 2013], [938, 1989]] }], to: 'shortcut-settings' },
        { n: 9, name: 'Quest', at: [500, 2030], lit: [{ p: [[558, 1945], [525, 1977], [497, 2016], [478, 2056], [465, 2107], [463, 2161], [469, 2202], [478, 2232], [487, 2252], [487, 2273], [522, 2348], [521, 2366], [490, 2406], [495, 2408], [944, 2407], [946, 2405], [926, 2369], [921, 2355], [948, 2310], [948, 2254], [963, 2217], [970, 2187], [973, 2161], [973, 2127], [967, 2086], [958, 2056], [943, 2023], [917, 1984], [878, 1945], [839, 1919], [793, 1900], [745, 1890], [691, 1890], [643, 1900], [597, 1919]] }] },
        { n: 10, name: 'Lucky Mons', at: [1009, 1930], lit: [{ r: [988, 1911, 1190, 2163, 22] }], to: 'lucky-mons' },
        { n: 11, name: 'Navi', at: [1234, 1930], lit: [{ r: [1209, 1911, 1421, 2163, 22] }], to: 'navi' },
        { n: 12, name: 'Missions', at: [46, 2226], lit: [{ p:[[17,2284],[16,2317],[22,2343],[33,2365],[57,2391],[80,2405],[102,2412],[153,2414],[166,2428],[179,2435],[360,2435],[368,2432],[374,2426],[378,2414],[482,2414],[500,2403],[522,2364],[522,2350],[446,2219],[429,2201],[405,2195],[115,2195],[102,2197],[80,2204],[65,2212],[39,2236],[24,2261]] }], to: 'missions' },
        { n: 13, name: 'Join Co-Op', at: [1020, 2215], lit: [{ p: [[922, 2355], [922, 2359], [947, 2405], [955, 2410], [1281, 2410], [1281, 2297], [1284, 2291], [1295, 2282], [1322, 2281], [1303, 2266], [1292, 2248], [1289, 2237], [1290, 2212], [1297, 2196], [1016, 2197]] }] },
        { n: 14, name: 'Co-Op Filter', text: 'When active, tap the quest in the lower-right square to reselect the quest to search for. Tap the filter icon to disable filtering for that specific quest.', at: [1284, 2198], lit: [{ p: [[1334, 2169], [1321, 2174], [1305, 2187], [1297, 2198], [1291, 2213], [1290, 2236], [1294, 2250], [1305, 2267], [1323, 2281], [1295, 2283], [1285, 2291], [1282, 2297], [1282, 2416], [1291, 2428], [1299, 2431], [1411, 2430], [1421, 2422], [1424, 2416], [1424, 2297], [1421, 2291], [1411, 2283], [1377, 2281], [1395, 2267], [1406, 2250], [1410, 2236], [1409, 2213], [1399, 2192], [1379, 2174], [1357, 2167]] }] },
      ],
      taps: [],
    },
    'gacha-ridora-lab': {
      title: 'Gacha Ridora Lab', ver: '33.0', parent: 'home', shot: 'screens/gacha_ridora_lab.png',
      intro: 'Every month, 10 free mons can be generated using the collected energy (+2 free generations if you are a Monpass user). In the end, you can keep 1 of the generated mons.<br><span class="warn">Warning: You can get energy up to the 1st of the next month, but you must claim a mon by the 2nd, 3:59 AM (JP Time).</span>',
      items: [
        { n: 1, name: 'Event Period (JP Time)', at: [258, 590], lit: [{ r: [264, 582, 1176, 681, 50] }] },
        { n: 2, name: 'Total Energy Collected', at: [46, 694], lit: [{ p: [[0, 895], [526, 894], [623, 789], [629, 782], [630, 776], [567, 698], [558, 692], [0, 692]] }] },
        { n: 3, name: 'Rare Energy Rate', text: 'Rare Energy appearance increases at 1000 and 2000 total collected.', at: [646, 690], lit: [{ r: [632, 714, 1433, 876, 18] }] },
        { n: 4, name: 'Energy Generated', text: 'Generates energy over time that is auto-collected only when entering this screen.<br><span class="warn">Energy stops generating when it hits this cap.</span>', at: [764, 910], lit: [{ r: [782, 904, 1308, 996, 28] }] },
        { n: 5, name: 'Increase Limit', at: [1312, 890], lit: [{ r: [1310, 890, 1422, 1000, 22] }], to: 'increase-limit' },
        { n: 6, name: 'Waiting for Energy', text: 'Energy pops up every ~18 mins', at: [334, 1444], lit: [{ r: [322, 1434, 1113, 1568, 18] }] },
        { n: 7, name: 'Generate Mons', at: [430, 2058], lit: [{ r: [417, 2047, 1023, 2213, 28] }], to: 'generate-screen' },
        { n: 8, name: 'Current Energy & Generated Mons', at: [46, 2150], lit: [{ p: [[32, 2142], [33, 2350], [38, 2362], [49, 2375], [66, 2384], [86, 2386], [91, 2400], [100, 2409], [111, 2413], [1381, 2413], [1392, 2409], [1401, 2400], [1405, 2391], [1405, 2239], [1401, 2230], [1392, 2221], [1381, 2217], [249, 2217], [247, 2138], [237, 2119], [220, 2106], [206, 2102], [74, 2102], [60, 2106], [49, 2113], [38, 2126]] }] },
      ],
      taps: [{ back: true, shape: { r: [12, 420, 223, 533, 26] }, label: 'Back' }],
    },
    'increase-limit': {
      title: 'Increase Limit', ver: '33.0', parent: 'gacha-ridora-lab', shot: 'screens/increase_limit.png', view: [64, 908, 1382, 2132],
      items: [
        { n: 1, name: 'Increase Limit', text: 'Gouzetsu Bonus Points can be used to upgrade the limit of energy generated', at: [118, 1102], lit: [{ r: [100, 1084, 1340, 1890, 24] }] },
        { n: 2, name: 'Upgrade', at: [140, 1942], lit: [{ r: [125, 1925, 496, 2076, 28] }] },
        { n: 3, name: 'Close', at: [960, 1942], lit: [{ r: [945, 1925, 1315, 2076, 28] }], back: true },
      ],
      taps: [],
    },
    'generate-screen': {
      title: 'Generate Screen', ver: '33.0', parent: 'gacha-ridora-lab', shot: 'screens/generate_screen.png',
      lit: [{ r: [14, 760, 483, 1053, 24] }, { r: [485, 760, 951, 1053, 24] }, { r: [952, 760, 1420, 1053, 24] }, { r: [14, 1050, 483, 1343, 24] }, { r: [485, 1050, 951, 1343, 24] }],
      items: [
        { n: 1, name: 'Montama Energy', text: '+1 / mon generated, earn Montama Ridora at 50 energy.', at: [920, 385], lit: [{ p: [[962, 384], [949, 393], [933, 409], [924, 422], [914, 447], [912, 459], [914, 493], [924, 518], [933, 530], [920, 544], [915, 554], [914, 575], [918, 586], [931, 600], [947, 606], [1075, 606], [1088, 602], [1102, 589], [1108, 575], [1108, 558], [1105, 549], [1087, 530], [1100, 510], [1108, 481], [1106, 447], [1096, 422], [1087, 409], [1071, 393], [1058, 384], [1035, 375], [1019, 372], [1001, 372], [978, 377]] }] },
        { n: 2, name: 'Montama Ridora Exchange', at: [1165, 385], lit: [{ p: [[1211, 378], [1198, 387], [1175, 412], [1167, 427], [1161, 445], [1159, 457], [1161, 491], [1167, 509], [1180, 530], [1170, 534], [1161, 543], [1157, 552], [1157, 588], [1161, 597], [1170, 606], [1181, 610], [1336, 610], [1347, 606], [1356, 597], [1360, 588], [1360, 552], [1356, 543], [1343, 531], [1357, 509], [1365, 479], [1363, 445], [1352, 417], [1343, 404], [1326, 387], [1313, 378], [1291, 369], [1271, 365], [1253, 365], [1233, 369]] }] },
        { n: 3, name: 'Featured', text: 'Indicates Featured Mon is in this element', at: [470, 752], lit: [{ c: [532, 815, 58] }, { c: [62, 1105, 58] }] },
        { n: 4, name: 'Featured Limited Mons', at: [968, 1046], lit: [{ r: [970, 1054, 1406, 1338, 30] }] },
        { n: 5, name: 'Possible Mons', at: [46, 1372], lit: [{ r: [17, 1377, 230, 1523, 22] }] },
        { n: 6, name: 'Reset', at: [262, 1372], lit: [{ r: [242, 1377, 456, 1523, 22] }] },
        { n: 7, name: 'Generate Mon', text: 'Requires 300 Energy', at: [502, 1380], lit: [{ p: [[488, 1384], [487, 1491], [491, 1500], [496, 1505], [489, 1520], [489, 1537], [495, 1551], [506, 1562], [522, 1568], [918, 1568], [934, 1562], [945, 1551], [950, 1541], [951, 1520], [944, 1505], [949, 1500], [953, 1491], [953, 1387], [949, 1378], [936, 1367], [929, 1365], [511, 1365], [500, 1369]] }] },
        { n: 8, name: 'Use Monpass Perk', at: [1178, 1366], lit: [{ p: [[1171, 1370], [1167, 1379], [1167, 1501], [1171, 1510], [1180, 1519], [1191, 1523], [1396, 1523], [1407, 1519], [1416, 1510], [1420, 1501], [1420, 1379], [1416, 1370], [1407, 1361], [1396, 1357], [1284, 1357], [1269, 1351], [1252, 1350], [1232, 1357], [1191, 1357], [1180, 1361]] }], to: 'generate-screen-perk' },
        { n: 9, name: 'Generated Mons Per Element', at: [104, 1622], lit: [{ r: [92, 1609, 1346, 1701, 46] }] },
        { n: 10, name: 'Claim', text: 'Only 1 can be claimed', at: [504, 2120], lit: [{ p: [[489, 2129], [489, 2251], [493, 2260], [502, 2269], [519, 2273], [526, 2291], [537, 2302], [553, 2308], [885, 2308], [898, 2304], [912, 2291], [919, 2273], [932, 2273], [943, 2269], [952, 2260], [956, 2251], [956, 2129], [952, 2120], [943, 2111], [936, 2108], [513, 2107], [502, 2111], [493, 2120]] }] },
        { n: 11, name: 'Total Generated', at: [1070, 2112], lit: [{ p: [[1077, 2209], [1078, 2229], [1085, 2243], [1100, 2257], [1118, 2263], [1327, 2263], [1348, 2255], [1362, 2240], [1368, 2224], [1368, 2209], [1362, 2193], [1348, 2178], [1341, 2174], [1343, 2170], [1343, 2125], [1334, 2114], [1328, 2112], [1108, 2113], [1097, 2125], [1097, 2170], [1100, 2176], [1085, 2190]] }] },
      ],
      taps: [{ back: true, shape: { r: [12, 420, 223, 533, 26] }, label: 'Back' }],
    },
    'generate-screen-perk': {
      title: 'Generate Screen (Monpass Perk)', ver: '33.0', parent: 'generate-screen', shot: 'screens/generate_screen_perk.png',
      lit: [{ r: [14, 760, 483, 1053, 24] }, { r: [485, 760, 951, 1053, 24] }, { r: [952, 760, 1420, 1053, 24] }, { r: [14, 1050, 483, 1343, 24] }, { r: [485, 1050, 951, 1343, 24] }, { c: [62, 815, 58] }, { c: [998, 815, 58] }],
      items: [
        { n: 1, name: '2 Slots Left', text: 'Pick any 2 elements to generate from for free', at: [404, 1500], lit: [{ r: [424, 1489, 1013, 1571, 40] }] },
        { n: 2, name: 'Use Energy', at: [1178, 1366], lit: [{ p: [[1171, 1370], [1167, 1379], [1167, 1501], [1171, 1510], [1180, 1519], [1191, 1523], [1396, 1523], [1407, 1519], [1416, 1510], [1420, 1501], [1420, 1379], [1416, 1370], [1407, 1361], [1396, 1357], [1303, 1357], [1293, 1346], [1282, 1339], [1264, 1334], [1252, 1334], [1230, 1341], [1213, 1357], [1187, 1358], [1180, 1361]] }], back: true },
      ],
      taps: [{ to: 'gacha-ridora-lab', shape: { r: [12, 420, 223, 533, 26] }, label: 'Back' }],
    },
    'monspot': {
      title: 'Monspot (Outside Japan)', ver: '33.0', parent: 'home', toggle: MONSPOT_REGIONS, shot: 'screens/monspot_outside_japan.png',
      lit: [MONSPOT_MAP],
      intro: 'Uses GPS to track your real-life location and lets you acquire powers from Spots scattered across Japan.<br>No Spots exist outside of Japan!',
      note: '<span class="sec">First Entry Each Day</span>• 100 Gem Shards <span class="ref">3</span> are automatically converted to 1 orb (if you have enough). Once per day; <span class="ref">6</span> shows once you have done it for the day.<br>• A MySpot <span class="ref">7</span> is placed at your current location. Tap <span class="ref">5</span> to move it to where you are now.<br>• Items are collected from your MySpot.<br>• Your MySpot\'s power is slotted into your Main <span class="ref">1</span> and Sub Antenna <span class="ref">2</span>.<span class="sec">Daily Reset</span>• All Spots, including your MySpot, reset at 4AM (JP Time).',
      items: [
        { n: 1, name: 'Main Antenna', text: 'Active when you play solo or host any game', at: [46, 424], lit: [{ c: [93, 500, 78] }] },
        { n: 2, name: 'Sub Antenna', text: 'Active when you play co-op as guest', at: [204, 428], lit: [{ c: [258, 500, 78] }] },
        { n: 3, name: 'Gem Shards', text: 'Current Gem Shard count', at: [359, 428], lit: [{ p: [[335,492],[335,508],[338,523],[352,549],[374,568],[390,575],[405,578],[428,577],[444,572],[462,561],[478,544],[483,546],[644,546],[656,540],[662,533],[665,525],[665,475],[659,463],[650,456],[644,454],[483,454],[478,456],[462,439],[452,432],[436,425],[421,422],[405,422],[390,425],[364,439],[345,461],[338,477]] }] },
        { n: 4, name: 'Powers', at: [672, 440], lit: [{ r: [678, 449, 781, 553, 14] }], overlay: POWERS },
        { n: 5, name: 'Set MySpot to Current Location', at: [1040, 440], lit: [{ r: [1029, 432, 1211, 613, 26] }] },
        { n: 6, name: 'Today\'s Orb Collected', text: 'Shows if you collected today\'s free orb', at: [46, 588], lit: [{ p: [[0, 604], [330, 604], [296, 735], [0, 735]] }] },
        { n: 7, name: 'MySpot', text: 'Placed automatically at your current location each day', at: [640, 1054], lit: [{ p: [[702,1042],[680,1051],[667,1064],[659,1077],[652,1102],[652,1123],[661,1151],[634,1153],[627,1156],[618,1165],[614,1174],[614,1224],[618,1233],[627,1242],[642,1247],[640,1253],[640,1322],[646,1336],[661,1350],[652,1360],[645,1375],[644,1395],[649,1410],[666,1430],[682,1440],[706,1447],[731,1448],[757,1442],[777,1430],[785,1433],[789,1432],[822,1402],[823,1396],[789,1353],[768,1338],[776,1322],[776,1253],[774,1247],[793,1242],[805,1227],[805,1171],[802,1165],[789,1154],[755,1151],[764,1123],[764,1102],[757,1077],[749,1064],[733,1049],[714,1042]] }], to: 'spot' },
      ],
      taps: [],
    },
    'monspot-japan': {
      title: 'Monspot (In Japan)', ver: '33.0', parent: 'home', toggle: MONSPOT_REGIONS, shot: 'screens/monspot.png',
      lit: [MONSPOT_MAP],
      intro: 'Uses GPS to track your real-life location and lets you acquire powers from Spots scattered across Japan. Add your Main <span class="ref">1</span> or Sub Antenna <span class="ref">2</span> to a Spot to get its power.<br>No Spots exist outside of Japan!',
      note: '<span class="sec">First Entry Each Day</span>• 100 Gem Shards <span class="ref">3</span> are automatically converted to 1 orb (if you have enough). Once per day; <span class="ref">7</span> shows once you have done it for the day.<br>• A MySpot <span class="ref">12</span> is placed at your current location. Tap <span class="ref">5</span> to move it to where you are now.<br>• Items are collected from your MySpot.<br>• Your MySpot\'s power is slotted into your Main <span class="ref">1</span> and Sub Antenna <span class="ref">2</span>.<span class="sec">At Any Spot</span>• Place your Main <span class="ref">1</span> or Sub Antenna <span class="ref">2</span> (mix and match is OK) to acquire that Spot\'s power.<br>• Pick up items, including Gem Shards <span class="ref">3</span> and other useful items. With <span class="ref">8</span> ON, this happens automatically when you get close to any Spot.<span class="sec">Monspot Training Doors</span>• Approach a door <span class="ref">9</span> to deposit a monster for 24 hours. When complete, the monster is unlocked to Level 120 (equivalent of using a Super Level Scroll). Max 2 per day.<br>• A deposited monster can\'t be used until collected or cancelled <span class="ref">6</span><span class="sec">Daily Reset</span>• All Spots, including your MySpot, reset at 4AM (JP Time).',
      items: [
        { n: 1, name: 'Main Antenna', text: 'Active when you play solo or host any game', at: [46, 424], lit: [{ c: [93, 500, 78] }] },
        { n: 2, name: 'Sub Antenna', text: 'Active when you play co-op as guest', at: [204, 428], lit: [{ c: [258, 500, 78] }] },
        { n: 3, name: 'Gem Shards', text: 'Current Gem Shard count', at: [359, 428], lit: [{ p: [[335,492],[335,508],[338,523],[352,549],[374,568],[390,575],[405,578],[428,577],[444,572],[462,561],[478,544],[483,546],[644,546],[656,540],[662,533],[665,525],[665,475],[659,463],[650,456],[644,454],[483,454],[478,456],[462,439],[452,432],[436,425],[421,422],[405,422],[390,425],[364,439],[345,461],[338,477]] }] },
        { n: 4, name: 'Powers', at: [672, 440], lit: [{ r: [678, 449, 781, 553, 14] }], overlay: POWERS },
        { n: 5, name: 'Set MySpot to Current Location', at: [1040, 440], lit: [{ r: [1029, 432, 1211, 613, 26] }] },
        { n: 6, name: 'Check Monspot Training Status', at: [1232, 436], lit: [{ p: [[1231,441],[1225,453],[1225,559],[1212,560],[1205,567],[1205,615],[1210,621],[1418,622],[1424,617],[1425,567],[1418,560],[1407,559],[1407,453],[1404,445],[1398,438],[1386,432],[1246,432],[1238,435]] }], to: 'training-status' },
        { n: 7, name: 'Today\'s Orb Collected', text: 'Shows if you collected today\'s free orb', at: [46, 588], lit: [{ p: [[0, 604], [330, 604], [296, 735], [0, 735]] }] },
        { n: 8, name: 'Auto-Collect Items', text: 'When ON, items are picked up automatically when you get close to any Spot', at: [322, 596], lit: [{ p: [[330, 604], [798, 604], [820, 640], [778, 735], [296, 735]] }] },
        { n: 9, name: 'Monspot Training Door', text: 'Approach one to deposit a monster for 24 hours', at: [640, 784], lit: [{ r: [637, 782, 793, 943, 30] }] },
        { n: 10, name: 'Monspot (no powers)', text: 'No aura indicates this spot has no power (You can still get items)', at: [314, 908], lit: [{ r: [307, 903, 448, 1072, 50] }], to: 'spot' },
        { n: 11, name: 'Balloon', text: 'Tap to pop it and get a random item!', at: [1082, 1012], lit: [{ p: [[1219,1007],[1201,998],[1182,993],[1155,992],[1143,994],[1122,1001],[1105,1011],[1089,1025],[1077,1041],[1068,1059],[1062,1085],[1062,1105],[1066,1125],[1074,1144],[1089,1165],[1120,1189],[1112,1215],[1086,1239],[1048,1245],[1036,1254],[1034,1267],[1043,1279],[1056,1281],[1104,1271],[1144,1234],[1156,1198],[1187,1196],[1214,1186],[1235,1171],[1253,1149],[1262,1131],[1267,1112],[1268,1085],[1266,1073],[1259,1052],[1249,1035],[1235,1019]] }] },
        { n: 12, name: 'MySpot', text: 'Placed automatically at your current location each day', at: [724, 1200], lit: [{ p: [[783,1177],[768,1180],[752,1187],[729,1207],[717,1228],[713,1242],[712,1266],[714,1281],[701,1283],[693,1287],[681,1300],[670,1307],[656,1323],[646,1346],[644,1375],[649,1395],[656,1409],[670,1425],[680,1432],[704,1440],[718,1440],[736,1435],[742,1470],[768,1478],[812,1478],[838,1470],[850,1408],[885,1407],[893,1403],[903,1392],[906,1383],[906,1307],[903,1298],[893,1287],[881,1282],[867,1281],[870,1266],[869,1242],[865,1228],[853,1207],[840,1194],[822,1183],[806,1178]] }], to: 'spot' },
        { n: 13, name: 'Monspot (with powers)', text: 'A blue aura indicates this spot has a power you can use', at: [290, 2156], lit: [{ r: [280, 2147, 416, 2338, 50] }], to: 'spot' },
        { n: 14, name: 'Monspot (collected)', text: 'A blackened top shows you\'ve already collected items from this spot within the last 10 minutes', at: [678, 2210], lit: [{ r: [667, 2202, 808, 2398, 50] }], to: 'spot' },
      ],
      taps: [],
    },
    'training-status': {
      title: 'Training Status', ver: '33.0', parent: 'monspot-japan', shot: 'screens/training_status.png', view: [204, 818, 1236, 2038],
      intro: 'Shows time remaining until complete (Max 2 per day)',
      items: [
        { n: 1, name: 'Speed Up', at: [300, 1600], lit: [{ r: [289, 1592, 678, 1720, 26] }], to: 'speed-up' },
        { n: 2, name: 'Cancel Training', at: [773, 1600], lit: [{ r: [762, 1592, 1150, 1720, 26] }] },
        { n: 3, name: 'Close', at: [548, 1830], lit: [{ r: [537, 1822, 905, 1973, 28] }], back: true },
      ],
      taps: [],
    },
    'speed-up': {
      title: 'Speed Up', ver: '33.0', parent: 'training-status', shot: 'screens/speed_up.png', view: [66, 680, 1374, 2172],
      intro: 'It costs 1 Staminamin to reduce the wait by 1 hour',
      items: [
        { n: 1, name: 'Yes', at: [110, 1966], lit: [{ p: [[80,2029],[82,2062],[95,2090],[108,2104],[118,2111],[140,2118],[153,2118],[169,2113],[467,2113],[482,2107],[491,2097],[495,2087],[495,1990],[491,1980],[482,1970],[467,1964],[159,1964],[140,1962],[118,1969],[99,1985],[86,2006]] }] },
        { n: 2, name: 'No', at: [962, 1978], lit: [{ r: [947, 1964, 1313, 2113, 28] }], back: true },
      ],
      taps: [],
    },
    'spot': {
      title: 'Spot', ver: '33.0', parent: 'monspot-japan', shot: 'screens/spot.png',
      lit: [{ c: [862, 1535, 225] }],
      items: [
        { n: 1, name: 'Power', at: [60, 690], lit: [{ r: [0, 462, 656, 640, 16] }], overlay: POWERS, button: 'Details' },
        { n: 2, name: 'Earn Items again in...', at: [900, 434], lit: [{ r: [925, 432, 1163, 640, 20] }] },
        { n: 3, name: 'Change Powers', at: [1204, 436], lit: [{ r: [1174, 444, 1400, 636, 24] }], to: 'change-powers' },
      ],
      taps: [],
    },
    'change-powers': {
      title: 'Change Powers', ver: '33.0', parent: 'spot', shot: 'screens/change_powers.png', view: [24, 940, 1416, 1916],
      intro: 'Do you want to use these powers?',
      items: [
        { n: 1, name: 'Main Antenna', at: [134, 1157], lit: [{ r: [122, 1145, 668, 1510, 18] }] },
        { n: 2, name: 'Sub Antenna', at: [742, 1157], lit: [{ r: [730, 1145, 1268, 1510, 18] }] },
        { n: 3, name: 'Yes', at: [100, 1712], lit: [{ r: [87, 1707, 455, 1853, 28] }] },
        { n: 4, name: 'No', at: [1000, 1712], lit: [{ r: [987, 1707, 1355, 1853, 28] }], back: true },
      ],
      taps: [],
    },
    'shortcut-settings': {
      title: 'Shortcut Settings', ver: '33.0', parent: 'home', shot: 'screens/shortcut_settings.png', view: [42, 614, 1398, 2242],
      intro: 'Choose where the shortcut takes you',
      note: '※The default depends on the quest type, so the setting may switch depending on the last played quest',
      items: [
        { n: 1, name: 'Shortcut', text: 'Takes you to the <b class="cyan">entry</b> of the area for your last played quest', at: [103, 968], lit: [{ r: [95, 960, 1345, 1334, 12] }] },
        { n: 2, name: 'Super Shortcut', text: 'Takes you directly to the <b class="yellow">team select screen</b> for your last played quest', at: [103, 1361], lit: [{ r: [95, 1353, 1345, 1725, 12] }] },
        { n: 3, name: 'OK', at: [548, 2036], lit: [{ r: [533, 2023, 907, 2177, 28] }], back: true },
      ],
      taps: [],
    },
    'lucky-mons': {
      title: 'Lucky Mons', ver: '33.2', parent: 'home', shot: 'screens/lucky_mons.png',
      list: {
        title: 'Lucky Mons', example: 'Example from Dec 20 – Dec 27',
        sections: [
          { title: 'Effects', html: `<h3>Bonuses for Owning</h3>
            <dl><dt>Own 1 Max Luck</dt><dd>10% Off Luck Exchange</dd><dt>Own 2 Max Luck</dt><dd>+60 Library Points</dd><dt>Own 3 Max Luck</dt><dd>+1 Bonus Luck Chest</dd></dl>
            <h3>Bonus for Using</h3>
            <p class="g-use">Put a Max Luck Mon in the first slot of your team for +1 Bonus Luck Chest<br>※Doesn't stack with the Own 3 Max Luck bonus</p>` },
          { title: "This Week's Mons", library: true, html: `<p class="g-count"><em>Max Luck Mons Owned (ML = <i>極</i>)</em> <span><b>5</b>/8</span></p>
            <p class="g-dates">Active Dates: Dec 20 11:00 – Dec 27 10:59 (JP Time)</p>${luckyGrid([...LUCKY_FIRST, ...LUCKY_SECOND])}` },
          { title: "Next Week's Mons", library: true, html: `<p class="g-dates">Active Dates: Dec 27 11:00 – Jan 03 10:59 (JP Time)</p>${luckyGrid(LUCKY_SECOND)}
            <div class="g-tba"><i></i><i></i><i></i><i></i><span>Next week's lucky mons TBA</span></div>` },
        ],
      },
      items: [],
      taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'navi': {
      title: 'Navi (Limited Time)', ver: '33.2', parent: 'home', shot: 'screens/navi.png',
      list: { ...NAVI, sections: [
        naviRow('tower', 'Tower of Champions', 66, '3 days'),
        naviRow('caves', 'Uncharted Caves', 10, '7 days'),
        naviRow('sacred', 'Sacred Beasts', 5, '9 days'),
        { title: 'Limited Time Note', html: '<div class="n-note"><p>Will change depending on time</p></div>' },
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'navi-regular': {
      title: 'Navi (Regular)', ver: '33.2', parent: 'home', shot: 'screens/navi.png',
      list: { ...NAVI, sections: [
        naviRow('event', 'Event Quests', 26),
        naviRow('normal', 'Normal Quests', 180),
        naviRow('evo', 'Evo Mats Quests', 4),
        naviRow('library', 'Library', 1109),
        naviRow('guardian', 'Guardian Beast', 74),
        naviRow('prologue', 'Tower of Champions Beginnings', 40),
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'navi-collect': {
      title: 'Collect Mons & Mats', ver: '33.2', parent: 'navi', shot: 'screens/navi_collect.png',
      list: { title: 'Striker Navi', skin: 'navi collect', tabs: [['Event Quests', 'navi-collect'], ['Library']],
        extra: '<a class="n-icon n-ranking" href="#navi-ranking">Ranking</a>', sections: [
        collectRow('mons', 'Collect Mons', 6),
        collectRow('zetsu', 'Collect Zetsu-difficulty Mons', 16),
        { title: 'Library Tab', html: '<div class="n-note"><p>The Library tab has the exact same format</p></div>' },
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'navi-ranking': {
      title: 'Ranking', ver: '33.2', parent: 'navi', shot: 'screens/navi_ranking.png',
      list: { title: 'Striker Navi', skin: 'navi ranking', example: 'Example from Dec 22',
        extra: '<a class="n-icon n-collect" href="#navi-collect">Collect<br>Mons &amp; Mats</a>', sections: [
        { title: 'Popular Mons', areas: [['Popular Mons: Premium Gacha', 'icons/ranking_popular_gacha.png'], ['Popular Mons: Non-Gacha Mons', 'icons/ranking_popular_other.png']] },
        { title: 'Trending Mons', areas: [['Trending Mons: Premium Gacha', 'icons/ranking_trending_gacha.png'], ['Trending Mons: Non-Gacha Mons', 'icons/ranking_trending_other.png']] },
        { title: 'Green !', html: '<div class="n-note"><p class="n-key"><img src="icons/ranking_evo.png" alt="Green !"> Owned, but in a different evo form</p></div>' },
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'missions': {
      title: 'Missions (Step Up)', ver: '33.2', parent: 'home', shot: 'screens/missions.png',
      list: { title: 'Step Up Missions', skin: 'missions stepup', tabs: MISSION_TABS, extra: MISSION_EXTRA, wide: true, levels: ['Beginner', 'Mid-Level', 'High-Level'], sections: [
        { title: 'Step Up Note', html: '<div class="n-note"><p>This tab will go away if you have completed all missions</p></div>' },
        missionStep('Beginner', 1, 1, ORBS, [
          ['Have 1 Max Level ★6 Mon', 'orb', '×1'],
          ['Change your Friend Monster', 'orb', '×1'],
          ['Clear a Normal Quest', 'orb', '×1'],
          ['Clear an Evo Mats Quest', 'orb', '×1'],
          ['Clear 5 Normal Quests', 'orb', '×1'],
        ]),
        missionStep('Beginner', 2, 6, ORBS, [
          ['Clear a quest with a Max Luck Mon in the first slot of your team', 'orb', '×1'],
          ['Have 3 Max Level ★6 Mons', 'orb', '×1'],
          ['Clear a Goku (極) Quest', 'orb', '×1'],
          ['Reach Rank 40', 'orb', '×1'],
          ['Login for 2 days', 'orb', '×1'],
        ]),
        missionStep('Beginner', 3, 11, GACHA, [
          ['Clear a quest in Co-Op', 'orb', '×1'],
          ['Clear Co-Op quests with 5 new friends', 'orb', '×1'],
          ['Clear 3 Kyuukyoku (究極) Quests', 'orb', '×1'],
          ['Have 3 Mons with 10+ Luck', 'orb', '×1'],
          ['Collect 60 Orbs', 'orb', '×1'],
        ]),
        missionStep('Mid-Level', 1, 1, ORBS, [
          ['Have 1 Max Luck Mon', 'sharls', '×10'],
          ['Clear 5 Kyuukyoku (究極) Quests', 'staminamin', '×3'],
          ['Clear a Geki-Kyuukyoku (激究極) Quest', 'turtles', '×25 each'],
          ['Clear 3 Evo Mats Quests', 'levelscroll', '×1'],
        ]),
        missionStep('Mid-Level', 2, 5, ORBS, [
          ['Clear 10 Kyuukyoku (究極) Quests', 'continuemin', '×3'],
          ['Reach Rank 60', 'evomats', '×60 each'],
          ['Clear 5 Geki-Kyuukyoku (激究極) Quests', 'biscuit', '×1'],
          ['Login for 5 days', 'travelbell', '×1'],
        ]),
        missionStep('Mid-Level', 3, 9, GACHA, [
          ['Have 2 Max Luck Mons', 'wakuwakumin', '×3'],
          ['Clear Floor 5 in Tower of Champions Beginnings', 'turtles', '×25 each'],
          ['Clear 10 Geki-Kyuukyoku (激究極) Quests', 'morling', '×20 each'],
          ['Login for 7 days', 'typescroll', '×1'],
        ]),
        missionStep('High-Level', 1, 1, ORBS, [
          ['Clear 15 Geki-Kyuukyoku (激究極) Quests', 'sharls', '×10'],
          ['Clear a Chouzetsu (超絶) or higher Quest', 'dragongem', '×10 each'],
          ['Clear Floor 10 in Tower of Champions Beginnings', 'berryscroll', '×1'],
          ['Login for 9 days', 'eraberu', '×1'],
        ]),
        missionStep('High-Level', 2, 5, ORBS, [
          ['Have 3 Max Luck Mons', 'staminamin', '×3'],
          ['Reach Rank 100', 'morling', '×20 each'],
          ['Clear Floor 15 in Tower of Champions Beginnings', 'miraclemin', '×1'],
          ['Login for 12 days', 'stick', '×1'],
        ]),
        missionStep('High-Level', 3, 9, GACHA, [
          ['Have 5 Max Luck Mons', 'continuemin', '×3'],
          ['Clear 3 Chouzetsu (超絶) or higher Quests', 'wakuwakumin', '×3'],
          ['Clear All of Tower of Champions Beginnings', 'shinevo', '×50'],
          ['Login for 14 days', 'connect', '×1'],
        ]),
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'missions-regular': {
      title: 'Missions (Regular)', ver: '33.2', parent: 'home', shot: 'screens/missions_regular.png',
      list: { title: 'Missions', skin: 'missions regular', tabs: MISSION_TABS, extra: MISSION_EXTRA + '<span class="m-claim">Claim All</span>', wide: true, sections: [
        missionCard('rank', 'Rank Missions', 'Reach Rank X', 'Free ★6 Gacha every 100 ranks, starting at Rank 200. Every 500 ranks is a guaranteed Limited ★6 instead', { head: 'Rank Missions' }),
        missionCard('stamina', 'Spend Stamina', 'Spend X Stamina', 'Alternates between Orbs and Orb Tickets (10 of each in total). Resets every year with the October update. Only counts Solo or as Co-Op host'),
        missionCard('play', 'Play Quests', 'Play X Quests', '1 Orb every 1000 plays, 5 Orbs every 10000 plays'),
        missionCard('clear', 'Clear Quests', 'Clear X Quests', '1 Orb every 1000 clears, 5 Orbs every 10000 clears'),
        missionCard('login', 'Login Rewards', 'Login for X days total', '10 Orbs every 50 days. 50 Orbs every 365 days'),
        missionCard('luck', 'Luck Missions', 'Get X to 30 Luck', 'Certain Chou-Kyuukyoku (超究極) Mons, like ピノック, シーラ and ケラート, each give a Super Type Scroll at 30 Luck. Find their quests in the Library'),
        missionCard('shin', 'Shin Monster Quests', 'Clear Shin Monster Quests', 'There are many other similar ones. Clear a Shin (真) Mon’s Chou-Kyuukyoku (超究極) quest and claim this to unlock its evolution'),
        missionCard('sticker', 'Sticker Missions', 'Clear X Event Quests', 'There are many other similar ones. Stickers are only for decorating your Boards. Some missions can be repeated', { head: 'Sticker', times: 'X more times available' }),
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'missions-recurring': {
      title: 'Missions (Recurring)', ver: '33.2', parent: 'home', shot: 'screens/missions_regular.png',
      list: { title: 'Missions', skin: 'missions regular recurring', tabs: MISSION_TABS, extra: MISSION_EXTRA + '<span class="m-claim">Claim All</span>', wide: true, sections: [
        missionCard('cm_item', 'CM: Item', 'Watch a CM to get an item', 'Watch a CM, or use a CM Skip Ticket to get the reward right away. There’s a rare chance of a <b class="yellow">Lucky Result</b>!', { top: true, under: '<b class="yellow">Lucky Result</b>: a rarer item, sometimes even Orbs', times: 'Resets at 4 AM / 4 PM (JP Time)', left: 'X hours left' }),
        missionCard('cm_box', 'CM: Monster Box', 'Watch a CM to expand your Monster Box', '', { under: '<b class="yellow">Lucky Result</b>: +10 Box space instead of +1', times: 'Resets at 4 AM / 4 PM (JP Time)', left: 'X hours left' }),
        missionCard('castle', 'Castle Missions', 'Clear X Battles total in Castle', 'Counts battles from both Castle (試練の間) and Gardens (空中庭園). Resets on the 1st of every month<br><b class="warn">Scheduled to end in July 2027</b>', { top: true, head: 'Castle Only', left: 'X days left' }),
        { title: 'Castle Rewards', html: castleRewards() },
        missionCard('week1', 'Weekly Mission ①', 'Clear 1 Quest', 'Clear any 1 quest a day, up to 4 a week (Missions ① to ④). Resets every Monday at 4 AM (JP Time)', { top: true, head: 'Mission ①' }),
        missionCard('week2', 'Weekly Mission ②', 'Clear 1 Quest', '', { head: 'Mission ②' }),
        missionCard('week3', 'Weekly Mission ③', 'Clear 1 Quest', '', { head: 'Mission ③', times: 'Unlocks at 4 AM the day after clearing Mission ②' }),
        missionCard('week4', 'Weekly Mission ④', 'Clear 1 Quest', '', { head: 'Mission ④', times: 'Unlocks at 4 AM the day after clearing Mission ③' }),
      ] },
      items: [], taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'more-options': {
      title: 'More Options', ver: '33.0', parent: 'home', shot: 'screens/more_options.png', view: [14, 712, 1426, 2158],
      items: [
        { n: 1, name: 'Official Info', text: 'Contains all the official SNS accounts', at: [80, 912], lit: [{ r: [65, 896, 392, 1174, 22] }] },
        { n: 2, name: 'Dictionary', text: 'Opens browser to the Official Dictionary website (External Link)', at: [407, 912], lit: [{ r: [393, 896, 720, 1174, 22] }] },
        { n: 3, name: 'Help', text: 'Opens the in-game help pages<br>[No Translations Planned]', at: [734, 912], lit: [{ r: [720, 896, 1047, 1174, 22] }] },
        { n: 4, name: 'Return to Title', text: 'Returns to the title animation', at: [80, 1343], lit: [{ r: [65, 1327, 392, 1605, 22] }] },
        { n: 5, name: 'Options', at: [407, 1343], lit: [{ r: [393, 1327, 720, 1605, 22] }], to: 'options-basic' },
        { n: 6, name: 'Data Backup', at: [734, 1343], lit: [{ r: [720, 1327, 1047, 1605, 22] }], to: 'data-backup' },
        { n: 7, name: 'Other', text: '[No Translations Planned]', at: [1060, 1343], lit: [{ r: [1046, 1327, 1373, 1605, 22] }] },
      ],
      taps: [{ to: 'home', shape: { c: [721, 2020, 89] }, label: 'Close' }],
    },
    'options-basic': {
      title: 'Options (Basic)', ver: '33.2', parent: 'more-options', shot: 'screens/options.png',
      list: {
        title: 'Options', tabs: OPTION_TABS,
        sections: [
          { title: 'Sound', rows: [
            { text: 'Play Sound', on: true },
            { text: 'Volume', volume: ['Music', 'Sound Effects'] },
          ] },
          { title: 'Auto-Lock Mons', rows: [
            { text: 'Automatically Lock any ★6-evolvable Gacha mons', on: true },
          ] },
          { title: 'Animations', rows: [
            { text: 'Skip the animation when using any scrolls', on: true },
          ] },
          { title: 'Graphics', rows: [
            { choices: ['Low', 'Med', 'High', 'Max'], sel: 3, notes: ['Lowering quality may fix slowdowns', 'Raising the quality above what it was at launch closes Monst'] },
          ] },
          { title: 'Android Display', rows: [
            { text: 'Hide Navigation Bar', on: false, notes: ['Swipe up from the bottom to show it', 'Changing this closes Monst'] },
          ] },
          { title: 'Oragon Navi', rows: [
            { text: 'Show Oragon Navi on the Home screen', on: true },
          ] },
          { title: 'Sticker Settings', rows: [
            { text: 'Also show stickers on your Dragon Board in the in-app dragon background', on: true },
            { text: 'Hide the completion count for normal Sticker Missions', on: true },
          ] },
          { title: 'Monspot', rows: [
            { text: 'Auto-place MySpot the first time you open Monspot each day', on: true },
            { text: 'Attach an antenna when placing MySpot if you own no Power', on: true },
          ] },
        ],
      },
      items: [],
      taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'options-quest': {
      title: 'Options (Quest)', ver: '33.2', parent: 'more-options', shot: 'screens/options.png',
      list: {
        title: 'Options', tabs: OPTION_TABS,
        sections: [
          { title: 'Display', rows: [
            { text: 'Make the aim arrow easier to see', on: true },
            { text: 'Show target marks with Gauge Killer', on: true },
            { text: 'Show guide with Gauge Anti Block', on: true },
            { text: 'Show shot order', on: true },
          ] },
          { title: 'Co-op Host Settings', rows: [
            { text: 'Auto-kick guests who skip', to: 'host-settings' },
          ] },
          { title: 'Special Effects', rows: [
            { text: 'Play Special SS cut-ins', on: true },
            { text: "Use the mon's own BGM in the final battle", on: true },
          ] },
          { title: 'Time', rows: [
            { text: 'Show time on map clear', on: true },
          ] },
          { title: 'Vibration', rows: [
            { text: 'Vibrate in Co-Op:<br>• on your turn<br>• when a player disconnects', on: true },
            { text: 'Vibrate when someone joins a co-op lobby', on: true },
          ] },
          { title: 'GJ Stamp Settings', rows: [
            { text: 'Force the default Good Job Stamp', on: false },
          ] },
          { title: 'Save', rows: [
            { text: 'Enable saving victory screenshots', on: true },
          ] },
          { title: 'Disallow Collab Mons', help: 'collab-help', rows: [
            { text: 'Disallow collab mons in team', on: false },
          ] },
        ],
      },
      items: [],
      taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'options-notifications': {
      title: 'Options (Notifications)', ver: '33.2', parent: 'more-options', shot: 'screens/options.png',
      list: {
        title: 'Options', tabs: OPTION_TABS,
        sections: [
          { title: 'Quest Notifications', rows: [
            { text: 'When a new Zetsu-difficulty or <nobr>Chou-Kyuukyoku</nobr> quest first appears', on: true },
            { text: 'Tower of Champions', to: 'notify-tower-of-champions' },
            { text: 'Abyss', to: 'notify-abyss' },
            { text: 'Abyss Depths', to: 'notify-abyss-depths' },
            { text: 'Uncharted Caves', to: 'notify-uncharted-caves' },
            { text: 'Zetsu Tournament', to: 'notify-zetsu-tournament' },
            { text: 'Castle', to: 'notify-castle' },
            { text: 'Mausoleum', to: 'notify-mausoleum' },
          ] },
          { title: 'Monspot Notifications', rows: [
            { text: 'When a mon finishes training at the Monspot Training Door', on: true },
          ] },
          { title: 'Gouzetsu Bonus', rows: [
            { text: 'When Gouzetsu Bonus items can be claimed', on: true },
          ] },
          { title: 'Full Stamina', rows: [
            { text: 'When stamina is full', on: true },
          ] },
          { title: 'App Notifications', rows: [
            { text: "When it's Monst Day", on: true },
            { text: 'Noon, 2 days before the Gacha Ridora Lab claim deadline', on: true },
            { text: 'When Mining Points are unused', on: true },
            { text: 'Juushinka unlock info for owned mons', on: true },
            { text: 'Show ! icon when an ad can be watched', on: true },
            { text: 'Show ! icon when Mining Tickets can be bought', on: false },
            { text: 'Show ! icon when Battle Cards are discounted', on: true },
          ] },
        ],
      },
      items: [],
      taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'host-settings': {
      title: 'Co-op Host Settings', ver: '33.2', parent: 'options-quest', shot: 'screens/options.png', items: [], taps: [],
      popup: { title: 'Co-op Host Settings', boxes: [
        { text: 'Auto-kick guests who skip', on: true, as: 'Setting' },
        { prompt: 'Disconnects a guest after they skip this many turns without shooting', choices: ['1x', '2x', '3x'], sel: 1, as: 'Limit' },
      ] },
    },
    'collab-help': {
      title: 'About Disallow Collab Mons', ver: '33.2', parent: 'options-quest', shot: 'screens/options.png', items: [], taps: [],
      popup: { title: 'About Disallow Collab Mons', plate: 'Disallow Collab Mons', help: [
        ['Team', 'No collab mons in team (including Guardian Beasts)'],
        ['Co-op List / Co-op Lobby', 'All titles, badges, and frames are hidden'],
        ['GJ Stamps', 'The default one plays'],
        ['Friend Request Screen', "If a friend's mon is from a collab, the mon is hidden"],
        ['Strike Stickers', 'Collab stickers are hidden from in-game backgrounds'],
      ] },
    },
    'notify-tower-of-champions': notifyPage('Tower of Champions', NOT_CLEARED),
    'notify-abyss': notifyPage('Abyss', NOT_CLEARED),
    'notify-abyss-depths': notifyPage('Abyss Depths', NOT_CLEARED, false),
    'notify-uncharted-caves': notifyPage('Uncharted Caves', NOT_CLEARED),
    'notify-zetsu-tournament': notifyPage('Zetsu Tournament', NOT_CLEARED),
    'notify-castle': notifyPage('Castle', LEFTOVERS, false, 'resets', 'Reset'),
    'notify-mausoleum': notifyPage('Mausoleum', LEFTOVERS),
    'data-backup': {
      title: 'Data Backup', ver: '33.0', parent: 'more-options', shot: 'screens/data_backup.png',
      items: [
        { n: 1, name: 'Important Notes (Legalese)', text: 'Opens a webpage', at: [128, 618], lit: [{ r: [88, 602, 1345, 788, 16] }] },
        { n: 2, name: 'Link / Back Up', text: 'Shows the Backup popup', at: [128, 862], lit: [{ r: [88, 847, 1345, 1037, 16] }], to: 'backup' },
      ],
      taps: [{ back: true, shape: { r: [12, 419, 222, 532, 26] }, label: 'Back' }],
    },
    'backup': {
      title: 'Backup', ver: '33.0', parent: 'data-backup', shot: 'screens/backup.png', view: [64, 760, 1382, 2292],
      items: [
        { n: 1, name: 'Backup', text: 'Backing up lets you transfer your data if you delete the app or change devices.<br><b class="warn">Never share your MIXI ID or verification code.</b><br>A MIXI ID is required.', at: [112, 944], lit: [{ r: [98, 932, 1342, 2043, 20] }] },
        { n: 2, name: 'Yes', text: 'Opens the backup webpage', at: [150, 2095], lit: [{ r: [126, 2081, 493, 2227, 20] }] },
        { n: 3, name: 'No', at: [973, 2095], lit: [{ r: [949, 2081, 1317, 2227, 20] }], back: true },
      ],
      taps: [],
    },
  },
};
