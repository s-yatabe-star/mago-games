/* まごのゲーム：どのゲームにも付ける「やめる」ボタン
   使い方：<script src="../quit.js" data-in="入れる場所" data-cls="足すクラス"></script>
   data-in が無いときは画面の左上に出す。ゲーム側は quitopen / quitclose で一時停止と再開、
   window.quitSay = 文を読み上げる関数 を用意すると、そのゲームの声と消音に合わせる。 */
(() => {
  const me = document.currentScript, d = document;
  const door = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 6H9v28h13"/><path d="M17 20h18M28 12l8 8-8 8"/></svg>';
  const css = d.createElement('style');
  css.textContent = `
.quitB{color:inherit;font-weight:800;cursor:pointer;touch-action:manipulation}
.quitB svg{display:block;width:26px;height:26px;pointer-events:none}
.quitB.float{position:fixed;z-index:900;top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));width:46px;height:46px;border:0;border-radius:23px;display:grid;place-items:center;background:#1a0408c0;color:#fff;pointer-events:auto}
#quitD{position:fixed;top:0;right:0;bottom:0;left:0;z-index:5000;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px;pointer-events:auto}
#quitD[hidden]{display:none}
#quitD>div{background:#fff;color:#4a2e3a;border-radius:32px;padding:20px 22px 24px;text-align:center;max-width:430px;width:100%;font-family:"Hiragino Maru Gothic ProN","Zen Maru Gothic",sans-serif;font-weight:800}
#quitD>div>svg{width:64px;height:64px;margin:0 auto;display:block;color:#d6457a}
#quitD p{margin:6px 0 16px;font-size:26px;line-height:1.3}
#quitD span{display:flex;gap:12px}
#quitD button{flex:1;min-height:72px;border:0;border-radius:36px;font:inherit;font-size:21px;color:#4a2e3a;cursor:pointer;box-shadow:0 5px 0 #0002;touch-action:manipulation}
#quitD button:active{transform:translateY(3px);box-shadow:none}
#quitGo{background:#ffb3cf}#quitNo{background:#a8e6c4}
#quitD button:focus-visible,.quitB:focus-visible{outline:4px solid #6a4a80;outline-offset:2px}`;
  d.head.append(css);
  const say = t => { try { window.quitSay && window.quitSay(t) } catch (e) {} };
  const tell = n => window.dispatchEvent(new Event(n));

  const box = d.createElement('div');
  box.id = 'quitD'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'ゲームを やめる？');
  box.innerHTML = `<div>${door}<p>ゲームを やめる？</p><span><button id="quitGo">やめる</button><button id="quitNo">つづける</button></span></div>`;
  (d.getElementById('app') || d.body).append(box);

  const open = () => { if (!box.hidden) return; box.hidden = false; tell('quitopen');
    say('ゲームをやめる？ やめるならピンクのボタン、続けるなら緑のボタンを押してね') };
  const close = () => { box.hidden = true; tell('quitclose') };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation(); if (b.id === 'quitGo') location.href = '../'; else close() });
  d.addEventListener('keydown', e => { if (!box.hidden && e.key === 'Escape') { e.stopImmediatePropagation(); close() } }, true);
  /* 「もどる」で帰ってきたときに、確認が出たままにしない */
  addEventListener('pageshow', e => { if (e.persisted && !box.hidden) close() });

  const spots = me.dataset.in ? d.querySelectorAll(me.dataset.in) : [null];
  spots.forEach(s => {
    const b = d.createElement('button');
    b.type = 'button'; b.className = 'quitB ' + (s ? me.dataset.cls || '' : 'float');
    b.setAttribute('aria-label', 'ゲームを やめる'); b.innerHTML = door;
    b.addEventListener('click', e => { e.stopPropagation(); open() });
    if (!s) (d.getElementById('app') || d.body).append(b);
    else if (me.dataset.at === 'first') s.prepend(b); else s.append(b);
  });
})();
