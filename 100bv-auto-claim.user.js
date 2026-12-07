// ==UserScript==
// @name         100B VTubers 市场自动领包
// @namespace    https://laplace.live/100bv
// @version      1.5.0
// @updateURL    https://raw.githubusercontent.com/zuowanxiao/100bv-game-assistant/refs/heads/main/100bv-auto-claim.user.js
// @downloadURL  https://raw.githubusercontent.com/zuowanxiao/100bv-game-assistant/refs/heads/main/100bv-auto-claim.user.js
// @description  自动领包、快速开包、存档、300 倍变速和奖杯辅助。
// @match        https://laplace.live/100bv*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(() => {
  'use strict';

  const gamePath = /^\/100bv\/?$/;
  const panelId = 'laplace-auto-claim';
  if (!gamePath.test(location.pathname) || document.getElementById(panelId)) return;
  const storageKey = 'laplace-100bv-assistant';
  let savedOptions;
  try { savedOptions = JSON.parse(sessionStorage.getItem(storageKey) ?? '{}'); } catch { /* Use defaults. */ }

  function makeMotionControl(enabled) {
    if (typeof window.matchMedia !== 'function') return () => {};
    const query = '(prefers-reduced-motion: reduce)';
    const original = window.matchMedia;
    const preference = original.call(window, query);
    const readMatches = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(preference), 'matches')?.get;
    if (!readMatches) return () => {};
    let active = enabled;
    Object.defineProperty(preference, 'matches', { get: () => active || readMatches.call(preference) });
    window.matchMedia = function matchMedia(queryText) {
      const result = original.call(window, queryText);
      return result.media === query ? preference : result;
    };
    return (enabledNow) => {
      const previous = preference.matches;
      active = enabledNow;
      if (preference.matches !== previous) {
        preference.dispatchEvent(new MediaQueryListEvent('change', { matches: preference.matches, media: query }));
      }
    };
  }

  const setOpeningMotion = makeMotionControl(savedOptions?.autoOpen === true && savedOptions.openingPace !== 'slow');
  const giftCodePattern = /^V1\.[\w-]{2,70}\.[a-z0-9]{1,7}$/;
  const bundledGifts = `
50389878129 V1._5i9xW5ePhf5sIr2xTweew.1kvmbsc 1
51361884958 V1._5i9nGtAIFbssN72xTxE.zxsgxx 14
26527039967 V1._5iwxn1DLVXjsI32xzwf.hr8xay 6
93641823433 V1._5jixz1EP13kr5XqwzwfYgo.1n0o909 78
2658056874 V1._5jix3RAIxC3sI_2xTwdJA.12wkklg 4
91044808347 V1._5jixXlaNlPwrZXp2yIBfQc.kiihop 1
49169225616 V1._5i-nDsZcgXusIr2xTwcJA.v0ao22 1
66383960458 V1._5immHtLKRTssN72xTwePA.1etf1bo 14
93414470865 V1._5jixnpdLAax5pWt2yIBf1A.1j1u2e4 30
33378123387 V1._5i1kz1CdxGysI72xTxE.14cpa72 5
17553483275 V1._5jrwmxddQDvsNr2xDwddQ.30rvic 10
58521265372 V1._5iihngbMwfysI_2xTwefQ.1371zgu 4
91188309795 V1._5jixXoZch20-JWz2yIBfx8.mrn6ks 20
16599858082 V1._5jknWceLAP4sNb2xTweIA.1yoi9uq 22
60735199005 V1._5ihh2ocdAy4sI_2xTwcLg.hnu9cy 4
14611725174 V1._5jlgGNMPQX0sIqq2yIBfQg.fk13g4 63
68674217089 V1._5ilmnxfM1XlsIj2xTwcPg.olpcns 3
14219504170 V1._5jlmjhSJQn4sN_2xTxB.1mh5gms 13
71957958895 V1._5irwjxdNALrsNj2xDweKA.1xxwpnx 12
19218219556 V1._5jrhHgbclC1sNH2xTwdKA.1s68aas 19
59348316988 V1._5ihyWRNIgPysNn2xTwceg.ux5e6u 11
98849695552 V1._5jiyWhZLFW5-ZXqxDwfYlr2.es2hv0 73
68343256064 V1._5illTRechLqsNz2xiQdYlo.cazqjg 16
27180102533 V1._5iwmGRIPwe0sI_2xTxK.1dxcqdm 4
51700805851 V1._5i9gjxIN1f3sND2xTwcIQ.1l7760s 20
83923669259 V1._5jiwmdSPQzs5JXu2yIBfQ8.1kpk75g 6
38668508974 V1._5i7gmQSJAzgsNT2xTwf.lw4wub 24
41154013945 V1._5i6h2AbJAGwsM_2xTweOA.2zh1r5 29
79345232 V1._5jikjVEcVyvrZXo2yFH.84zctc 3
86963396169 V1._5jiw3QdNQD58pXpzTwfYlvn.bog38b 44
41758415327 V1._5i5xmFcNQzjsIq12yIBfh0.1hm0fpj 58
80727241228 V1._5jiwT4YMBz7-ZW62yIBNA.ibqkgm 11
64194603906 V1._5inmGNecgD0sMP2xidaYlru.933o8v 33
79410386740 V1._5jiwGVLMFLqqpWv2yIBfRs.1gbf2b9 32
36851298940 V1._5i0iGpIf1zysImy2yIBfQM.1lvtshp 91
57078041902 V1._5iix3RZLh74sIq-2yIBfRg.3kkmx0 51
81994944202 V1._5jiwWIbKFP055Xp2yIBfgc.2k6rze 1
26723867450 V1._5iwyXRaf1fksI72xTwe.18rbm2m 5
33860571491 V1._5i1mndaLFLjsIj2xTwZ.u869dp 3
60567366977 V1._5ihhGISMQPpsIn2xDxO.fm6ybt 2
51757453685 V1._5i9gncbMhH1sIz2xTweLg.1e9ta14 7
49332807169 V1._5i-nntCfgnxsNj2xTweNQ.1suyc5d 12
70206480054 V1._5ikyT4eLhTosN72xDweNg.ftpwbf 14
39329244087 V1._5i6wmtHcR3nsIr2xTweew.1bblz7j 1
76244464649 V1._5ipwHVQLwL1sIq92yIBfh8.1seoayx 50
62108453816 V1._5igmjhYNwu5sIn2xDwcIw.zz9o9x 2
73563478766 V1._5irg2FZKQzwsNj2xDwa.ksjzx9 12
85225576953 V1._5jiwzhCdBOw8pXpjTweYlrz.3nvka7 69
63604205880 V1._5inx3pLMQfusIqh2yMBfQI.jblo7l 70
91556456447 V1._5jixj8cJAj5_JW92yIBfx8.1gw7p4f 14
15718369623 V1._5jkx3RIcAnnsNz2xTwcfQ.1kki97r 16
42921323306 V1._5i5gHgSP1TwsIqi2yIBIg.r7rbqg 71
90121879015 V1._5jixWhNfwn2qZXu2yIBfgw.c4yb9f 6
34950370294 V1._5i0wj1ANgbgsNX2xDwdfg.hvcw6h 23
98382609561 V1._5jiyToYIBbl8pXp2yABew.kdxk95 1
69613232978 V1._5ilijRScQezsNX2xTwcJg.1jfkk4k 23
95330087527 V1._5jix35GdQng6JWg2yIBfQY.7gab0q 33
59444927992 V1._5ihkj5QdB7ysMr2xDwcfw.8uqve2 26
76922121041 V1._5ipkzhNdwPpsN72xTwdKw.1xjmhpj 14
26944142009 V1._5iwlGFfL1W0sIqr2yIBf1k.1h8b0vs 64
23994710410 V1._5ixwHleP1XssIrs2yIBfgg.b0bnzb 40
54906784405 V1._5ijyD8YPx7xsIn2xDwdJg.jpy7hu 2
98810707180 V1._5jiyWgfJADsqpXphDwfYlqz.y4mztn 62
39750681818 V1._5i6yWhAdQGzsNr2xTweJQ.1lsxy4u 10
71986217077 V1._5irwmRbIAiwsInv2yIBfQY.1ugqbpe 79
87029487514 V1._5jiw3dIdB3i_5XpzTwfYlrj.aox558 44
11756737714 V1._5jmlWtEKBLssIn2xTwdPw.1msdbm0 2
97823431813 V1._5jiyHVeLQqz-pXpkDwfYljp.1r26vm6 50
54927113395 V1._5ijyGgcKRz3sM72xTxJ.47vu29 30
34227209703 V1._5i1gTxQMFWysIru2yIBfl8.16auhtr 42
72246503164 V1._5irxnlaJgm1sNz2xTxA.1gsorfx 16
33359177894 V1._5i1kn0cPgHksInr2yIBfV0.2akqq6 75
38875118039 V1._5i7hXUSN1X7sNf2xTwceQ.1ddzz1t 21
375376206 V1._5jlx2VHcxGvr5Xq2yBa.13g7242 1
73702661758 V1._5irhXpEMxb4sNj2xTwe.1ctg9yo 12
66474353684 V1._5immmkedA_qsMj2xTxO.lto1hd 28
9132923684 V1._5jnxzxDflTqsI_2xTwdeg.1511f7q 4
46581657673 V1._5i_lWlDK1flsIP2xTweNQ.1v08cao 8
22272266723 V1._5iyyG5IPh7vsNj2xTxa.ujojig 12
37968726878 V1._5i7lnVGK1HwsMr2xTwdeA.1g39wec 26
7105253037 V1._5jgyWRLfwb5sND2xTxd.6pj0wi 20
52300297000 V1._5i8wHQSMQLysI_2xTwdLw.1fhh2t9 4
95347078512 V1._5jix35ccRfs8ZWy2yABfx4.172boil 19
27021994181 V1._5iwlXodc1HpsIrp2yIBJg.gkpf2e 37
89065925144 V1._5jixHpQLRLuppWy2yIBKg.oyo698 19
12505261470 V1._5jmgXlIcg23sIz2xTwddQ.1sg2wdl 7
91610489757 V1._5jixj4YLhXg8pXs2yIBflo.1a7j0cp 4
47153396078 V1._5i_nnldP13wsIq62yIBfl8.ofya5n 47
74609337168 V1._5iqyXpCdlSxsNz2xTweIA.1jl47y5 16
15369437398 V1._5jkwjtBIxfssIn2xTwf.bgqypp 2
29025987306 V1._5i3kzxIKVG3sNX2xDwcIQ.djnejl 23
19893808997 V1._5jqxT0TI13psNP2xTwdOQ.1kkup5o 17
22258871569 V1._5iyyDlJMVywsI_2xTwceA.pr17b 4
17613828208 V1._5jrw2xeIBDysM_2xTwW.mibt0m 29
10244159211 V1._5jngGsZMRGysMP2xTwdKg.efxew2 33
98969833629 V1._5jiyWpZdFTlp5Xr2yIBOQ.1246up 3
  `.trim().split('\n').map(row => {
    const [id, code, month] = row.trim().split(' ');
    return { id, code, tier: 'N', month: month || null };
  });

  function start() {
    if (document.getElementById(panelId)) return;

    const text = (element) => element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
    const visible = (element) => Boolean(element?.getClientRects().length);
    const ready = (button) => visible(button) && !button.disabled && button.getAttribute('aria-disabled') !== 'true';
    const byText = (root, selector, pattern) => [...(root?.querySelectorAll(selector) ?? [])]
      .find((element) => visible(element) && pattern.test(text(element)));
    let autoClaim = savedOptions?.autoClaim !== false;
    let autoOpen = savedOptions?.autoOpen === true;
    let openingPace = savedOptions?.openingPace === 'slow' ? 'slow' : 'fast';

    let enterMarket = autoClaim;
    let inventoryEmpty = false;
    let collectingChests = false;
    let marketRefillRemaining;
    let marketBatch;
    let pendingMarketClaim;
    let noPackSince = 0;
    let actionAfter = 0;
    let lastAction;
    let rapidWake;
    const flipPace = 35;
    const marketPace = 75;
    let observedReveal;

    const panel = document.createElement('div');
    panel.id = panelId;
    panel.style.cssText = 'position:fixed;right:12px;bottom:12px;max-width:calc(100% - 24px);z-index:9999;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font:13px/1.45 system-ui;color:#f5efff';
    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.textContent = '游戏助手';
    launcher.setAttribute('aria-expanded', 'false');
    launcher.style.cssText = 'padding:8px 14px;border:1px solid #8271aa;border-radius:20px;background:#28213d;color:inherit;box-shadow:0 3px 12px #100a2840;cursor:pointer';
    const assistantPane = document.createElement('div');
    assistantPane.id = 'laplace-assistant-panel';
    assistantPane.hidden = true;
    assistantPane.style.cssText = 'box-sizing:border-box;width:min(300px,calc(100vw - 24px));max-width:100%;max-height:calc(100dvh - 68px);overflow:auto;padding:12px;border:1px solid #735bb7;border-radius:12px;background:#28213d;box-shadow:0 5px 18px #100a2855';
    launcher.setAttribute('aria-controls', assistantPane.id);
    const mainTools = document.createElement('div');
    mainTools.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px';
    assistantPane.append(mainTools);
    const shareStatus = document.createElement('div');
    shareStatus.id = 'laplace-share-progress';
    shareStatus.hidden = true;
    shareStatus.setAttribute('role', 'status');
    shareStatus.style.cssText = 'box-sizing:border-box;width:min(210px,100%);padding:8px 10px;border:1px solid #735bb7;border-radius:9px;background:#28213d;overflow-wrap:anywhere';
    const shareStatusLabel = document.createElement('strong');
    const shareStatusBar = document.createElement('progress');
    shareStatusBar.setAttribute('aria-label', '分享卡片进度');
    shareStatusBar.style.cssText = 'display:block;width:100%;height:8px;margin:6px 0;accent-color:#ab8cfd';
    const shareStatusTime = document.createElement('div');
    shareStatus.append(shareStatusLabel, shareStatusBar, shareStatusTime);
    panel.append(assistantPane, shareStatus, launcher);
    let activePane;

    function setAssistantOpen(open) {
      assistantPane.hidden = !open;
      launcher.setAttribute('aria-expanded', String(open));
      if (!open && activePane) {
        activePane.close();
        activePane = undefined;
        mainTools.style.display = 'grid';
      }
    }

    function showAssistantPane(dialog) {
      if (activePane && activePane !== dialog) activePane.close();
      activePane = dialog;
      mainTools.style.display = 'none';
      setAssistantOpen(true);
      if (!dialog.open) dialog.show();
    }

    function closeAssistantPane(collapse = false) {
      activePane?.close();
      activePane = undefined;
      mainTools.style.display = 'grid';
      if (collapse) setAssistantOpen(false);
    }

    launcher.addEventListener('click', () => {
      if (giftsMode) {
        cancelGifts = true;
        return;
      }
      setAssistantOpen(assistantPane.hidden);
    });
    panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !assistantPane.hidden) {
        event.preventDefault();
        setAssistantOpen(false);
        launcher.focus();
      }
    });

    const claimToggle = document.createElement('button');
    const openToggle = document.createElement('button');
    const savesButton = document.createElement('button');
    const speedButton = document.createElement('button');
    const openingPaceButton = document.createElement('button');
    const trophiesButton = document.createElement('button');
    savesButton.textContent = '存档';
    trophiesButton.textContent = '奖杯辅助';
    for (const button of [claimToggle, openToggle, savesButton, speedButton, openingPaceButton, trophiesButton]) {
      button.type = 'button';
      button.style.cssText += 'padding:7px 9px;border:1px solid #735bb7;border-radius:7px;background:#352b4c;color:#fff;font:inherit;cursor:pointer';
      mainTools.append(button);
    }
    document.body.append(panel);

    function showTrophyStatus(label, detail) {
      if (trophiesButton.textContent !== label) trophiesButton.textContent = label;
      const launcherLabel = label === '奖杯辅助' ? '游戏助手' : label;
      if (launcher.textContent !== launcherLabel) launcher.textContent = launcherLabel;
      if (detail) launcher.title = trophiesButton.title = detail;
    }

    const saveKey = 'laplace:100bv:v1';
    const previousSaveKey = 'laplace-100bv-before-import';
    const activeSaveKey = 'laplace-100bv-active-slot';
    const backupFormat = 'laplace-100bv-save';

    const speed = 300;
    const timedTrophySpeed = 60;
    const marketBatchTarget = 30;
    const marketBatchWait = 8000;
    const cooldown = 300_000;
    const clockMarker = 'laplace-100bv-clock-active';
    const streakResumeKey = 'laplace-100bv-streak-resume';
    const originalNow = Date.now;
    const realNow = () => originalNow.call(Date);
    let releaseClock;
    let originalDeadline;
    let stopRequestedAt = 0;
    let clockRequest = false;
    let nextRecoveryAt = 0;
    let streakMode = false;
    let timedPackMode;
    let giftsMode = false;
    let streakCheckAfter = 0;
    let disabledPackSince = 0;
    let recoveredAfterPack;
    let advanceVirtualDay;
    let advanceToMarketRefill;
    const streakTarget = 20;
    const timedPackTarget = 90;
    const packHours = {
      night: { label: '凌晨', start: 0, end: 5 },
      dawn: { label: '清晨', start: 5, end: 8 },
    };
    const packTaskActive = () => streakMode || Boolean(timedPackMode);
    const shouldClaim = () => autoClaim || packTaskActive();
    const shouldOpen = () => autoOpen || packTaskActive();

    function currentSave() {
      try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; }
    }

    function gameDay(time) {
      const date = new Date(time);
      return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
    }

    function timeInPackWindow(time, { start, end }) {
      const date = new Date(time);
      const hour = date.getHours();
      if (hour >= start && hour < end) return time;
      if (hour >= end) date.setDate(date.getDate() + 1);
      return date.setHours(start, 0, 0, 0);
    }

    function rebaseCooldown(state, simulatedNow, actualNow, previousDeadline) {
      const deadline = state?.market?.basicAt;
      if (!Number.isSafeInteger(deadline) || deadline === previousDeadline || deadline <= actualNow) return false;
      const remaining = Math.min(cooldown, Math.max(0, deadline - simulatedNow));
      const converted = actualNow + remaining;
      if (converted === deadline) return false;
      state.market.basicAt = converted;
      return true;
    }

    function settleClock(simulatedNow, actualNow, previousDeadline) {
      if (localStorage.getItem(clockMarker) === 'gifts') {
        localStorage.removeItem(clockMarker);
        return false;
      }
      const raw = localStorage.getItem(saveKey);
      const state = raw ? parseSave(raw) : null;
      const changed = rebaseCooldown(state, simulatedNow, actualNow, previousDeadline);
      if (changed) localStorage.setItem(saveKey, JSON.stringify(state));
      localStorage.removeItem(clockMarker);
      return changed;
    }

    async function requestClock(enable, mode = 'market', resumeAt = 0) {
      if (clockRequest || !navigator.locks) return;
      clockRequest = true;
      try {
        await navigator.locks.request(clockMarker, { ifAvailable: true }, async (lock) => {
          if (!lock) {
            if (enable) speedButton.title = '这个浏览器的另一个游戏标签正在变速';
            return;
          }
          if (localStorage.getItem(clockMarker)) {
            const now = realNow();
            if (settleClock(now, now)) {
              location.reload();
              return;
            }
          }
          if (!enable) return;
          const state = parseSave(localStorage.getItem(saveKey));
          const hours = packHours[mode];
          const byDay = mode === 'streak' || mode === 'gifts';
          if (mode === 'market' && !Number.isSafeInteger(state.market?.basicAt)) throw new Error('暂时无法读取市场存档');
          originalDeadline = state.market?.basicAt;
          let base = Math.max(realNow(), resumeAt);
          const previousDay = mode === 'gifts' ? state.giftDay : state.lastOpenDay;
          if ((byDay || hours) && previousDay > gameDay(base)) {
            const lastDay = new Date(previousDay * 864e5);
            base = new Date(lastDay.getUTCFullYear(), lastDay.getUTCMonth(), lastDay.getUTCDate()).getTime();
          }
          const startedAt = performance.now();
          localStorage.setItem(clockMarker, mode === 'market' ? '1' : mode);
          streakMode = mode === 'streak';
          timedPackMode = hours ? mode : undefined;
          giftsMode = mode === 'gifts';
          inventoryEmpty = false;
          disabledPackSince = 0;
          if (packTaskActive()) setOpeningMotion(openingPace === 'fast');
          let dayOffset = 0;
          const multiplier = byDay ? 1 : hours ? timedTrophySpeed : speed;
          Date.now = () => {
            const time = base + Math.floor((performance.now() - startedAt) * multiplier) + dayOffset;
            if (!hours) return time;
            const aligned = timeInPackWindow(time, hours);
            dayOffset += aligned - time;
            return aligned;
          };
          if (byDay) {
            advanceToMarketRefill = deadline => {
              const remaining = deadline - Date.now();
              if (remaining > 0) dayOffset += remaining;
            };
            advanceVirtualDay = () => {
              const now = Date.now();
              const next = new Date(now);
              next.setHours(24, 0, 1, 0);
              dayOffset += next.getTime() - now;
            };
          }
          await new Promise((resolve) => {
            releaseClock = resolve;
            showOptions();
          });
        });
      } catch (error) {
        speedButton.title = `变速未启动：${error.message}`;
      } finally {
        clockRequest = false;
      }
    }

    function recoverStreakView() {
      const state = currentSave();
      if (!state) return;
      if (recoveredAfterPack === state.packsOpened) {
        stopClock(false);
        trophiesButton.title = '卡包界面仍未恢复，奖杯开包已暂停';
        return;
      }
      sessionStorage.setItem(streakResumeKey, JSON.stringify({ time: Date.now(), opened: state.packsOpened, mode: timedPackMode ?? 'streak' }));
      stopClock(false);
      location.reload();
    }

    function stopClock(reload, reloadIfRebased = false) {
      let cooldownChanged;
      try {
        cooldownChanged = settleClock(Date.now(), realNow(), originalDeadline);
      } catch (error) {
        stopRequestedAt = 0;
        showOptions();
        speedButton.title = `未能结算冷却：${error.message}`;
        return;
      }
      Date.now = originalNow;
      const release = releaseClock;
      releaseClock = undefined;
      if (packTaskActive()) setOpeningMotion(autoOpen && openingPace === 'fast');
      streakMode = false;
      timedPackMode = undefined;
      giftsMode = false;
      advanceVirtualDay = undefined;
      advanceToMarketRefill = undefined;
      stopRequestedAt = 0;
      release();
      showOptions();
      if (reload || (reloadIfRebased && cooldownChanged)) location.reload();
    }

    function canStopClock() {
      if ([...document.querySelectorAll('dialog[open], [role="dialog"][data-state="open"]')].some(visible)) return false;
      const nav = document.querySelector('nav[aria-label="游戏导航"]');
      const home = byText(nav, 'button', /^主页$/);
      if (home?.getAttribute('aria-current') !== 'page') return true;
      const game = home.closest('main');
      if (!game || byText(game, 'button', /^(下一张|收好卡片)$/)) return false;
      const stage = game.querySelector('[class~="group/pack-stage"]');
      const pack = stage?.querySelector('button[aria-label^="打开"]');
      if (pack) return ready(pack);
      return realNow() - stopRequestedAt > 3000 && !game.querySelector('[class~="group/pack-slot"]');
    }

    speedButton.addEventListener('click', () => {
      if (giftsMode) {
        cancelGifts = true;
        return;
      }
      if (!releaseClock) {
        void requestClock(true);
      } else if (!stopRequestedAt) {
        stopRequestedAt = realNow();
        showOptions();
        check();
      }
    });
    window.addEventListener('pagehide', () => { if (releaseClock) stopClock(false); });

    function parseSave(json) {
      const data = JSON.parse(json);
      if (data?.format === backupFormat && data.version !== 1) throw new Error('暂不支持此备份版本。');
      const state = data?.format === backupFormat ? data.state : data;
      const nonnegative = (value) => Number.isSafeInteger(value) && value >= 0;
      if (state?.v !== 1 || !nonnegative(state.level) || !nonnegative(state.cells)
        || !nonnegative(state.chests) || !nonnegative(state.packsOpened) || !Array.isArray(state.collection)) {
        throw new Error('文件不是有效的 100B VTubers 存档。');
      }
      return state;
    }

    function saveSummary(state) {
      return `等级 ${state.level}，已拆 ${state.packsOpened} 包，图鉴 ${state.collection.length} 条`;
    }

    const favoriteLimit = 120;
    const rarityOrder = ['SEC', 'SSP', 'SP', 'UR', 'SSR', 'SR', 'R', 'UC', 'N'];
    let favoriting = false;
    let stopFavorites = false;

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    async function waitForUi(probe, message, timeout = 5000, interval = 35) {
      const deadline = realNow() + timeout;
      while (realNow() < deadline) {
        const found = probe();
        if (found) return found;
        await wait(interval);
      }
      throw new Error(message);
    }

    function favoriteCount() {
      const summary = byText(document, 'main p', /最爱\s*[\d,]+\s*张/);
      const count = text(summary).match(/最爱\s*([\d,]+)\s*张/)?.[1];
      return count === undefined ? undefined : Number(count.replaceAll(',', ''));
    }

    const shareLabel = /^(分享|分享这张卡|分享卡片图片|Share(?: this card)?)$/i;

    function cardPreview() {
      return [...document.querySelectorAll('[role="dialog"][data-state="open"]')]
        .find((dialog) => byText(dialog, 'button', shareLabel) && byText(dialog, 'button', /^最爱$/));
    }

    function realCardId(card) {
      return text(card).match(/^100B VTubers\s*(B\d+)/)?.[1];
    }

    async function favoriteCard(card, id) {
      card.click();
      const dialog = await waitForUi(cardPreview, '未找到卡片详情。');
      try {
        const favorite = byText(dialog, 'button', /^最爱$/);
        const previewId = text(dialog).match(/100B VTubers\s*([B#]\d+)/)?.[1];
        const before = favoriteCount();
        if (previewId === id && !stopFavorites && Number.isInteger(before)
          && before < favoriteLimit && favorite.getAttribute('aria-pressed') !== 'true') {
          favorite.click();
          await waitForUi(() => favorite.getAttribute('aria-pressed') === 'true' && favoriteCount() > before, '游戏未确认收藏。');
        }
      } finally {
        const close = byText(dialog, 'button', /^(Close|关闭)$/);
        if (close) close.click();
      }
      await waitForUi(() => !cardPreview(), '未能关闭卡片详情。');
    }

    async function favoriteRarity(radio, seen) {
      radio.click();
      await waitForUi(() => radio.getAttribute('aria-checked') === 'true', '稀有度筛选未生效。');
      const scroller = document.scrollingElement;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const countLabel = text(radio).match(/[\d,]+$/)?.[0];
      const displayedCount = countLabel ? Number(countLabel.replaceAll(',', '')) : Infinity;
      let visited = 0;
      let scanTop = 0;
      let endChecks = 0;
      while (!stopFavorites && favoriteCount() < favoriteLimit && visited < displayedCount && endChecks < 3) {
        await wait(45);
        const candidates = [...document.querySelectorAll('main button[class~="text-start"]')];
        const card = candidates.find((button) => {
          const id = realCardId(button);
          return id && !seen.has(id) && ready(button);
        });
        if (card) {
          const id = realCardId(card);
          const top = scroller.scrollTop;
          await favoriteCard(card, id);
          seen.add(id);
          visited += 1;
          if (Math.abs(scroller.scrollTop - top) > 1) window.scrollTo({ top, behavior: 'instant' });
          showTrophyStatus(`收藏 ${favoriteCount()}/${favoriteLimit}`);
          endChecks = 0;
          continue;
        }
        const next = Math.min(scroller.scrollHeight - scroller.clientHeight, scanTop + scroller.clientHeight * 0.45);
        if (next - scanTop <= 1) {
          endChecks += 1;
          await wait(90);
          continue;
        }
        endChecks = 0;
        scanTop = next;
        window.scrollTo({ top: next, behavior: 'instant' });
      }
    }

    async function favoriteInOrder() {
      if (favoriting) {
        stopFavorites = true;
        return;
      }
      if (localStorage.getItem(clockMarker) || !canStopClock()) {
        window.alert('请先关闭变速或当前弹窗，并收好正在打开的卡包。');
        return;
      }
      favoriting = true;
      stopFavorites = false;
      showTrophyStatus('收藏中');
      let hideFictional;
      let tiers;
      try {
        const nav = document.querySelector('nav[aria-label="游戏导航"]');
        const gallery = byText(nav, 'button', /^图鉴$/);
        if (!ready(gallery)) throw new Error('未找到图鉴入口。');
        if (gallery.getAttribute('aria-current') === 'page') {
          byText(nav, 'button', /^奖杯$/)?.click();
          await waitForUi(() => gallery.getAttribute('aria-current') !== 'page', '未能切换图鉴。');
        }
        gallery.click();
        tiers = await waitForUi(() => document.querySelector('main [role="radiogroup"][aria-label="稀有度"]'), '图鉴未加载。');
        await waitForUi(() => Number.isInteger(favoriteCount()), '未能读取最爱数量。');
        const hide = byText(document, 'main button', /^(隐藏|显示)虚构主播$/);
        if (hide?.getAttribute('aria-pressed') === 'false') {
          hide.click();
          hideFictional = hide;
          await waitForUi(() => hide.getAttribute('aria-pressed') === 'true', '未能开启隐藏虚构主播。');
        }
        const seen = new Set();
        for (const tier of rarityOrder) {
          if (stopFavorites || favoriteCount() >= favoriteLimit) break;
          const radio = byText(tiers, '[role="radio"]', new RegExp(`^${tier}\\s*[\\d,]+$`));
          if (ready(radio)) await favoriteRarity(radio, seen);
        }
        const progress = favoriteCount() ?? 0;
        const result = stopFavorites ? '已暂停' : progress >= favoriteLimit ? '已达目标' : '已扫完真实主播卡';
        showTrophyStatus('奖杯辅助', `${result}。最爱 ${progress}/${favoriteLimit} 张。`);
      } catch (error) {
        window.alert(error.message || '收藏暂停。');
      } finally {
        byText(tiers, '[role="radio"]', /^全部$/)?.click();
        if (hideFictional?.getAttribute('aria-pressed') === 'true') hideFictional.click();
        favoriting = false;
        showTrophyStatus('奖杯辅助');
      }
    }

    const trophyDialog = document.createElement('dialog');
    trophyDialog.setAttribute('aria-label', '奖杯辅助');
    trophyDialog.style.cssText = 'position:static;width:100%;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit';
    const trophyList = document.createElement('div');
    trophyList.style.cssText = 'display:grid;gap:6px;margin:10px 0';
    const trophyClose = document.createElement('button');
    trophyClose.textContent = '返回';
    trophyClose.addEventListener('click', () => closeAssistantPane());
    trophyDialog.append('奖杯辅助', trophyList, trophyClose);
    assistantPane.append(trophyDialog);
    let guidingTrophy = false;
    const giftRarityOrder = [...rarityOrder].reverse();

    function mergeGiftLibrary(entries) {
      const byCode = new Map();
      for (const gift of entries) {
        if (!gift || !/^\d+$/.test(String(gift.id)) || !giftCodePattern.test(gift.code)
          || !giftRarityOrder.includes(gift.tier)
          || (gift.month != null && !/^\d+$/.test(String(gift.month)))) continue;
        byCode.set(gift.code, gift);
      }
      return [...byCode.values()];
    }

    function missingGiftCodes(collection, library, limit) {
      const identities = new Set();
      const ids = new Set();
      for (const card of collection) {
        if (card.kind !== 'fake') continue;
        ids.add(String(card.id));
        identities.add(`${card.id}:${card.month}`);
      }
      return library.filter(gift => gift.month == null ? !ids.has(String(gift.id)) : !identities.has(`${gift.id}:${gift.month}`))
        .sort((a, b) => giftRarityOrder.indexOf(a.tier) - giftRarityOrder.indexOf(b.tier))
        .slice(0, limit)
        .map(gift => gift.code);
    }

    async function goToGameTab(label) {
      const nav = document.querySelector('nav[aria-label="游戏导航"]');
      const tab = byText(nav, 'button', label === '市场' ? /^市场\s*\d*$/ : new RegExp(`^${label}$`));
      if (!ready(tab)) throw new Error(`未找到「${label}」。`);
      if (tab.getAttribute('aria-current') !== 'page') tab.click();
      await waitForUi(() => tab.getAttribute('aria-current') === 'page', `未能打开「${label}」。`);
    }

    function startPackTrophy(mode) {
      recoveredAfterPack = undefined;
      streakCheckAfter = 0;
      void requestClock(true, mode);
    }

    function openGameDialogs() {
      return [...document.querySelectorAll('dialog[open], [role="dialog"]:not([data-state="closed"])')]
        .filter(dialog => !panel.contains(dialog) && visible(dialog) && dialog.getAttribute('aria-hidden') !== 'true');
    }

    function nativeShareButton(within) {
      for (const dialog of openGameDialogs()) {
        if (within && dialog !== within) continue;
        const button = [...dialog.querySelectorAll('button')].find(item => ready(item)
          && [text(item), item.getAttribute('aria-label'), item.title].some(value => shareLabel.test(value ?? '')));
        if (button) return button;
      }
      return null;
    }

    async function openShareDetails() {
      await goToGameTab('图鉴');
      await waitForUi(() => byText(document, 'main h2', /^图鉴$/), '图鉴没有载入。');
      const cards = await waitForUi(() => {
        const visibleCards = [...document.querySelectorAll('main button[class~="text-start"]')]
          .filter(button => ready(button) && /^100B VTubers\s*(B|#)\d+/.test(text(button)));
        return visibleCards.length && visibleCards;
      }, '图鉴里没有可分享的卡片，请检查筛选条件。');
      const ordered = [...cards.filter(realCardId), ...cards.filter(card => !realCardId(card))];
      for (const card of ordered.slice(0, 3)) {
        if (!card.isConnected || !ready(card)) continue;
        card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        await wait(100);
        if (!card.isConnected || !ready(card)) continue;
        card.click();
        const button = await waitForUi(nativeShareButton, '分享按钮还没有出现。', 1800).catch(() => null);
        if (button) return button;
        if (openGameDialogs().length) {
          return waitForUi(nativeShareButton, '卡片已打开，但游戏没有显示分享按钮。');
        }
      }
      throw new Error('图鉴已打开，但卡片详情没有响应。请点开一张卡，再使用游戏原生的分享按钮。');
    }

    const shareResumeKey = 'laplace-100bv-share-resume';
    const shareTarget = 60;
    let hideShareStatus;

    function formatShareTime(seconds) {
      const minutes = Math.floor(seconds / 60);
      return minutes ? `${minutes} 分 ${seconds % 60} 秒` : `${seconds} 秒`;
    }

    function showShareProgress(job, progress, failure) {
      clearTimeout(hideShareStatus);
      const current = Math.min(progress, shareTarget);
      const percent = Math.floor(100 * current / shareTarget);
      const elapsed = Math.max(0, (realNow() - job.startedAt) / 1000);
      const completed = current - job.initial;
      shareStatus.hidden = false;
      shareStatus.dataset.failed = String(Boolean(failure));
      shareStatusLabel.textContent = `分享卡片 ${current}/${shareTarget} · ${percent}%`;
      shareStatusBar.max = shareTarget;
      shareStatusBar.value = current;
      if (failure) shareStatusTime.textContent = failure;
      else if (current === shareTarget) {
        shareStatusTime.textContent = `已完成，用时 ${formatShareTime(Math.ceil(elapsed))}`;
        hideShareStatus = setTimeout(() => { shareStatus.hidden = true; }, 12000);
      } else {
        const remaining = completed >= 2 ? Math.max(5, Math.ceil(elapsed * (shareTarget - current) / completed / 5) * 5) : 0;
        shareStatusTime.textContent = remaining ? `约剩 ${formatShareTime(remaining)}` : '正在估算剩余时间…';
      }
    }

    async function openShareCard() {
      const initial = currentSave()?.metrics?.shares ?? 0;
      if (initial < shareTarget) await runShareBatch({ initial, startedAt: realNow() });
    }

    async function runShareBatch(job, resuming = false) {
      showShareProgress(job, currentSave()?.metrics?.shares ?? job.initial);
      try {
        if (resuming) await waitForShareGallery();
        await exportShareBatch(job);
      } catch (error) {
        showShareProgress(job, currentSave()?.metrics?.shares ?? job.initial, error.message || '分享已暂停。');
      }
    }

    async function exportShareBatch(job) {
      await waitForUi(() => byText(document.querySelector('nav[aria-label="游戏导航"]'), 'button', /^图鉴$/), '图鉴未载入，已暂停分享。', 12000);
      const before = currentSave()?.metrics?.shares ?? 0;
      const batchEnd = Math.min(before + 12, shareTarget);
      if (before >= batchEnd) return;
      const share = await openShareDetails();
      const dialog = share.closest('dialog[open], [role="dialog"]');
      const ownCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare');
      const canShare = navigator.canShare;
      const createObjectURL = URL.createObjectURL;
      const clickLink = HTMLAnchorElement.prototype.click;
      const ownLinkClick = Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype, 'click');
      const generatedPngs = new Set();
      let generatingShare = false;
      let discardedImages = 0;
      try {
        if (typeof canShare === 'function') {
          // Use the game's local PNG fallback for this batch.
          Object.defineProperty(navigator, 'canShare', {
            configurable: true,
            value: data => data?.files?.length ? false : canShare.call(navigator, data),
          });
        }
        URL.createObjectURL = function createShareImageUrl(blob) {
          const url = createObjectURL.call(this, blob);
          if (generatingShare && blob?.type === 'image/png' && blob.size > 0) generatedPngs.add(url);
          return url;
        };
        Object.defineProperty(HTMLAnchorElement.prototype, 'click', {
          configurable: true,
          writable: true,
          value: function clickShareImageLink() {
            if (generatingShare && this.hasAttribute('download') && generatedPngs.delete(this.href)) {
              discardedImages++;
              return;
            }
            return clickLink.call(this);
          },
        });
        for (let progress = before; progress < batchEnd; progress++) {
          const button = await waitForUi(() => nativeShareButton(dialog), '卡片详情已关闭或分享按钮仍在忙，已暂停分享。', 12000);
          const previouslyDiscarded = discardedImages;
          generatedPngs.clear();
          generatingShare = true;
          button.click();
          await waitForUi(() => discardedImages > previouslyDiscarded && (currentSave()?.metrics?.shares ?? 0) > progress, '未确认分享计数或无文件保存，已暂停分享。', 12000, 125);
          generatingShare = false;
          showShareProgress(job, progress + 1);
        }
      } finally {
        URL.createObjectURL = createObjectURL;
        if (ownLinkClick) Object.defineProperty(HTMLAnchorElement.prototype, 'click', ownLinkClick);
        else delete HTMLAnchorElement.prototype.click;
        if (typeof canShare === 'function') {
          if (ownCanShare) Object.defineProperty(navigator, 'canShare', ownCanShare);
          else delete navigator.canShare;
        }
      }
      if (batchEnd < shareTarget) {
        await waitForUi(() => nativeShareButton(dialog), '上一次导出仍在忙，已暂停分享。', 12000);
        sessionStorage.setItem(shareResumeKey, JSON.stringify({ ...job, progress: batchEnd, at: realNow() }));
        location.reload();
      }
    }

    async function waitForShareGallery() {
      let nextClickAt = 0;
      await waitForUi(() => {
        const nav = document.querySelector('nav[aria-label="游戏导航"]');
        const gallery = byText(nav, 'button', /^图鉴$/);
        if (gallery?.getAttribute('aria-current') === 'page') return true;
        if (realNow() >= nextClickAt) {
          const dialog = openGameDialogs().at(-1);
          const button = dialog ? byText(dialog, 'button', /^继续游戏$/) : gallery;
          if (ready(button)) {
            button.click();
            nextClickAt = realNow() + 450;
          }
        }
        return false;
      }, '重新载入后未能打开图鉴，已暂停分享。', 18000, 200);
    }

    async function openGiftDialog() {
      await goToGameTab('主页');
      const input = await waitForUi(() => {
        const dialog = document.querySelector('[role="dialog"][data-state="open"]');
        const next = byText(dialog, 'button', /^继续游戏$/);
        if (ready(next)) {
          next.click();
          return null;
        }
        return byText(document, 'main button', /^兑换礼物码$/);
      }, '这份存档暂时没有显示「兑换礼物码」入口。');
      input.click();
      return waitForUi(() => [...document.querySelectorAll('[role="dialog"][data-state="open"]')]
        .find(dialog => dialog.querySelector('input') && byText(dialog, 'button', /^兑换$/)), '未能打开游戏兑换面板。');
    }

    const giftTarget = 24;
    let cancelGifts = false;

    async function redeemBundledGifts() {
      const state = currentSave();
      if (!Array.isArray(state?.collection)) throw new Error('图鉴还没有载入。');
      const library = mergeGiftLibrary(bundledGifts);
      const codes = missingGiftCodes(state.collection, library, library.length);
      if (!codes.length) throw new Error('内置礼物库里没有这份存档缺少的卡片。');
      await redeemGiftQueue(codes);
    }

    async function redeemGiftQueue(codes) {
      void requestClock(true, 'gifts');
      await waitForUi(() => giftsMode && releaseClock, '无法启动兑换所需的虚拟时钟。');
      cancelGifts = false;
      let accepted = 0;
      let skipped = 0;
      try {
        for (const code of codes) {
          const state = currentSave();
          const before = state?.metrics?.gifts ?? 0;
          if (cancelGifts || before >= giftTarget) break;
          showTrophyStatus(`兑换 ${before}/${giftTarget}`);
          if (state?.giftDay === gameDay(Date.now()) && state.giftCount >= 3) advanceVirtualDay();
          const dialog = await openGiftDialog();
          const field = dialog.querySelector('input');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, code);
          field.dispatchEvent(new Event('input', { bubbles: true }));
          const submit = await waitForUi(() => {
            const button = byText(dialog, 'button', /^兑换$/);
            return ready(button) && button;
          }, '游戏没有接受礼物码输入。');
          submit.click();
          await wait(100);
          await waitForUi(() => (currentSave()?.metrics?.gifts ?? 0) > before
            || text(dialog.querySelector('[role="status"]')), '游戏没有返回兑换结果。');
          if ((currentSave()?.metrics?.gifts ?? 0) > before) accepted += 1;
          else {
            const status = text(dialog.querySelector('[role="status"]'));
            if (/暂不可用|稍后再试|unavailable/i.test(status)) throw new Error('游戏暂时无法兑换。稍后可以再次点击，已获得的卡会自动跳过。');
            skipped += 1;
          }
          await waitForUi(() => {
            const remaining = [...document.querySelectorAll('[role="dialog"][data-state="open"]')].find(visible);
            if (!remaining) return true;
            const close = byText(remaining, 'button', /^(Close|关闭|继续游戏)$/);
            if (ready(close)) close.click();
            return false;
          }, '请先关闭游戏弹窗。');
        }
      } finally {
        if (giftsMode) stopClock(false);
        const total = currentSave()?.metrics?.gifts ?? 0;
        showTrophyStatus('奖杯辅助', `兑换 ${total}/${giftTarget}，本次成功 ${accepted}，跳过 ${skipped}`);
      }
    }

    async function runTrophyAction(action) {
      if (guidingTrophy) return;
      closeAssistantPane(true);
      if (byText(document, 'main button', /^(下一张|收好卡片)$/) || localStorage.getItem(clockMarker)) {
        window.alert('请先收好当前卡包，并停止正在运行的变速。');
        return;
      }
      guidingTrophy = true;
      try { await action(); }
      catch (error) { window.alert(error.message || '未能打开奖杯操作。'); }
      finally { guidingTrophy = false; }
    }

    function trophyProgress() {
      const state = currentSave();
      const metrics = state?.metrics ?? {};
      return [
        ['streak', '连续开包天数', streakTarget, metrics.streak, () => startPackTrophy('streak'), '每天开一包，卡包用完后自动补充'],
        ['shares', '分享卡片', shareTarget, metrics.shares, openShareCard, '一键补到满进度，图片不会保存到本机'],
        ['gifts', '兑换礼物', giftTarget, metrics.gifts, redeemBundledGifts, '直接从内置低稀有度礼物库兑换缺少的卡'],
        ['fav', '最爱卡片', favoriteLimit, state?.favorites?.length, favoriteInOrder, '只收藏真实主播，按稀有度排序'],
        ['night', '凌晨开包', timedPackTarget, metrics.night, () => startPackTrophy('night'), '自动领包并在游戏时间 00:00 至 05:00 开包'],
        ['dawn', '清晨开包', timedPackTarget, metrics.dawn, () => startPackTrophy('dawn'), '自动领包并在游戏时间 05:00 至 08:00 开包'],
      ].filter(([key, , target, value]) => (value ?? 0) < target
        && (state?.earned?.[key] ?? 0) < (['night', 'dawn', 'gifts'].includes(key) ? 4 : 5));
    }

    trophiesButton.addEventListener('click', () => {
      if (giftsMode) {
        cancelGifts = true;
        return;
      }
      if (favoriting) {
        stopFavorites = true;
        return;
      }
      if (packTaskActive()) {
        if (!stopRequestedAt) {
          stopRequestedAt = realNow();
          showOptions();
          check();
        }
        return;
      }
      trophyList.replaceChildren();
      for (const [, label, target, progress, action, description] of trophyProgress()) {
        const button = document.createElement('button');
        button.textContent = `${label} ${progress ?? 0}/${target}`;
        button.style.cssText = 'padding:5px 8px;text-align:left;border:1px solid #735bb7;border-radius:6px;cursor:pointer';
        button.title = description;
        button.addEventListener('click', () => void runTrophyAction(action));
        trophyList.append(button);
      }
      if (!trophyList.childElementCount) trophyList.textContent = '需要额外操作的奖杯已完成。';
      showAssistantPane(trophyDialog);
    });

    function exportSave(raw, prefix = '100bv-save') {
      if (!raw) throw new Error('这里还没有可导出的存档。');
      const state = parseSave(raw);
      if (releaseClock && prefix === '100bv-save') rebaseCooldown(state, Date.now(), realNow(), originalDeadline);
      const exportedAt = new Date(realNow()).toISOString();
      const json = JSON.stringify({ format: backupFormat, version: 1, exportedAt, state });
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${prefix}-Lv${state.level}-${exportedAt.slice(0, 19).replaceAll(':', '-')}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return saveSummary(state);
    }

    let slotDatabase;

    function accessSaveSlots(mode, operation) {
      slotDatabase ??= new Promise((resolve, reject) => {
        const request = indexedDB.open('laplace-100bv-save-slots', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('slots', { keyPath: 'id' });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
          slotDatabase = undefined;
          reject(request.error);
        };
      });
      return slotDatabase.then(database => new Promise((resolve, reject) => {
        const transaction = database.transaction('slots', mode);
        transaction.onabort = () => reject(transaction.error ?? new Error('存档操作已中止。'));
        const request = operation(transaction.objectStore('slots'));
        transaction.oncomplete = () => resolve(request.result);
      }));
    }

    function selectedSaveSlot() {
      try {
        const saved = JSON.parse(localStorage.getItem(activeSaveKey));
        if (typeof saved?.id === 'string' && typeof saved.name === 'string' && typeof saved.revision === 'string') return saved;
      } catch { /* The game itself can still use its primary save. */ }
      return { id: 'main', name: '主存档', revision: 'initial' };
    }

    function makeSaveSlot(id, name, raw) {
      if (!raw) throw new Error('当前存档还未载入，请稍后再试。');
      return { id, name, raw, summary: saveSummary(parseSave(raw)) };
    }

    const currentRevision = selectedSaveSlot().revision;
    function reloadChangedSaveSlot() {
      if (selectedSaveSlot().revision !== currentRevision) location.reload();
    }
    window.addEventListener('storage', (event) => {
      if (event.key === activeSaveKey) reloadChangedSaveSlot();
    });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) reloadChangedSaveSlot();
    });

    function ensureSaveIdle() {
      if (localStorage.getItem(clockMarker) || guidingTrophy || favoriting || giftsMode || sessionStorage.getItem(shareResumeKey)) {
        throw new Error('请先结束变速或奖杯任务，再切换存档。');
      }
      if (selectedSaveSlot().revision !== currentRevision) throw new Error('另一个标签页已切换存档，请刷新后再试。');
    }

    async function activateSaveSlot(slot) {
      ensureSaveIdle();
      const active = selectedSaveSlot();
      const oldRaw = localStorage.getItem(saveKey);
      if (!oldRaw) throw new Error('当前存档还未载入，请稍后再试。');
      if (slot.raw !== null) parseSave(slot.raw);
      await accessSaveSlots('readwrite', store => store.put(makeSaveSlot(active.id, active.name, oldRaw)));
      ensureSaveIdle();
      if (localStorage.getItem(saveKey) !== oldRaw) throw new Error('游戏刚保存了新进度，请再点一次切换。');

      const next = JSON.stringify({ id: slot.id, name: slot.name, revision: crypto.randomUUID() });
      if (slot.raw === null) localStorage.removeItem(saveKey);
      else localStorage.setItem(saveKey, slot.raw);
      try {
        // Other tabs reload after this notification, when the incoming save is already available.
        localStorage.setItem(activeSaveKey, next);
      } catch (error) {
        localStorage.setItem(saveKey, oldRaw);
        throw error;
      }
      location.reload();
    }

    const saveDialog = document.createElement('dialog');
    saveDialog.setAttribute('aria-label', '100B VTubers 存档');
    saveDialog.style.cssText = 'position:static;inset:auto;box-sizing:border-box;width:100%;max-width:none;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit';
    saveDialog.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong>存档管理</strong><button type="button" data-close>返回</button></div>'
      + '<div data-slots style="display:grid;gap:6px;margin:9px 0"></div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
      + '<button type="button" data-new>新建空档</button><button type="button" data-copy>复制当前</button>'
      + '<button type="button" data-import>导入 JSON</button></div>'
      + '<p data-status role="status" style="margin:7px 0 0;overflow-wrap:anywhere"></p>'
      + '<input type="file" accept=".json,application/json" hidden>';
    assistantPane.append(saveDialog);

    const saveStatus = saveDialog.querySelector('[data-status]');
    const fileInput = saveDialog.querySelector('input');
    const savedSlotList = saveDialog.querySelector('[data-slots]');
    const saveButtonStyle = 'padding:4px 8px;border:1px solid #735bb7;border-radius:6px;background:#352b4c;color:#fff;font:inherit;cursor:pointer';
    for (const button of saveDialog.querySelectorAll('button')) button.style.cssText = saveButtonStyle;
    const reportSaveError = (error) => { saveStatus.textContent = error.message || '存档操作失败。'; };
    let managingSaves = false;

    async function manageSaves(action) {
      if (managingSaves) return;
      managingSaves = true;
      try {
        if (navigator.locks) await navigator.locks.request(activeSaveKey, action);
        else await action();
      }
      catch (error) { reportSaveError(error); }
      finally { managingSaves = false; }
    }

    async function renderSaveSlots() {
      const active = selectedSaveSlot();
      const raw = localStorage.getItem(saveKey);
      const state = raw ? parseSave(raw) : null;
      const slots = await accessSaveSlots('readonly', store => store.getAll());
      const activeRow = { ...active, summary: state ? saveSummary(state) : '等待游戏初始化' };
      savedSlotList.replaceChildren(...[activeRow, ...slots.filter(slot => slot.id !== active.id)].map(slot => {
        const current = slot.id === active.id;
        const row = document.createElement('div');
        row.dataset.slot = slot.id;
        row.dataset.current = String(current);
        row.style.cssText = 'min-width:0;padding:7px;border:1px solid #6f5b96;border-radius:7px;overflow-wrap:anywhere';
        const name = document.createElement('strong');
        name.textContent = current ? `${slot.name} · 当前` : slot.name;
        const summary = document.createElement('div');
        summary.textContent = slot.summary;
        summary.style.cssText = 'margin:2px 0 5px;color:#d7cdec';
        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap';
        function add(label, handler) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.style.cssText = saveButtonStyle;
          button.addEventListener('click', () => void manageSaves(handler));
          actions.append(button);
        }
        if (!current) add('切换', async () => {
          const next = await accessSaveSlots('readonly', store => store.get(slot.id));
          if (!next) throw new Error('这个存档已被移除。');
          await activateSaveSlot(next);
        });
        add('重命名', async () => {
          const nextName = window.prompt('存档名称', slot.name)?.trim().slice(0, 40);
          if (!nextName || nextName === slot.name) return;
          if (current) {
            const latest = selectedSaveSlot();
            if (latest.id !== slot.id || latest.revision !== currentRevision) throw new Error('当前存档已切换。');
            localStorage.setItem(activeSaveKey, JSON.stringify({ ...latest, name: nextName }));
          } else {
            const latest = await accessSaveSlots('readonly', store => store.get(slot.id));
            if (!latest) throw new Error('这个存档已被移除。');
            await accessSaveSlots('readwrite', store => store.put({ ...latest, name: nextName }));
          }
          await renderSaveSlots();
        });
        add('导出', async () => {
          const source = current ? localStorage.getItem(saveKey) : (await accessSaveSlots('readonly', store => store.get(slot.id)))?.raw;
          saveStatus.textContent = `已发起下载。${exportSave(source, current ? '100bv-save' : '100bv-slot')}。`;
        });
        if (!current) add('删除', async () => {
          if (slot.id === selectedSaveSlot().id || !window.confirm(`删除本机存档「${slot.name}」？此操作无法撤销。`)) return;
          await accessSaveSlots('readwrite', store => store.delete(slot.id));
          saveStatus.textContent = '已删除存档。';
          await renderSaveSlots();
        });
        row.append(name, summary, actions);
        return row;
      }));
    }

    savesButton.addEventListener('click', () => {
      saveStatus.textContent = '正在读取存档…';
      showAssistantPane(saveDialog);
      void manageSaves(async () => {
        const previous = sessionStorage.getItem(previousSaveKey);
        if (previous) {
          await accessSaveSlots('readwrite', store => store.put(makeSaveSlot(crypto.randomUUID(), '上次导入前', previous)));
          sessionStorage.removeItem(previousSaveKey);
        }
        await renderSaveSlots();
        saveStatus.textContent = '';
      });
    });
    saveDialog.querySelector('[data-close]').addEventListener('click', () => closeAssistantPane());
    saveDialog.querySelector('[data-new]').addEventListener('click', () => void manageSaves(async () => {
      const name = window.prompt('新建空档会保存当前进度，然后进入新游戏。请输入存档名称。', '新存档')?.trim().slice(0, 40);
      if (name) await activateSaveSlot({ id: crypto.randomUUID(), name, raw: null });
    }));
    saveDialog.querySelector('[data-copy]').addEventListener('click', () => void manageSaves(async () => {
      if (localStorage.getItem(clockMarker)) throw new Error('请停止变速后再复制存档。');
      const active = selectedSaveSlot();
      const raw = localStorage.getItem(saveKey);
      if (!raw) throw new Error('当前存档还未载入，请稍后再试。');
      await accessSaveSlots('readwrite', store => store.put(makeSaveSlot(crypto.randomUUID(), `${active.name.slice(0, 36)} 副本`, raw)));
      await renderSaveSlots();
      saveStatus.textContent = '已复制当前存档。';
    }));
    saveDialog.querySelector('[data-import]').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      fileInput.value = '';
      if (!file) return;
      void manageSaves(async () => {
        if (file.size > 12 * 1024 * 1024) throw new Error('文件过大，无法导入。');
        const state = parseSave(await file.text());
        const name = file.name.replace(/\.json$/i, '').trim().slice(0, 40) || '导入存档';
        await accessSaveSlots('readwrite', store => store.put(makeSaveSlot(crypto.randomUUID(), name, JSON.stringify(state))));
        await renderSaveSlots();
        saveStatus.textContent = '已导入为独立存档。点「切换」进入。';
      });
    });

    function showOptions() {
      claimToggle.textContent = `自动领包：${shouldClaim() ? '开' : '关'}`;
      openToggle.textContent = `自动开包：${shouldOpen() ? '开' : '关'}`;
      claimToggle.setAttribute('aria-pressed', String(shouldClaim()));
      openToggle.setAttribute('aria-pressed', String(shouldOpen()));
      claimToggle.disabled = openToggle.disabled = packTaskActive();
      openToggle.title = '逐张翻卡并收好，库存开完后集中领取升级宝箱';
      openingPaceButton.textContent = `开包速度：${openingPace === 'fast' ? '快速' : '慢速'}`;
      openingPaceButton.title = openingPace === 'fast' ? '切换到慢速，观看开包动画和每张卡片' : '切换到快速，缩短自动翻卡等待';
      speedButton.textContent = stopRequestedAt ? '变速：停止中' : (streakMode || giftsMode) ? '时钟：逐日' : releaseClock ? `变速：${timedPackMode ? timedTrophySpeed : speed}×` : '变速：关';
      speedButton.setAttribute('aria-pressed', String(Boolean(releaseClock)));
      speedButton.title = stopRequestedAt ? '当前卡包收好后停止' : packTaskActive() ? '点击停止奖杯开包' : releaseClock ? '停止变速并换算剩余冷却' : `开启 ${speed} 倍变速`;
      if (!favoriting) showTrophyStatus(streakMode ? '连续开包中' : timedPackMode ? `${packHours[timedPackMode].label}开包中` : giftsMode ? '兑换中' : '奖杯辅助');
    }

    function saveOptions() {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ autoClaim, autoOpen, openingPace })); } catch { /* Keep in-memory options. */ }
      showOptions();
      check();
    }

    claimToggle.addEventListener('click', () => {
      autoClaim = !autoClaim;
      enterMarket = autoClaim;
      saveOptions();
    });
    openToggle.addEventListener('click', () => {
      autoOpen = !autoOpen;
      if (!autoOpen) collectingChests = false;
      setOpeningMotion(shouldOpen() && openingPace === 'fast');
      inventoryEmpty = false;
      saveOptions();
    });
    openingPaceButton.addEventListener('click', () => {
      openingPace = openingPace === 'fast' ? 'slow' : 'fast';
      observedReveal = undefined;
      setOpeningMotion(shouldOpen() && openingPace === 'fast');
      saveOptions();
    });
    showOptions();

    function press(button, key, settleMs = 300) {
      if (!ready(button)) return false;
      const now = realNow();
      if (now < actionAfter || (lastAction?.button === button && lastAction.key === key && now - lastAction.at < 2800)) return false;
      lastAction = { button, key, at: now };
      actionAfter = now + settleMs;
      button.click();
      if (settleMs === flipPace || settleMs === marketPace) {
        clearTimeout(rapidWake);
        rapidWake = setTimeout(check, settleMs + 5);
      }
      return true;
    }

    function advanceOpening(cardStep, key) {
      if (openingPace === 'fast') {
        press(cardStep, key, flipPace);
        return;
      }
      if (!ready(cardStep)) return;
      const finish = text(cardStep) === '收好卡片';
      const now = realNow();
      if (observedReveal?.key !== key) observedReveal = { key, at: now };
      if (now - observedReveal.at >= (finish ? 1400 : 900)) press(cardStep, key, finish ? 800 : 120);
    }

    function clearMarketBatch() {
      if (!marketBatch) return;
      marketBatch = undefined;
      if (launcher.textContent.startsWith('攒包 ')) {
        launcher.textContent = '游戏助手';
        launcher.title = '';
      }
    }

    function checkMarket(homeNav) {
      const heading = byText(document, 'section > header > h2', /^市场$/);
      const market = heading?.closest('section');
      if (!market) return;
      enterMarket = false;
      const prioritizeOpening = autoOpen && !packTaskActive();
      const buildBatch = prioritizeOpening && autoClaim && Boolean(releaseClock);
      if (!buildBatch) clearMarketBatch();
      let marketProgress;
      if (pendingMarketClaim) {
        marketProgress = currentSave()?.metrics?.market ?? 0;
        if (marketProgress > pendingMarketClaim.before) {
          inventoryEmpty = false;
          if (marketRefillRemaining > 0) marketRefillRemaining -= 1;
          if (lastAction === pendingMarketClaim.action) lastAction = undefined;
          if (buildBatch) {
            marketBatch ??= { packs: 0, at: realNow() };
            marketBatch.packs += marketProgress - pendingMarketClaim.before;
          }
        } else if (realNow() - pendingMarketClaim.action.at < 2800
          && (!marketBatch || realNow() - marketBatch.at < marketBatchWait)) return;
        pendingMarketClaim = undefined;
      }
      if (buildBatch && marketBatch) {
        if (marketBatch.packs >= marketBatchTarget || realNow() - marketBatch.at >= marketBatchWait) {
          if (press(homeNav, 'home after refill', marketPace)) clearMarketBatch();
          return;
        }
        const label = `攒包 ${marketBatch.packs}/${marketBatchTarget}`;
        if (launcher.textContent !== label) {
          launcher.textContent = label;
          launcher.title = `攒满 ${marketBatchTarget} 包或领到包后等满 ${marketBatchWait / 1000} 秒，再回去开包`;
        }
      } else if (prioritizeOpening && marketRefillRemaining === 0) {
        press(homeNav, 'home after refill', marketPace);
        return;
      }

      const buttons = [...market.querySelectorAll('article[data-shelf] button, :scope > div > button')];
      const basicOffer = (button) => /^(领取五个基础包|基础包\s*×\s*5)$/.test(text(button))
        || /^基础包\s*×\s*5$/.test(text(button.closest('article[data-shelf]')?.querySelector('h3')));
      const offers = buttons.filter((button) => {
        const article = button.closest('article[data-shelf]');
        if (!ready(button)) return false;
        if (!article) return /^(领取五个基础包|黄金真实主播包)$/.test(text(button));
        const heading = text(article.querySelector('h3'));
        return text(button) === '领取' && (article.getAttribute('data-taken') === 'false'
          || /^(基础包\s*×\s*5|黄金真实主播包)$/.test(heading));
      });
      const offer = (prioritizeOpening && offers.find(basicOffer)) || offers[0];
      if (shouldClaim() && offer) {
        if (prioritizeOpening && !buildBatch) marketRefillRemaining ??= offers.length;
        const before = marketProgress ?? currentSave()?.metrics?.market ?? 0;
        if (press(offer, `market ${text(offer)}`, marketPace)) pendingMarketClaim = { before, action: lastAction };
        return;
      }
      if (streakMode && inventoryEmpty) {
        const deadline = currentSave()?.market?.basicAt;
        if (Number.isSafeInteger(deadline)) advanceToMarketRefill?.(deadline);
      }
      if (!buildBatch && shouldOpen() && (!shouldClaim() || !inventoryEmpty)) press(homeNav, 'home', prioritizeOpening ? marketPace : 600);
    }

    function claimChestBatch(game, empty) {
      if (!empty && !collectingChests) return false;
      const chest = byText(game, 'button', /^宝箱\s*[1-9]\d*$/);
      collectingChests = Boolean(chest);
      if (!chest) return false;
      if (press(chest, `chest ${text(chest)}`, 750)) inventoryEmpty = false;
      return true;
    }

    function checkHome(homeNav, marketNav) {
      const game = homeNav.closest('main');
      if (!game) return;
      clearMarketBatch();
      marketRefillRemaining = undefined;
      pendingMarketClaim = undefined;

      const cardStep = byText(game, 'button', /^(下一张|收好卡片)$/);
      const stage = game.querySelector('[class~="group/pack-stage"]');
      const pack = stage?.querySelector('button[aria-label^="打开"]');
      const packList = byText(game, 'aside h2', /^我的卡包$/)?.closest('aside');
      const opened = text(packList?.querySelector('header')).match(/已拆\s*(\d+)\s*包/)?.[1] ?? '';
      const empty = packList && !packList.querySelector('[class~="group/pack-slot"]');

      if (cardStep) {
        if (packTaskActive() && !ready(cardStep)) {
          const now = realNow();
          if (!disabledPackSince) disabledPackSince = now;
          if (now - disabledPackSince >= 4000) recoverStreakView();
          return;
        }
        disabledPackSince = 0;
        noPackSince = 0;
        const progress = byText(cardStep.parentElement?.parentElement, 'b', /^\d+\s*\/\s*\d+$/);
        if (packTaskActive() || (autoOpen && progress)) advanceOpening(cardStep, `${opened} ${text(progress)} ${text(cardStep)}`);
        return;
      }
      observedReveal = undefined;

      // Both the pouch and reveal controls can be temporarily absent during an animation.
      if (pack) noPackSince = 0;
      else if (!noPackSince) noPackSince = realNow();
      if (packTaskActive() && !empty && !ready(pack)) {
        const now = realNow();
        if (!disabledPackSince) disabledPackSince = now;
        if (now - disabledPackSince >= 4000) recoverStreakView();
        return;
      }
      disabledPackSince = 0;
      if ((!stage && (!empty || realNow() - noPackSince < 3000)) || (pack && !ready(pack))) return;

      if (packTaskActive()) {
        if (streakMode && realNow() < streakCheckAfter) return;
        if (streakMode) streakCheckAfter = realNow() + 700;
        const state = currentSave();
        const record = state?.metrics?.[streakMode ? 'streak' : timedPackMode] ?? 0;
        const target = streakMode ? streakTarget : timedPackTarget;
        const progress = streakMode ? `连续 ${state?.metrics?.dayRun ?? 0}/${target} 天`
          : `${packHours[timedPackMode].label} ${record}/${target}`;
        showTrophyStatus(progress, '当前进度，点击停止');
        if (record >= target) {
          stopRequestedAt = realNow();
          return;
        }
        if (!state || state.pending || stopRequestedAt) return;
        if (claimChestBatch(game, empty)) return;
        if (empty) {
          inventoryEmpty = true;
          if (marketNav) press(marketNav, 'market for trophy', 600);
          else {
            showTrophyStatus(progress, '卡包已用完，市场尚未解锁');
            stopRequestedAt = realNow();
          }
        } else if (pack) {
          inventoryEmpty = false;
          if (streakMode && state.lastOpenDay === gameDay(Date.now())) advanceVirtualDay?.();
          if (!streakMode || state.lastOpenDay < gameDay(Date.now())) press(pack, `trophy pack ${opened}`, openingPace === 'fast' ? flipPace : 300);
        }
        return;
      }

      if (!autoOpen) {
        if (autoClaim && (enterMarket || document.hidden || !document.hasFocus())) press(marketNav, 'market', 600);
        return;
      }

      if (claimChestBatch(game, empty)) return;

      if (pack) {
        inventoryEmpty = false;
        press(pack, `pack ${opened} ${pack.getAttribute('aria-label')}`, openingPace === 'fast' ? flipPace : 300);
      } else if (empty) {
        inventoryEmpty = true;
        if (autoClaim) press(marketNav, 'market', 600);
      }
    }

    function check() {
      if (favoriting || guidingTrophy || !gamePath.test(location.pathname)) return;
      const now = realNow();
      if (!releaseClock && localStorage.getItem(clockMarker)) {
        if (now >= nextRecoveryAt) {
          nextRecoveryAt = now + 2500;
          void requestClock(false);
        }
        return;
      }
      if (stopRequestedAt && canStopClock()) {
        stopClock(!streakMode, true);
        return;
      }
      if ((!shouldClaim() && !shouldOpen()) || now < actionAfter) return;

      const dialog = [...document.querySelectorAll('dialog[open], [role="dialog"][data-state="open"]')].find(visible);
      if (dialog) {
        if (byText(dialog, 'h1, h2, h3, [role="heading"]', /^稀有度变动$/)) {
          press(byText(dialog, 'button', /^关闭$/), 'rarity changes', 600);
        } else if (shouldOpen() && byText(dialog, 'h2', /^恭喜获得$/)
          && byText(dialog, 'header p', /^超大稀有包$/)) {
          const skip = byText(dialog, 'button', /^跳过$/) ?? dialog.querySelector('button[aria-label="跳过"]');
          if (visible(skip)) {
            if (openingPace === 'fast') press(skip, 'skip jumbo rare pack reveal', 300);
          } else {
            advanceOpening(byText(dialog, 'footer button', /^收好卡片$/), 'collect jumbo rare pack results');
          }
        } else if (shouldOpen() && byText(dialog, 'h2', /^恭喜获得$/)
          && byText(dialog, 'footer button', /^(再开十包|开启剩余\s*\d+\s*包)/)) {
          press(byText(dialog, 'footer button', /^收好卡片$/), 'collect bulk pack results', 600);
        } else if (shouldOpen() && /等级提升/.test(text(dialog)) && /宝箱奖励/.test(text(dialog))) {
          press(byText(dialog, 'button', /^继续游戏$/), 'level up', 600);
        }
        return;
      }

      const nav = document.querySelector('nav[aria-label="游戏导航"]');
      const market = byText(nav, 'button', /^市场\s*\d*$/);
      const home = byText(nav, 'button', /^主页$/);
      if (market?.getAttribute('aria-current') === 'page') {
        checkMarket(home);
      } else if (home?.getAttribute('aria-current') === 'page') {
        checkHome(home, market);
      } else if (packTaskActive()) {
        press(home, 'home for trophy', 600);
      } else if (autoOpen) {
        press(home, 'home', 600);
      } else if (autoClaim && (enterMarket || document.hidden || !document.hasFocus())) {
        press(market, 'market', 600);
      }
    }

    const game = document.querySelector('main');
    let scheduledCheck;
    if (game) {
      const observer = new MutationObserver(() => {
        if (scheduledCheck !== undefined || favoriting || guidingTrophy || (!shouldClaim() && !shouldOpen())) return;
        scheduledCheck = setTimeout(() => {
          scheduledCheck = undefined;
          check();
        }, 90);
      });
      observer.observe(game, {
        attributes: true,
        attributeFilter: ['aria-current', 'data-state', 'data-taken', 'disabled'],
        characterData: true,
        childList: true,
        subtree: true,
      });
    }
    setInterval(check, 450);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('blur', check);
    const shareResume = sessionStorage.getItem(shareResumeKey);
    if (shareResume) {
      sessionStorage.removeItem(shareResumeKey);
      const job = JSON.parse(shareResume);
      const current = currentSave()?.metrics?.shares ?? 0;
      if (Number.isFinite(job.startedAt) && realNow() - job.at < 90_000 && current >= job.progress && current < shareTarget) {
        void runTrophyAction(() => runShareBatch(job, true));
      }
    }
    const resume = sessionStorage.getItem(streakResumeKey);
    if (resume) {
      sessionStorage.removeItem(streakResumeKey);
      const { time, opened, mode = 'streak' } = JSON.parse(resume);
      recoveredAfterPack = opened;
      if (Number.isFinite(time) && (mode === 'streak' || Object.hasOwn(packHours, mode))) void requestClock(true, mode, time);
    }
    check();
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
