/* ThaliKit QA — headless jsdom, no external resources.
   Hand-verified seed expectations (relative to today, so they hold on any run date):
   TODAY seeds: Breakfast idli(2)+sambar+filter coffee = 78+130+60 = 268 kcal,
     P 2+5+2=9, C 16+18+8=42, F 0.5+4+2=6.5.
     Lunch rice+sambar+poriyal+curd = 205+130+110+122 = 567 kcal,
     P 4+5+3+7=19, C 45+18+12+9=84, F 0.5+4+6+6=16.5.
     Snacks banana+chai = 105+70 = 175 kcal, P 1+2=3, C 27+10=37, F 0.4+2.5=2.9.
     Dinner empty.
   TODAY TOTALS: 268+567+175 = 1010 kcal; P 9+19+3=31; C 42+84+37=163; F 6.5+16.5+2.9=25.9.
   Ring: 1010/2000 = 50.5% -> 51%. Left: 990 kcal.
   HISTORY (past 6 days, kcal): 1875, 2140, 1980, 2210, 1790, 2055.
     Sum 12050, avg 2008. Closest to 2000 target: 1980 (20 off).
   STREAK: 7 days (6 history days + today with items).
   WEIGHTS: 68.4, 68.2, 68.0, 67.9 (4 entries, latest today 67.9).
   FOODS: 45 entries. Categories: 7 chips. Guides: 6.
   addFood('dosa','dinner'): dinner 168, total 1010+168=1178.
   Search 'dosa' -> 2 foods (plain + masala). Category 'Sweets' -> 4 foods.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/thalikit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent : null; }
function q(sel) { return document.querySelector(sel); }
function qa(sel) { return Array.from(document.querySelectorAll(sel)); }

setTimeout(() => {
  try {
    const TK = window.ThaliKit;
    t('ThaliKit exposed', !!TK);
    t('no uncaught JS errors', errors.length === 0, errors.join(' | '));

    // --- seed totals ---
    const tot = TK.dayTotals();
    t('today total kcal = 1010', tot.kcal === 1010, 'got ' + tot.kcal);
    t('today protein = 31', Math.round(tot.p) === 31, 'got ' + tot.p);
    t('today carbs = 163', Math.round(tot.c) === 163, 'got ' + tot.c);
    t('today fat = 25.9', Math.abs(tot.f - 25.9) < 0.01, 'got ' + tot.f);
    t('ring shows 51%', txt('ringPct') === '51%', 'got ' + txt('ringPct'));
    t('ring label 1,010 of 2,000', txt('ringLabel') === '1,010 of 2,000 kcal logged', 'got ' + txt('ringLabel'));
    t('stat eaten 1,010 kcal', txt('statEaten') === '1,010 kcal', 'got ' + txt('statEaten'));
    t('stat left 990 kcal', txt('statLeft') === '990 kcal', 'got ' + txt('statLeft'));
    t('stat protein 31 g', txt('statProtein') === '31 g', 'got ' + txt('statProtein'));
    t('means line mentions 990 left', (txt('meansLine') || '').includes('990'), txt('meansLine'));
    t('streak = 7', TK.streak() === 7, 'got ' + TK.streak());
    t('streak pill text', txt('streakText') === '7-day streak', 'got ' + txt('streakText'));

    // --- meals ---
    t('4 meal cards', qa('.meal').length === 4, 'got ' + qa('.meal').length);
    const mealKcals = qa('.meal-kcal b').map(e => e.textContent);
    t('breakfast 268', mealKcals[0] === '268', 'got ' + mealKcals[0]);
    t('lunch 567', mealKcals[1] === '567', 'got ' + mealKcals[1]);
    t('snacks 175', mealKcals[2] === '175', 'got ' + mealKcals[2]);
    t('dinner 0', mealKcals[3] === '0', 'got ' + mealKcals[3]);

    // --- week + weight ---
    t('week avg 2,008 kcal', txt('wkAvg') === '2,008 kcal', 'got ' + txt('wkAvg'));
    t('week best 1,980 kcal', (txt('wkBest') || '').startsWith('1,980 kcal'), 'got ' + txt('wkBest'));
    t('week streak 7 days', txt('wkStreak') === '7 days', 'got ' + txt('wkStreak'));
    t('weight log 4 entries', qa('#wtLog li').length === 4, 'got ' + qa('#wtLog li').length);
    t('latest weight 67.9', (qa('#wtLog li')[0].textContent || '').includes('67.9'), qa('#wtLog li')[0].textContent);

    // --- library ---
    t('45 foods in database', TK.FOODS.length === 45, 'got ' + TK.FOODS.length);
    t('7 category chips', qa('#libChips .chip').length === 7, 'got ' + qa('#libChips .chip').length);
    t('45 food cards rendered', qa('.food').length === 45, 'got ' + qa('.food').length);
    t('6 guides', qa('.guide').length === 6, 'got ' + qa('.guide').length);

    // search filter
    const search = document.getElementById('libSearch');
    search.value = 'dosa';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    t('search dosa -> 2 foods', qa('.food').length === 2, 'got ' + qa('.food').length);
    search.value = '';
    search.dispatchEvent(new window.Event('input', { bubbles: true }));
    t('search cleared -> 45 foods', qa('.food').length === 45, 'got ' + qa('.food').length);

    // category filter
    const sweetsChip = qa('#libChips .chip').find(c => c.textContent === 'Sweets');
    sweetsChip.click();
    t('Sweets category -> 4 foods', qa('.food').length === 4, 'got ' + qa('.food').length);
    const allChip = qa('#libChips .chip').find(c => c.textContent === 'All');
    allChip.click();
    t('All category -> 45 foods', qa('.food').length === 45, 'got ' + qa('.food').length);

    // --- add food ---
    TK.addFood('dosa', 'dinner');
    t('add dosa to dinner: total 1178', TK.dayTotals().kcal === 1178, 'got ' + TK.dayTotals().kcal);
    t('dinner now 168', qa('.meal-kcal b')[3].textContent === '168', 'got ' + qa('.meal-kcal b')[3].textContent);
    TK.addFood('dosa', 'dinner');
    t('add same food again increments qty: total 1346', TK.dayTotals().kcal === 1346, 'got ' + TK.dayTotals().kcal);

    // qty stepper via DOM: dinner first item inc button
    // NOTE: re-query the meal card each time — renderAll() rebuilds the list.
    let dinnerMeal = qa('.meal')[3];
    const incBtn = dinnerMeal.querySelector('[data-act="inc"]');
    incBtn.click();
    t('DOM inc button: total 1514', TK.dayTotals().kcal === 1514, 'got ' + TK.dayTotals().kcal);
    dinnerMeal = qa('.meal')[3];
    const decBtn = dinnerMeal.querySelector('[data-act="dec"]');
    decBtn.click();
    t('DOM dec button: total 1346', TK.dayTotals().kcal === 1346, 'got ' + TK.dayTotals().kcal);
    dinnerMeal = qa('.meal')[3];
    const delBtn = dinnerMeal.querySelector('[data-act="del"]');
    delBtn.click();
    t('DOM del button removes dinner: total 1010', TK.dayTotals().kcal === 1010, 'got ' + TK.dayTotals().kcal);

    // --- custom food ---
    document.getElementById('cfName').value = 'Rava dosa';
    document.getElementById('cfKcal').value = '210';
    document.getElementById('cfP').value = '5';
    document.getElementById('cfC').value = '34';
    document.getElementById('cfF').value = '6';
    document.getElementById('cfAdd').click();
    t('custom food added to state', TK.state().custom.length === 1, 'got ' + TK.state().custom.length);
    t('custom food renders (46 cards)', qa('.food').length === 46, 'got ' + qa('.food').length);
    TK.addFood(TK.state().custom[0].id, 'snacks');
    t('custom food logs: total 1220', TK.dayTotals().kcal === 1220, 'got ' + TK.dayTotals().kcal);

    // --- weight log ---
    // NOTE: today already has a seeded sample weight (67.9), so logging today
    // UPDATES that entry in place (one weight per day) — count stays 4.
    document.getElementById('wtInput').value = '67.7';
    document.getElementById('wtAdd').click();
    t('weight updates in place, still 4 entries', qa('#wtLog li').length === 4, 'got ' + qa('#wtLog li').length);
    t('latest weight now 67.7', (qa('#wtLog li')[0].textContent || '').includes('67.7'), qa('#wtLog li')[0].textContent);

    // --- target edit ---
    const setTarget = document.getElementById('setTarget');
    setTarget.value = '1800';
    setTarget.dispatchEvent(new window.Event('change', { bubbles: true }));
    t('target edit to 1800: ring 68%', txt('ringPct') === '68%', 'got ' + txt('ringPct'));
    t('ring label updates', txt('ringLabel') === '1,220 of 1,800 kcal logged', 'got ' + txt('ringLabel'));
    setTarget.value = '2000';
    setTarget.dispatchEvent(new window.Event('change', { bubbles: true }));
    t('target restored to 2000', txt('ringPct') === '61%', 'got ' + txt('ringPct'));

    // --- intro + coach ---
    TK.hideIntro();
    t('intro hides (done class)', document.getElementById('intro').classList.contains('done'));
    t('coach appears after intro', document.getElementById('coach').classList.contains('show'));
    document.getElementById('coachNext').click();
    t('coach step 2', txt('coachStep') === 'Step 2 of 3', 'got ' + txt('coachStep'));
    document.getElementById('coachNext').click();
    t('coach step 3', txt('coachStep') === 'Step 3 of 3', 'got ' + txt('coachStep'));
    document.getElementById('coachNext').click();
    t('coach closes on Done', !document.getElementById('coach').classList.contains('show'));

    // --- copy summary does not throw ---
    let copyThrew = false;
    try { document.getElementById('copyBtn').click(); } catch (e) { copyThrew = true; }
    t('copy summary does not throw', !copyThrew);

    // --- remove samples keeps user entries ---
    TK.removeSamples();
    const st = TK.state();
    t('remove samples: history empty', st.history.length === 0, 'got ' + st.history.length);
    t('remove samples: weights keep user entry', st.weights.length === 1 && st.weights[0].kg === 67.7, 'got ' + JSON.stringify(st.weights));
    t('remove samples: custom food survives in snacks', TK.dayTotals().kcal === 210, 'got ' + TK.dayTotals().kcal);
    t('streak after sample removal is 1', TK.streak() === 1, 'got ' + TK.streak());

    // --- erase all (two-tap) ---
    document.getElementById('eraseAll').click();
    t('erase arms on first tap', document.getElementById('eraseAll').textContent.includes('Tap again'));
    document.getElementById('eraseAll').click();
    t('erase clears today', TK.dayTotals().kcal === 0, 'got ' + TK.dayTotals().kcal);
    t('erase clears history', TK.state().history.length === 0);
    t('erase clears weights', TK.state().weights.length === 0);
    t('erase resets ring to 0%', txt('ringPct') === '0%', 'got ' + txt('ringPct'));

    // --- static checks ---
    t('no pictographic emoji in file', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(html));
    t('no "undefined" in rendered body text', !document.body.textContent.includes('undefined'));
    t('no lorem ipsum', !/lorem ipsum/i.test(html));
    t('hero image referenced', html.includes('thalikit-hero.webp'));
    t('flat-lay image referenced', html.includes('thalikit-flatlay.webp'));
    t('ends with </html>', html.trimEnd().endsWith('</html>'));
    t('single script block', (html.match(/<script>/g) || []).length === 1);
    t('single style block', (html.match(/<style>/g) || []).length === 1);
    t('no external images besides fonts', !/https?:\/\/[^"']+\.(png|jpe?g|webp|gif)/.test(html.replace(/fonts\.g(oo)?gleapis\.com/g, '')));
  } catch (e) {
    fail++;
    console.log('FAIL: harness exception — ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
  }
  console.log('\nThaliKit QA: ' + pass + ' passed, ' + fail + ' failed, ' + errors.length + ' uncaught errors');
  process.exit(fail || errors.length ? 1 : 0);
}, 300);
