/* SRE apprenticeship. All telemetry and outcomes belong to a fictional exercise.
   Each completed decision is a checkpoint. Only the caller writes campaign state. */
(() => {
  'use strict';
  let active = false;
  const css = `
#sreDuty {
  --side:max(6vw,env(safe-area-inset-left),env(safe-area-inset-right));--gold:#ffda69;--mint:#71f3c9;--muted:#bbcbe1;
  --accent:#ff917c;--navy:#081123;
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:auto;
  overscroll-behavior:contain;color:#fff;background:radial-gradient(ellipse at 70% 20%,#284162,var(--navy) 62%);margin:0;padding:0;border:0;
  font:500 16px/1.26 Onest,Arial,sans-serif;letter-spacing:-.012em;
}
#sreDuty::backdrop {background:var(--navy)}
#sreDuty,#sreDuty * {box-sizing:border-box;touch-action:pan-y}
#sreDuty svg {fill:none;stroke:currentColor;display:block;width:100%;height:100%}
#sreDuty .srePortrait,#sreDuty .sreVeil {position:fixed;right:0;top:0;width:62%;height:100%;pointer-events:none}
#sreDuty .srePortrait {object-fit:cover;object-position:50% 32%}
#sreDuty .sreVeil {
  width:100%;background:linear-gradient(90deg,#081123 38%,#081123e8 44%,#08112300 69%),
    linear-gradient(0deg,#020b1a96,transparent 50%,transparent 80%,#020b1a84);
}
#sreDuty .sreLayout {
  position:relative;display:flex;flex-direction:column;justify-content:space-between;
  padding:max(env(safe-area-inset-top),4dvh) var(--side) max(env(safe-area-inset-bottom),5dvh);
  min-height:100%;width:100%;gap:3dvh;
}
#sreDuty header,#sreDuty .sreService,#sreDuty .sreMetric,#sreDuty .sreActor,#sreDuty .sreRow {
  display:flex;align-items:center;gap:12px;
}
#sreDuty header {
  color:var(--muted);font-size:clamp(12px,1vw,17px);letter-spacing:.11em;text-transform:uppercase;
  font-weight:700;line-height:1.1;min-height:36px;text-shadow:0 2px 6px #060e1d;
}
#sreDuty header svg {width:2.55em;height:1.8em;color:var(--gold);stroke-width:2}
#sreDuty button {
  appearance:none;font:570 clamp(17px,min(2.65dvh,1.58vw),26px)/1.18 Onest,Arial,sans-serif;letter-spacing:-.01em;
  display:flex;align-items:center;justify-content:flex-start;gap:.92em;min-height:clamp(44px,6.6dvh,78px);
  text-align:left;padding:.32em 0;cursor:pointer;color:#f9fbff;border:0;border-radius:0;
  box-shadow:none;transform:none;background:none;filter:none;touch-action:manipulation;transition:color .17s;
}
#sreDuty button:focus-visible {color:var(--gold);outline:none;text-decoration:underline;text-underline-offset:.32em;text-decoration-thickness:1px}
#sreDuty .sreExit:focus-visible {outline:2px solid var(--gold)}
#sreDuty .sreExit {position:absolute;top:max(env(safe-area-inset-top),3dvh);right:max(4vw,env(safe-area-inset-right));width:48px;height:48px;padding:12px;filter:drop-shadow(0 1px 5px #020912)}
#sreDuty .sreExit svg {stroke-width:2}
#sreDuty .sreBoard,#sreDuty .sreTalk {width:min(44vw,770px)}
#sreDuty .sreBoard {font-variant-numeric:tabular-nums}
#sreDuty .sreService {justify-content:space-between;align-items:baseline;gap:4px}
#sreDuty h2 {margin:0;font:700 clamp(24px,min(4.4dvh,3.3vw),52px)/1.08 Onest,Arial,sans-serif;letter-spacing:-.035em}
#sreDuty .sreSource {display:flex;align-items:center;gap:.67em;padding-bottom:.48em;margin-bottom:.6em;border-bottom:1px solid #91b9ef55;color:#a6cafe;font:550 clamp(12px,1vw,16px)/1.2 Onest,Arial,sans-serif}
#sreDuty .sreSource code{margin-left:auto;font:inherit;color:var(--muted)}
#sreDuty .sreMetric {margin:.93em 0 .4em;align-items:baseline;font-size:clamp(15px,1.23vw,22px);flex-wrap:wrap;gap:.3em .65em;color:var(--muted)}
#sreDuty .sreMetric strong {font-size:1.47em;line-height:1;color:var(--accent);font-weight:680;letter-spacing:-.02em}
#sreDuty .sreClock {display:flex;align-items:center;gap:.5em;color:#e6f1ff;font-size:clamp(14px,1.28vw,21px);font-weight:600}
#sreDuty .sreClock svg {width:1.05em;height:1.05em;stroke-width:1.6;color:#a6cafe}
#sreDuty .srePlot {position:relative;margin:1.2em 0 .56em;height:clamp(86px,19dvh,245px)}
#sreDuty .srePlot svg {stroke:none;overflow:visible}
#sreDuty .srePlot polyline {stroke-width:3;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke;stroke:url(#sreLine)}
#sreDuty .srePlot input {
  position:absolute;inset:-8px 0;width:100%;height:calc(100% + 16px);margin:0;
  cursor:crosshair;opacity:0;appearance:none;touch-action:pan-y;
}
#sreDuty .srePlot input::-webkit-slider-thumb {width:1px;height:1px;appearance:none}
#sreDuty .srePlot:focus-within {outline:2px solid var(--gold);outline-offset:6px}
#sreDuty .sreGuide {position:absolute;top:0;bottom:0;width:1px;background:linear-gradient(transparent,var(--accent) 35%,var(--accent) 65%,transparent);opacity:.62}
#sreDuty .sreDot {position:absolute;width:10px;height:10px;transform:translate(-50%,-50%);background:var(--accent);border-radius:50%;box-shadow:0 0 0 6px #fff2,0 0 18px var(--accent)}
#sreDuty .sreTimes,#sreDuty .sreCaption {display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:clamp(13px,1.05vw,19px);color:var(--muted)}
#sreDuty .sreTimes {position:relative}
#sreDuty .sreTimes b {position:absolute;left:clamp(5.8em,var(--tick),100% - 5.8em);transform:translateX(-50%);white-space:nowrap;color:#eef2ff;font-weight:600}
#sreDuty .sreCaption {justify-content:start;margin-top:1em;font-size:clamp(15px,1.3vw,22px);color:#e8effb}
#sreDuty .sreCaption:before {content:'';width:1.36em;border-bottom:2px dashed var(--gold)}
#sreDuty .sreBlocks {margin:1em 0;display:grid;gap:1.15em;font-size:clamp(15px,1.35vw,22px)}
#sreDuty .sreRow {justify-content:space-between;font-size:1em;color:var(--muted)}
#sreDuty .sreRow b {font-weight:670;color:var(--c);white-space:nowrap}
#sreDuty .sreTrack {height:clamp(9px,1.4dvh,20px);background:#d4e4ff18;position:relative;border-radius:4px;margin:.45em 0 0}
#sreDuty .sreTrack:after {content:'';display:block;height:100%;position:absolute;left:var(--left);width:var(--length);background:var(--c);border-radius:inherit}
#sreDuty .sreReport .sreRow {padding:.76em 0;border-bottom:1px solid #ffffff24;font-size:clamp(16px,1.42vw,25px)}
#sreDuty .sreActor {font-size:clamp(14px,1.24vw,22px);color:var(--muted)}
#sreDuty .sreProgress {margin-left:auto;font-size:.9em;font-variant-numeric:tabular-nums}
#sreDuty .sreActor b {font-weight:740;color:var(--gold);letter-spacing:.11em;text-transform:uppercase}
#sreDuty p {margin:.45em 0 .58em;font:550 clamp(21px,min(3.4dvh,2.1vw),35px)/1.25 Onest,Arial,sans-serif;color:white;letter-spacing:-.02em;text-wrap:pretty}
#sreDuty .sreChoices {display:flex;flex-direction:column;align-items:start;gap:2px}
#sreDuty .sreChoices button:before {content:attr(data-key);font-weight:710;width:1em;flex:none;color:var(--gold);font-size:.77em;font-variant-numeric:tabular-nums}
@media (hover:hover) {#sreDuty button:hover {color:var(--gold)}}
@media (pointer:coarse) {
  #sreDuty .sreChoices button:before {content:'›';font-size:1.22em;width:.47em}
  #sreDuty .sreChoices button:focus-visible {color:#f9fbff;text-decoration:none}
}
@media (prefers-reduced-motion:no-preference) {
  #sreDuty .sreTalk p,#sreDuty .sreBoard>div {animation:sreIn .28s ease-out}
  #sreDuty .sreTrack:after {transform-origin:left;animation:sreFill .4s ease-out}
  @keyframes sreIn {from {opacity:0;transform:translateY(4px)}}
  @keyframes sreFill {from {transform:scaleX(.2)}}
}
@media (max-aspect-ratio:6/5) {
  #sreDuty {--side:max(6vw,env(safe-area-inset-left),env(safe-area-inset-right))}
  #sreDuty .srePortrait {width:100%;height:47%;object-position:50% 27%}
  #sreDuty .sreVeil {background:linear-gradient(0deg,#081123 53%,#081123e8 64%,#08112300 77%,#020b1a00 89%,#020b1a9c)}
  #sreDuty .sreLayout {padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(4dvh,env(safe-area-inset-bottom));gap:2.8dvh}
  #sreDuty .sreBoard,#sreDuty .sreTalk {width:100%}
  #sreDuty header {width:42%;min-height:25dvh;align-items:start;display:block;padding-top:10px;line-height:1.4}
  #sreDuty header svg {margin-bottom:5px}
  #sreDuty .sreExit {top:max(12px,env(safe-area-inset-top))}
  #sreDuty .srePlot {height:clamp(68px,15dvh,190px);margin-top:.95em}
  #sreDuty .sreMetric {margin-top:.65em}
  #sreDuty .sreCaption {margin-top:.55em}
  #sreDuty .sreBlocks {margin:.7em 0;gap:.84em}
  #sreDuty .sreMetric,#sreDuty .sreBlocks,#sreDuty .sreCaption,#sreDuty .sreActor {font-size:clamp(15px,3.8vw,22px)}
  #sreDuty .sreTimes {font-size:clamp(13px,3.35vw,18px)}
  #sreDuty .sreReport .sreRow {font-size:clamp(16px,4vw,25px)}
  #sreDuty .sreTalk {margin-top:min(2vw,20px)}
  #sreDuty p {font-size:clamp(18px,4.7vw,27px)}
  #sreDuty button {font-size:clamp(16px,4.3vw,24px)}
}
@media (max-aspect-ratio:6/5) and (max-height:680px) {
  #sreDuty .sreLayout {padding-top:max(6px,env(safe-area-inset-top));padding-bottom:max(8px,env(safe-area-inset-bottom));gap:1.45dvh}
  #sreDuty .srePortrait {height:39%}
  #sreDuty .sreVeil {background:linear-gradient(0deg,#081123 61%,#081123eb 72%,#08112300 86%,#020b1a8c)}
  #sreDuty header {min-height:20dvh;width:36%;font-size:11px}
  #sreDuty h2 {font-size:21px}
  #sreDuty .srePlot {height:10dvh;margin-top:.62em;margin-bottom:.3em}
  #sreDuty .sreMetric,#sreDuty .sreCaption,#sreDuty .sreBlocks,#sreDuty .sreReport .sreRow {font-size:14px}
  #sreDuty .sreTimes {font-size:12px}
  #sreDuty p {font-size:17px}
}
@media (max-height:575px) and (min-aspect-ratio:6/5) {
  #sreDuty {--side:max(4vw,env(safe-area-inset-left),env(safe-area-inset-right))}
  #sreDuty .sreLayout {padding-block:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-bottom));gap:2dvh;display:grid;grid-template-columns:47% 47%;align-content:center}
  #sreDuty .sreVeil {background:linear-gradient(90deg,#081123 48%,#08112333 78%,#08112354),linear-gradient(0deg,#070e23 0%,#070e23da 56%,#070e2300 87%)}
  #sreDuty .srePortrait {height:61%;width:54%;object-position:50% 20%;mask-image:linear-gradient(0deg,transparent 0%,#000 29%)}
  #sreDuty .sreTalk {align-self:end}
  #sreDuty header {align-self:start;grid-column:1;grid-row:1;min-height:17dvh}
  #sreDuty .sreBoard {grid-column:1;grid-row:2}
  #sreDuty .sreTalk {grid-column:2;grid-row:2}
  #sreDuty .sreBoard,#sreDuty .sreTalk {width:100%}
  #sreDuty .sreExit {top:max(3px,env(safe-area-inset-top));right:max(6px,env(safe-area-inset-right))}
  #sreDuty h2 {font-size:22px}
  #sreDuty .sreCaption,#sreDuty .sreBlocks,#sreDuty .sreMetric,#sreDuty .sreActor {font-size:14px}
  #sreDuty .srePlot {height:22dvh}
  #sreDuty p {font-size:17px}
  #sreDuty button {font-size:15px}
}
@media (max-height:680px) {
  #sreDuty[data-stage] .sreLayout {row-gap:1.45dvh}
  #sreDuty[data-stage] .sreMetric {margin:.44em 0 .24em}
  #sreDuty[data-stage] .sreBlocks {margin:.44em 0;gap:.5em}
  #sreDuty[data-stage] .sreTrack {margin-top:.22em}
  #sreDuty[data-stage] .srePlot {margin:.66em 0 .3em}
  #sreDuty[data-stage] .sreCaption {margin-top:.5em}
}
/* Leave both replies on screen even when browser chrome reduces the height. */
@media (max-height:550px) and (max-aspect-ratio:6/5) {
  #sreDuty[data-stage] header {min-height:14dvh;padding-top:3px}
  #sreDuty[data-stage] .srePortrait {height:32dvh}
  #sreDuty[data-stage] .sreVeil {background:linear-gradient(0deg,#081123 68%,#081123eb 78%,#08112300 86%,#020b1a8c)}
  #sreDuty[data-stage] .sreTalk {margin-top:0}
}
@media (max-height:550px) and (max-width:680px) {
  #sreDuty[data-stage] .sreLayout {row-gap:.75dvh}
  #sreDuty[data-stage] .sreSource {margin-bottom:.3em;padding-bottom:.23em}
  #sreDuty[data-stage] .sreBlocks {gap:.35em}
  #sreDuty[data-stage] .sreRow {font-size:14px}
  #sreDuty[data-stage] p {font-size:16px;line-height:1.18;margin:.3em 0}
}
/* A fine dot grid and a soft edge light on the glass of Masha's terminal. */
#sreDuty .sreBoard {
  background:radial-gradient(ellipse closest-side,#417fb31a,transparent);
}
#sreDuty .srePlot,#sreDuty .sreSignal {
  background:radial-gradient(circle at 1px 1px,#adceff27 .75px,transparent 1px) 0 0 / 8px 8px,
    linear-gradient(#15324f66,#0b1c3155);
  box-shadow:inset 0 1px #90c6ff29,inset 0 -1px #90c6ff29
}
#sreDuty .sreTrack:after {background:linear-gradient(#fff3,transparent 50%,#07102820),var(--c)}
#sreDuty .sreTrack {background:repeating-linear-gradient(115deg,#add2ff17 0 3px,#add2ff0b 3px 6px)}
#sreDuty .srePagerOpen {
  font:640 clamp(15px,1.3vw,21px)/1.1 Onest,Arial,sans-serif;gap:.5em;
  color:var(--gold);min-height:44px;margin-left:1.4em
}
#sreDuty .srePagerOpen svg {width:1.32em;height:1.32em;margin:0;stroke-width:1.65}
#sreDuty .srePagerOpen small {font:inherit;font-size:.8em;border:1px solid #ffda6973;padding:.15em .36em;border-radius:4px}
#sreDuty .srePagerOpen:disabled {opacity:1;cursor:default;color:var(--mint);filter:none}
#sreDuty .srePagerOpen:disabled small {display:none}
#sreDuty .sreSignal {
  display:flex;gap:2%;align-items:flex-end;height:clamp(96px,19dvh,240px);
  position:relative;margin:1em 0 .4em;isolation:isolate
}
#sreDuty .sreSignal i {
  position:relative;flex:1;background:linear-gradient(#90c6ffba,#6388bf20);border-top:2px solid #9dc4f6
}
#sreDuty .sreSignal .sreWindow {position:absolute;top:0;bottom:0;background:#71f3c924;border-inline:1px dashed #71f3c999}
#sreDuty .sreSignal i.inWindow {background:linear-gradient(#71f3c9bb,#71f3c914);border-color:var(--mint)}
#sreDuty .sreSignal i.firstPing:after {
  content:'';position:absolute;top:-1px;left:50%;transform:translate(-50%,-50%);
  height:10px;width:10px;border:2px solid var(--navy);border-radius:50%;
  background:white;box-shadow:0 0 0 4px #fff3,0 0 14px #afebff
}
#sreDuty .sreSignal hr {position:absolute;inset:auto 0 0;margin:0;border:0;border-top:2px dashed var(--gold)}
#sreDuty .sreTuner {display:flex;align-items:center;gap:12px;margin-top:.6em}
#sreDuty .sreTuner button {justify-content:center;font-size:24px;min-height:44px;width:44px;flex:none;color:var(--gold);padding:0}
#sreDuty .sreTuner input {appearance:none;flex:1;width:0;min-width:0;height:44px;margin:0;cursor:pointer;touch-action:pan-y;
  background:linear-gradient(to right,var(--gold) var(--fill),#4f6480 var(--fill)) center / 100% 3px no-repeat
}
#sreDuty .sreTuner input::-webkit-slider-thumb {
  appearance:none;width:16px;height:16px;border-radius:50%;border:2px solid var(--gold);
  background:var(--navy);box-shadow:0 0 0 4px #ffda6920,0 0 14px #ffda693d
}
#sreDuty .sreTuner input::-moz-range-thumb {
  width:13px;height:13px;border-radius:50%;border:2px solid var(--gold);background:var(--navy)
}
#sreDuty .sreTuner input:focus-visible {outline:0;box-shadow:inset 0 -1px #ffda6970}
#sreDuty .sreTuner button {border:1px solid #ffda693d;border-radius:50%}
#sreDuty .sreTuner strong {min-width:3em;font-weight:670;font-size:clamp(18px,1.5vw,24px);color:var(--gold)}
#sreDuty .sreTuner :disabled {opacity:.65;cursor:default}
#sreDuty .sreTuner button:focus-visible {outline:1px solid var(--gold);text-decoration:none}
#sreDuty .sreWindowTime {color:var(--mint);font-weight:650}
#sreDuty[data-pager] .sreSource code {color:var(--gold)}
@media(pointer:coarse){#sreDuty .srePagerOpen small {display:none}}
@media(max-aspect-ratio:6/5) {
  #sreDuty[data-stage] header {padding-top:0}
  #sreDuty[data-stage] header>svg {display:none}
  #sreDuty .srePagerOpen {margin:0}
  #sreDuty .sreSignal {height:clamp(84px,17dvh,172px)}
}
@media(max-height:680px){
  #sreDuty .sreSignal {margin:.55em 0 .32em;height:clamp(70px,19dvh,110px)}
  #sreDuty .sreTuner {margin-top:0;gap:6px}
  #sreDuty .sreTuner button {font-size:20px}
  #sreDuty[data-stage] header {font-size:11px}
}
@media(max-height:550px) and (max-aspect-ratio:6/5){
  #sreDuty[data-stage] header {min-height:13dvh;width:40%;line-height:1.15;padding:0}
  #sreDuty .sreSignal {height:16dvh}
}
@media(max-height:460px) and (max-aspect-ratio:6/5) {
  #sreDuty[data-stage] header {min-height:44px}
  #sreDuty[data-stage] header>span {display:none}
  #sreDuty[data-stage] .sreBlocks {gap:3px}
  #sreDuty[data-stage] .sreRow {line-height:1.13}
}
@media(max-height:575px) and (min-aspect-ratio:6/5) {
  #sreDuty[data-stage] header {min-height:44px;gap:6px}
  #sreDuty[data-stage] header>svg {display:none}
  #sreDuty .srePagerOpen {margin:0}
  #sreDuty .sreSignal {height:23dvh}
  #sreDuty .sreTuner strong {font-size:16px}
  #sreDuty[data-pager] .sreTimes {font-size:12px}
}
@media(max-height:575px) and (min-aspect-ratio:6/5) and (max-width:570px) {
  #sreDuty[data-stage] .sreRole {display:none}
  #sreDuty[data-stage] .sreActor {gap:3px}
  #sreDuty[data-stage] .srePortrait {height:53%}
  #sreDuty[data-stage] .sreLayout {align-content:end}
  #sreDuty[data-stage] .srePagerOpen small {display:none}
  #sreDuty[data-stage] .sreSource {font-size:11px;gap:4px}
}
@media(min-width:590px) and (max-aspect-ratio:6/5) and (min-height:681px) {
  #sreDuty[data-stage] .sreLayout {row-gap:1.4dvh;padding-bottom:max(2dvh,env(safe-area-inset-bottom))}
  #sreDuty[data-stage] .sreTalk {margin-top:0}
  #sreDuty[data-stage] .srePlot {height:12dvh}
  #sreDuty[data-stage] p {font-size:clamp(20px,2.8dvh,27px)}
}
`;

  // One minute per sample. The threshold is a service objective, never a timer.
  const metrics = {
    slow: {name:'Время ответа · p95',unit:'мс',start:31,limit:500,max:2200,mark:10,note:'Релиз',
      values:[224,242,216,233,251,215,226,240,278,249,333,1220,1650,1490,1750,1630,1910,1610,1740,1800,1840]},
    load: {name:'Запросов в секунду',unit:'',start:31,limit:500,max:640,
      values:[254,270,240,260,280,242,272,264,285,233,250,284,261,236,262,244,253,257,280,259,268],
      goal:'Запас до предела в 500 запросов/с'},
    rollback: {name:'Время ответа · p95',unit:'мс',start:41,limit:500,max:2200,mark:14,note:'Откат',
      values:[333,1220,1650,1490,1750,1630,1910,1610,1740,1800,1840,1722,1810,1745,1680,920,439,366,321,242,269]},
    lag: {name:'Ожидание в очереди',unit:'с',start:44,limit:60,max:210,
      values:[4,3,6,6,3,4,8,7,5,4,6,8,7,10,12,24,52,84,118,151,180]},
    drained: {name:'Ожидание в очереди',unit:'с',start:54,limit:60,max:240,mark:11,note:'Запуск',
      values:[6,8,7,10,12,24,52,84,118,151,180,205,172,137,110,66,33,12,7,4,3]},
  };
  const prompts = [
    {
      title:'Переводы', metric:'slow',
      line:'Искра, в p95 укладываются 95% ответов. После релиза это почти две секунды! Что проверим?',
      options:['Сравнить версии','Проверить нагрузку'],answer:0,
      hint:'Запросов столько же, сколько до сбоя. А где тратится время? Сравни путь запроса в двух версиях.',
      alternate:'load'
    },
    {
      title:'Трасса перевода', detail:'trace',
      line:'Проверка в v41 заняла 90 мс. На v42 уже 10% клиентов. Как им помочь?',
      options:['Увеличить время ожидания','Вернуть трафик на v41'],answer:1,
      hint:'Клиенту придётся ждать ещё дольше. Сначала вернём быстрый ответ, потом разберёмся в коде.'
    },
    {
      title:'Переводы',metric:'rollback',
      line:'Вернули v41. Задержка упала. Что проверишь, прежде чем отзовёшь дежурных?',
      options:['Только последнюю точку','Задержку и ошибки за 5 минут'],answer:1,
      hint:'Быстрый отказ тоже быстрый. Убедись, что переводы проходят и задержка держится ниже цели.'
    },
    {
      title:'Уведомления',metric:'lag',
      line:'Деньги дошли, а телефон молчит. Старейший пуш ждёт уже три минуты. Где искать причину?',
      options:['Открыть журнал доставки','Сверить статусы переводов'],answer:0,
      hint:'Банк подтвердил все переводы. Проследим, что случилось с уведомлением после записи в очередь.',
      alternate:'payment'
    },
    {
      title:'Журнал доставки',detail:'queue',
      line:'В очереди тесно, как у Дринкита с утра. Из четырёх обработчиков остался один. Твой ход.',
      options:['Повторить отправку всех пушей','Вернуть три обработчика'],answer:1,
      hint:'Пуши уже стоят в очереди. Повтор добавит дубли. Давай вернём тех, кто разбирает очередь.'
    },
    {
      title:'Уведомления',metric:'drained',
      line:'Все четыре обработчика в строю. Пуши дошли по одному разу. Как поймать следующий сбой до жалоб?',
      options:['Оповещать после 30 с ожидания','Считать отправки за день'],answer:0,
      hint:'Итоги дня узнаем в полночь. А дежурным важно успеть до того, как ожидание превысит минуту.'
    }
  ];
  const reviews = [
    {
      title:'Переводы в норме',
      line:'Успели! В следующий раз остановим обновление, если p95 превысит 500 мс. А пока у нас пропали пуши.',
      rows:[['p95 за 5 минут','до 439 мс'],['Успешные переводы','1 000 из 1 000']],
    },
    {
      title:'Дежурство сдано',
      line:'Как и. о. по воспитательной работе объявляю благодарность! Виноватых не искали, мониторинг воспитали.',
      rows:[['Переводы','в норме'],['Пуши','без дублей'],['Сигнал дежурному','через 30 с']]
    }
  ];
  const format = new Intl.NumberFormat('ru-RU').format;
  const clock = min => (21 + Math.floor(min / 60)) + ':' + String(min % 60).padStart(2,'0');
  function plot(board,metric,selected){
    const {name,unit,start,limit,max,values,mark,note} = metrics[metric];
    const last = values.length - 1;
    const goal = metrics[metric].goal || (unit==='мс'
      ? 'Цель SLO — 95% ответов за 500 мс' : 'Цель SLO — ждать не дольше 60 с');
    const y = value => 100 - 100 * value / max;
    const points = values.map((value,i) => (500 * i / last) + ',' + y(value)).join(' ');
    const target = y(limit);
    const normal = metric==='load' ? '#90c6ff' : 'var(--mint)';
    const high = '#ff917c';
    const service = board.querySelector('.sreService');
    service.insertAdjacentHTML('beforeend',`<span class="sreClock" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5"/><path d="M10 4.5V10l4 2"/></svg><time></time></span>`);
    board.insertAdjacentHTML('beforeend',`
      <div class="sreMetric">${name} <strong></strong></div>
      <div class="srePlot">
        <svg viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sreLine" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100">
              <stop offset="${target}%" stop-color="${high}"/>
              <stop offset="${target}%" stop-color="${normal}"/>
            </linearGradient>
            <linearGradient id="sreGrad" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100">
              <stop stop-color="${high}" stop-opacity=".36"/>
              <stop offset="${target}%" stop-color="${high}" stop-opacity=".12"/>
              <stop offset="${target}%" stop-color="${normal}" stop-opacity=".2"/>
              <stop offset="1" stop-color="${normal}" stop-opacity=".02"/>
            </linearGradient>
          </defs>
          <path stroke="#baddff23" vector-effect="non-scaling-stroke" d="M0 0H500M0 25H500M0 50H500M0 75H500M0 100H500M125 0V100M250 0V100M375 0V100"/>
          <polygon fill="url(#sreGrad)" points="0,100 ${points} 500,100"/>
          ${mark ? `<path stroke="#deecff99" vector-effect="non-scaling-stroke" stroke-dasharray="2 3" d="M${500*mark/last} 0v100"/>` : ''}
          <path stroke="var(--gold)" vector-effect="non-scaling-stroke" stroke-dasharray="6 4" d="M0 ${target}H500"/>
          <polyline points="${points}"/>
        </svg>
        <span class="sreGuide"></span><span class="sreDot"></span>
        <input type="range" min="0" max="${last}" value="${selected[metric]??last}" aria-label="${name} по минутам">
      </div>
      <div class="sreTimes"><span>${clock(start)}</span><b>${note?note+' · '+clock(start+mark):clock(start+last/2)}</b><span>${clock(start+last)}</span></div>
      <div class="sreCaption">${goal}</div>`);
    const dot = board.querySelector('.sreDot'), guide = board.querySelector('.sreGuide');
    const slider = board.querySelector('input');
    const output = board.querySelector('strong');
    const time = service.querySelector('time');
    board.querySelector('.sreTimes b').style.setProperty('--tick',100*(mark??last/2)/last+'%');
    const inspect = ()=>{
      const i = slider.valueAsNumber, amount = values[i];
      const label = format(amount) + (unit ? ' ' + unit : '');
      selected[metric] = i;
      dot.style.left = guide.style.left = 100 * i / last + '%';
      board.style.setProperty('--accent',amount>limit ? high : normal);
      dot.style.top = y(amount) + '%';
      output.textContent = label;
      time.textContent = clock(start+i);
      slider.setAttribute('aria-valuetext',clock(start+i) + ', ' + label);
    };
    slider.oninput = inspect;
    inspect();
  }

  function detail(board,name){
    const trace = name === 'trace';
    const rows = trace
      ? [['Приём',68],['Проверка',1634],['Запись',138]]
      : [['Новые пуши',60],['Доставлено',25]];
    const max = trace ? 1840 : 60;
    let offset = 0;
    const bars = rows.map(([label,amount],i)=>{
      const start = offset;
      if(trace) offset += amount;
      return `<div style="--c:${i===1?'var(--accent)':'#a8c9fa'}">
        <div class="sreRow">${label}<b>${format(amount)} ${trace?'мс':'в минуту'}</b></div>
        <div class="sreTrack" style="--length:${100*amount/max}%;--left:${100*start/max}%"></div></div>`;
    }).join('');
    board.insertAdjacentHTML('beforeend',`
      <div class="sreMetric">${trace?'v42 · весь запрос':'В очереди'} <strong>${trace?'1 840 мс':'+35 в минуту'}</strong></div>
      <div class="sreBlocks">${bars}</div>
      <div class="sreRow">${trace?'v41 · весь запрос':'21:59 · обработчики'}<b>${trace?'296 мс':'4 → 1'}</b></div>
      ${trace?'':'<div class="sreRow">22:01 · пуш принят<b>в очереди</b></div>'}`);
  }

  function summary(board,rows){
    board.insertAdjacentHTML('beforeend',`<div class="sreReport" style="--c:var(--mint)">
      ${rows.map(([k,v])=>`<div class="sreRow">${k}<b>${v}</b></div>`).join('')}</div>`);
  }

  // Measure one queue sample per minute. Page on the first sample at or
  // above the threshold, even if a later spike would also have qualified.
  const calls = [
    {name:'Дринкит', start:120, window:[7,9], threshold:10,
      lag:[4,9,21,13,8,11,17,24,31,39,54,45,19],
      win:'Успели! Я позвала бариста к выдаче. Весь этаж с кофе.'},
    {name:'Открытки', start:143, window:[5,6], threshold:55,
      lag:[11,28,36,25,30,41,46,57,53,41,24,18,9],
      win:'Ещё минута, и открытки бы застряли. Запускаю резервную очередь.'},
    {name:'Салют', start:167, window:[8,9], threshold:30,
      lag:[6,8,12,5,16,13,9,14,17,21,34,46,54],
      win:'Успела переключить трансляцию. Салют увидят оба офиса!'}
  ];
  const pagerKey = 'iskra.sre.pager.1';
  let pendingPager = null;
  const firstPing = (call,value) => call.lag.findIndex(n=>n>=value);
  const onTime = (call,i) => i>=call.window[0] && i<=call.window[1];
  function readPager(){
    let raw;
    try{raw=localStorage.getItem(pagerKey)}catch{return null}
    try{
      const values = JSON.parse(raw);
      if(Array.isArray(values) && values.length<=calls.length && values.every((v,i)=>
        Number.isInteger(v) && v>=5 && v<=60 && v%5===0 && onTime(calls[i],firstPing(calls[i],v))))return values;
    }catch{}
    return [];
  }

  // The missing order is independent of the two training incidents and of the player's wallet.
  const readIncident = n => Number.isInteger(n) && n>=0 && n<=6 ? n : 0;
  const toast = 'Маша · «Заказ № 317 у меня! Первый глоток за тебя, Искра!»';
  function incident({stage, save, sound, skin, close}={}){
    if(active || window.iskraFloors.active)return;
    let step = readIncident(stage);
    function advance(){
      step++;
      save?.(step);
    }
    function visit(){
      if(!step)advance();
      window.iskraFloors.open({
        floor:step===2?5:step===3?4:3, fromFloor:17, sound, skin, onClose:close,
        incident:{get step(){return step}, advance, report}
      });
    }
    function report(){
      open({portrait:window.iskraDutyPortrait,close,briefing({board,line,choose,leave}){
        const done = step===6, decision = step===4;
        const rows = [['Дринкит · 23:17','Какао № 317']];
        if(step>=2)rows.push(['Выдача',done?'Какао выдано':step===5?'Заказ принят':'Нет заказа']);
        if(step>=3)rows.push(['Платёж','160 ₽ · один раз']);
        if(step>=4)rows.push(['Подтверждение',step>=5?'Доставлено':'В очереди']);
        board.innerHTML = '<div class="sreService"><h2>'+(done?'Какао у Маши':'Инцидент перед полуночью')+'</h2></div>';
        summary(board,rows);
        if(step<5){
          const fields=board.querySelectorAll('.sreRow b');
          if(step>=2)fields[1].style.color='var(--accent)';
          if(decision)fields[3].style.color='var(--gold)';
        }
        line.textContent = [
          'Я заказала какао. Деньги списали, а бариста разводит руками. Искра, заглянешь на третий?',
          'Начни со стойки выдачи. Есть ли там мой номер?',
          'У бариста пусто. Что у Веры на пятом этаже?',
          'Деньги дошли. Лев на четвёртом покажет, где застряло подтверждение.',
          'Бариста всё ещё ждёт. Как вернём заказ на стойку?',
          'Бариста увидел мой заказ! Проверь, что какао действительно на стойке.',
          'Успели! Одно списание, один стакан. И маршмеллоу ровно столько, сколько я просила.'
        ][step];
        if(decision){
          choose('Повторить оплату',()=>{
            line.textContent='Деньги уже у кофейни. Если повторить платёж, я заплачу дважды. Что потерялось по дороге?';
          });
          choose('Дослать подтверждение № 317',()=>{advance();leave();visit()});
        }else if(!done){
          choose(['К выдаче на 3-й','К выдаче на 3-й','К Вере на 5-й','К Льву на 4-й','','За какао на 3-й'][step],()=>{leave();visit()});
        }
        if(!decision)choose(done?'Вернуться к смене':'Позже',leave);
      }});
    }
    report();
  }

  function open({stage=0, save, close, portrait, briefing, ring}={}){
    if (active) return;
    let progress = Number.isInteger(stage) && stage>=0 && stage<=6 ? stage : 0;
    let step = progress;
    // Inspecting another metric in a hint must not reset the selected minute.
    let selected = {};
    const origin = document.activeElement;
    const dlg = document.createElement('dialog');
    dlg.id = 'sreDuty';
    dlg.setAttribute('aria-label','Дежурство SRE с Машей');
    dlg.innerHTML = `
      <style>${css}</style>
      <div class="sreVeil"></div>
      <div class="sreLayout">
        <header><svg viewBox="0 0 42 26" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M1 14h10l4-8 7 18 5-22 4 12h10"/></svg>
          <span>Москва · 17&nbsp;этаж</span>
        </header>
        <section class="sreBoard" aria-label="Телеметрия"></section>
        <div class="sreTalk">
          <div class="sreActor"><b>Маша</b><span class="sreRole">SRE-лид</span></div>
          <p aria-live="polite"></p>
          <div class="sreChoices"></div>
        </div>
        <button type="button" class="sreExit" aria-label="Выйти с дежурства" title="Выйти с дежурства">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M3 21L21 3"/></svg>
        </button>
      </div>`;
    if(portrait){
      const image = new Image();
      image.className = 'srePortrait';
      image.alt = '';
      image.onerror = () => image.remove();
      image.src = portrait;
      dlg.prepend(image);
    }
    const board = dlg.querySelector('.sreBoard');
    const line = dlg.querySelector('p');
    const choices = dlg.querySelector('.sreChoices');
    guardReplyTaps(choices);

    function leave(){
      if(!dlg.isConnected) return;
      if(pager && pendingPager)pagerProgress();
      active = false;
      window.removeEventListener('keydown',keys,true);
      dlg.close();
      dlg.remove();
      window.dispatchEvent(new Event('iskra:duelclose'));
      if(origin?.isConnected) origin.focus({preventScroll:true});
      close?.();
    }
    function choose(text,fn){
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.setAttribute('aria-label', text);
      button.dataset.key = String(choices.childElementCount+1);
      button.setAttribute('aria-keyshortcuts',button.dataset.key);
      button.onclick = fn;
      choices.append(button);
    }
    let returnToDuty, tune;
    if(!briefing)dlg.querySelector('header').insertAdjacentHTML('beforeend',`
      <button type="button" class="srePagerOpen" aria-label="Пейджер Маши" aria-keyshortcuts="3">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="15" rx="4"/>
          <path d="M7 5V2m-1 8h12v3H6zm0 6h3m2 0h2m2 0h3"/></svg>Пейджер<small>3</small>
      </button>`);
    const pager=dlg.querySelector('.srePagerOpen');
    let saved = pendingPager?.values || [];
    // Another tab may have solved more queues since the duty or this
    // attempt began. Replays start empty but keep the furthest checkpoint.
    function pagerProgress(next){
      const latest=readPager();
      // A replay can change the thresholds without changing the count.
      // Retry a tie only if the previous settings are still in storage.
      if(latest && (latest.length>saved.length ||
          latest.length===saved.length && pendingPager?.before!==JSON.stringify(latest))){
        saved=latest;
        pendingPager=null;
      }
      if(next && next.length>=saved.length){
        saved=next;
        pendingPager={values:next,before:JSON.stringify(latest)};
      }
      // A failed read says nothing about the other tab's progress. Keep the
      // checkpoint in memory and compare again before retrying the write.
      if(latest && pendingPager)try{
        localStorage.setItem(pagerKey,JSON.stringify(pendingPager.values));
        pendingPager=null;
      }catch{}
      return saved;
    }
    function showPager(values){
      const call = calls[values.length];
      const counter = dlg.querySelector('.sreProgress');
      pager.disabled=true;
      dlg.dataset.pager=values.length;
      board.style.removeProperty('--accent');
      choices.replaceChildren();
      tune=null;
      counter.textContent=call?'Порог '+(values.length+1)+'/3':'Готово · 3/3';
      if(!call){
        board.innerHTML='<div class="sreService"><h2>Пейджер настроен</h2></div>';
        summary(board,calls.map((c,i)=>[c.name,values[i]+' с · '+clock(c.start+firstPing(c,values[i]))]));
        line.textContent='Три сигнала вовремя. Искра, принимаю дежурство! Можно налить какао.';
        choose('К дежурству',returnToDuty);
        choose('Настроить заново',()=>showPager([]));
        choices.firstChild.focus({preventScroll:true});
        dlg.scrollTop=0;
        return;
      }
      const [from,to]=call.window, at=i=>clock(call.start+i);
      // Each gap between columns is 2% of the chart width.
      const width=102/call.lag.length;
      board.innerHTML=`
        <div class="sreSource"><b>Ожидание в очереди</b><code></code></div>
        <div class="sreService"><h2>${call.name}</h2></div>
        <div class="sreSignal" aria-hidden="true">
          <span class="sreWindow" style="left:${from*width-1}%;width:${(to-from+1)*width}%"></span>
          ${call.lag.map((s,i)=>`<i class="${onTime(call,i)?'inWindow':''}" style="height:${s*100/65}%"></i>`).join('')}
          <hr>
        </div>
        <div class="sreTimes"><span>${at(0)}</span><span class="sreWindowTime">${at(from)} – ${at(to)}</span><span>${at(call.lag.length-1)}</span></div>
        <div class="sreTuner">
          <strong></strong>
          <button type="button" aria-label="Снизить порог">−</button>
          <input type="range" min="5" max="60" step="5" value="${call.threshold}" aria-label="Порог сигнала в секундах">
          <button type="button" aria-label="Поднять порог">+</button>
        </div>`;
      const slider=board.querySelector('input'),buttons=board.querySelectorAll('button');
      const bars=board.querySelectorAll('i'),rule=board.querySelector('hr');
      const signal=board.querySelector('code'),threshold=board.querySelector('strong');
      const task=matchMedia('(pointer:coarse)').matches
        ? 'Меняй порог кнопками − и +. Первый звонок нужен в зелёной зоне.'
        : 'Меняй порог стрелками ← →. Первый звонок нужен в зелёной зоне.';
      line.textContent=task;
      let ping=-1;
      function preview(){
        const v=slider.valueAsNumber;
        const next=firstPing(call,v);
        if(next!==ping){
          bars[ping]?.classList.remove('firstPing');
          ping=next;
          bars[ping]?.classList.add('firstPing');
        }
        threshold.textContent=v+' с';
        slider.style.setProperty('--fill',100*(v-5)/55+'%');
        rule.style.bottom=v*100/65+'%';
        signal.textContent=ping<0?'Тишина':'Звонок '+at(ping);
        slider.setAttribute('aria-valuetext',v+' с. '+signal.textContent+'. Цель с '+at(from)+' до '+at(to));
        if(line.textContent!==task)line.textContent=task;
      }
      tune=delta=>{
        if(slider.value===(delta>0?slider.max:slider.min))return;
        if(delta>0)slider.stepUp();else slider.stepDown();
        preview();
      };
      buttons[0].onclick=()=>tune(-1);
      buttons[1].onclick=()=>tune(1);
      slider.oninput=preview;
      preview();
      choose('Проверить порог',()=>{
        if(!onTime(call,ping)){
          line.textContent=ping<0?'Тишина. Очередь даже на пике не дошла до порога. Снизь его.':
            ping<from?'Рановато! Это короткий всплеск, очередь справится сама. Подними порог.':
              'Поздно, клиенты уже ждут. Снизь порог, чтобы позвать меня раньше.';
          return;
        }
        values=values.concat(slider.valueAsNumber);
        pagerProgress(values);
        tune=null;
        slider.disabled=buttons[0].disabled=buttons[1].disabled=true;
        line.textContent=call.win;
        ring?.();
        signal.style.color='var(--mint)';
        counter.textContent=(pendingPager?'В памяти':'Вовремя')+' · '+values.length+'/3';
        choices.replaceChildren();
        choose(values.length===calls.length?'Посмотреть итог':'Следующая очередь',()=>showPager(values));
        choose('К дежурству',returnToDuty);
        choices.firstChild.focus({preventScroll:true});
      });
      choose('К дежурству',returnToDuty);
      slider.focus({preventScroll:true});
      dlg.scrollTop=0;
    }
    function next(){
      step++;
      if(step>progress) {
        progress = step;
        save?.(progress);
      }
      show(false,step===3);
    }
    function show(hint=false, halftime=false){
      delete dlg.dataset.pager;
      tune=null;
      pager.disabled=false;
      returnToDuty=()=>{show(hint,halftime);pager.focus({preventScroll:true})};
      pager.onclick=()=>showPager(pagerProgress());
      const final = step===6;
      const review = final || halftime;
      const event = review ? reviews[final?1:0] : prompts[step];
      const metric = hint && event.alternate ? event.alternate : event.metric;
      const source=review?'Отчёт':event.detail==='trace'?'Трейсы':event.detail||metric==='payment'?'Логи':'Метрики';
      dlg.dataset.stage = step;
      dlg.querySelector('.sreProgress').textContent = 'Шаг ' + Math.min(step+(review?0:1),6) + ' из 6';
      board.style.removeProperty('--accent');
      dlg.style.setProperty('--accent',review || ['rollback','drained','payment'].includes(metric)
        ? 'var(--mint)' : metric==='load' ? '#90c6ff' : '#ff917c');
      board.innerHTML = `<div class="sreSource"><b>Sage</b> / ${source}<code>${review?'Смена · SRE':step<3?'service = transfers':'service = push'}</code></div>
        <div class="sreService"><h2>${event.title}</h2></div>`;
      choices.replaceChildren();
      line.textContent = hint ? event.hint : event.line;
      if(review){
        summary(board,event.rows);
        if(halftime){
          choose('К уведомлениям',()=>show());
          choose('Вернуться к смене',leave);
        }else{
          choose('Вернуться к смене',leave);
          choose('Пройти ещё раз',()=>{ step=0;selected={};show(); });
        }
      }else{
        if(metric==='payment') summary(board,[['Перевод','Проведён'],['Уведомление','В очереди']]);
        else if(metric) plot(board,metric,selected);
        else detail(board,event.detail);
        if(hint){
          choose(event.options[event.answer],next);
          choose('Вернуться к данным',()=>show());
        }else{
          event.options.forEach((text,i)=>choose(text,i===event.answer?next:()=>show(true)));
        }
      }
      choices.firstElementChild.focus({preventScroll:true});
      dlg.scrollTop = 0;
    }
    function keys(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
      // Enter activates a focused button natively on every keydown. A held
      // key must not confirm the next reply as soon as it receives focus.
      if(e.repeat&&(e.key==='Enter'||e.key===' ')){
        e.preventDefault();e.stopImmediatePropagation();return;
      }
      const digit = Number(e.code?.match(/^(?:Digit|Numpad)([123])$/)?.[1]||e.key);
      if(digit===3 && pager && !pager.disabled){
        e.stopImmediatePropagation();e.preventDefault();
        if(!e.repeat)pager.click();
        return;
      }
      if(tune && ['ArrowLeft','ArrowRight'].includes(e.key)){
        e.stopImmediatePropagation();e.preventDefault();
        tune(e.key==='ArrowLeft'?-1:1);
        return;
      }
      if(tune && e.target.tagName==='INPUT' && e.key==='Enter'){
        e.stopImmediatePropagation();e.preventDefault();
        choices.firstChild.click();
        return;
      }
      const n = choices.children.length;
      const delta = e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
      if(delta && e.target.tagName==='INPUT') return;
      if(!delta && e.key!=='Escape' && !(digit>=1 && digit<=n))return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if(e.repeat)return;
      if(e.key==='Escape')back();
      else if(delta){
        const index = Array.from(choices.children).indexOf(document.activeElement);
        choices.children[(Math.max(0,index)+delta+n)%n].focus();
      }else choices.children[digit-1].click();
    }
    // The office opens on pointerup. Its trailing click can land on the
    // first reply. Keyboard and assistive activation have detail === 0.
    let pressedHere = false;
    dlg.addEventListener('pointerdown',()=>{pressedHere=true}, {capture:true,once:true});
    dlg.addEventListener('click',e=>{
      if(e.detail && !pressedHere){
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },true);
    // The browser emits no click for the second finger while the first
    // holds the chart. Require release on the original button.
    dlg.addEventListener('pointerup',e=>{
      if(e.pointerType!=='touch'||e.isPrimary)return;
      const button=e.target.closest('button');
      if(button && button.contains(document.elementFromPoint(e.clientX,e.clientY)))button.click();
    });
    dlg.querySelector('.sreExit').onclick = leave;
    function back(){if(pager?.disabled)returnToDuty();else leave()}
    dlg.oncancel = e=>{e.preventDefault();back()};
    document.body.append(dlg);
    dlg.showModal();
    active=true;
    window.addEventListener('keydown',keys,true);
    window.dispatchEvent(new Event('iskra:duelopen'));
    if(briefing){
      dlg.setAttribute('aria-label','Инцидент перед полуночью');
      briefing({board,line,choose,leave});
      choices.firstElementChild.focus({preventScroll:true});
    }else{
      dlg.querySelector('.sreActor').insertAdjacentHTML('beforeend','<span class="sreProgress"></span>');
      show();
    }
  }
  // HQ owns the fictional incident and its keyboard/pointer handlers. Reuse
  // its buttons, elapsed times and trace IDs all the way through recovery.
  function duty(board,service,ticket,trace,pod,time){
    const step=board.dataset.consoleStep;
    if(step==='metrics')return;
    const find=selector=>board.querySelector(selector);
    const terminal=step==='pods'||step==='recover';
    const title=terminal?'K9s':'Sage';
    find('.dc-top b').textContent=title;
    find('.dc-compact').textContent=title;
    const table=find('.dc-table')||find('.dc-boot');
    const rows=[...table.querySelectorAll('button')];
    if(!terminal){
      const logs=step==='logs';
      const ms=rows.reduce((total,row)=>total+parseInt(row.querySelector('.dc-duration')?.textContent||0),0);
      table.insertAdjacentHTML('beforebegin',`
        <div class="opQuery">
          <div class="opTrail"><b>Observability</b> / ${logs?'Логи':'Трейсы'} <time>${time} МСК</time></div>
          <div class="opExpr"><code>service.name</code> = <b>"gifts-${service}"</b>
            <span>${logs?'http.method = "POST"':'trace.id = "' + trace + '"'}</span></div>
          <div class="opResult">${logs?'3 события · по времени':'3 спана · ' + format(ms) + ' мс'}</div>
        </div>`);
      if(logs){
        const fields=find('.dc-fields');
        fields.children[1].textContent='HTTP';
        fields.lastElementChild.textContent='trace.id';
        for(const row of rows){
          const status=row.querySelector('.dc-status');
          const id=row.querySelector('.dc-event').textContent.match(/\d+/)[0];
          status.insertAdjacentHTML('afterbegin',`<small>${status.classList.contains('dc-ok')?'INFO':'ERROR'}</small>`);
          row.querySelector('.dc-event').insertAdjacentHTML('beforeend',`<code>POST /gifts/${id}</code>`);
        }
      }else{
        for(const row of rows){
          const span=row.querySelector('.dc-track span');
          span.title=row.querySelector('.dc-duration').textContent;
          row.querySelector('.dc-id').prepend('pod = ');
        }
      }
      return;
    }
    table.insertAdjacentHTML('beforebegin',`
      <div class="opShell"><div>Context: <b>iskra-sim</b><br>Namespace: <b>gifts</b></div>
      <div class="opKeys"><b>↑ ↓</b> выбор строки<br><b>1–3</b> перезапуск</div>
      <span class="opAlias">:pod <b>/${service}-</b></span></div>`);
    if(step==='pods'){
      table.insertAdjacentHTML('afterbegin','<span class="opTitle"> pods(gifts) [3] </span>');
      find('.dc-fields').innerHTML='<span>NAME</span><span>READY</span><span>STATUS</span><span>CPU</span><span>QUEUE</span><span>AGE</span><span>Действие</span>';
      rows.forEach((row,i)=>{
        const name=row.querySelector('.dc-event');
        name.insertAdjacentHTML('afterend','<span class="opReady">1/1</span><span class="opRunning">Running</span>');
        row.querySelector('.dc-queue').insertAdjacentHTML('afterend','<span class="opAge">'+[42,18,33][i]+'m</span>');
        row.querySelector('.dc-restart').textContent='Перезапустить';
      });
    }else{
      find('.opKeys').textContent='watch';
      table.innerHTML=`<span class="opTitle"> events(gifts) </span>
        <code>Normal &nbsp; Killing &nbsp; ${pod}</code><code>Normal &nbsp; Started &nbsp; ${pod}</code>
        <code class="opWait">0/1 &nbsp; Проверка готовности…</code>
        <code class="opLive">1/1 &nbsp; Running · №${ticket} · HTTP 200</code>
        <span class="opLoad"><i></i></span>`;
    }
  }
  window.iskraSRE = {open,incident,duty,readIncident,toast,get active(){return active}};
})();
