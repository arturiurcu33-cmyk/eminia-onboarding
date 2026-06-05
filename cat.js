/* Eminia onboarding — purple mascot cat.
   Peeks from random corners, occasionally hops across the page.
   Self-contained: injects its own styles + element. pointer-events:none so it never blocks clicks. */
(function () {
  const CAT_SVG = `
  <svg viewBox="0 0 200 210" xmlns="http://www.w3.org/2000/svg">
    <!-- tail -->
    <path class="cat-tail" d="M168 150 q40 -6 34 -44 q-3 -20 -20 -22 q14 8 12 24 q-3 26 -30 30 z" fill="#9C55E0"/>
    <!-- ears -->
    <polygon points="44,72 66,16 98,74" fill="#8B3FD4"/>
    <polygon points="156,72 134,16 102,74" fill="#8B3FD4"/>
    <polygon points="55,66 70,32 88,68" fill="#C9A3EE"/>
    <polygon points="145,66 130,32 112,68" fill="#C9A3EE"/>
    <!-- head -->
    <ellipse cx="100" cy="116" rx="72" ry="64" fill="#8B3FD4"/>
    <ellipse cx="100" cy="128" rx="52" ry="46" fill="#9C55E0"/>
    <!-- eyes -->
    <g class="cat-eyes">
      <ellipse cx="74" cy="110" rx="15" ry="19" fill="#fff"/>
      <ellipse cx="126" cy="110" rx="15" ry="19" fill="#fff"/>
      <circle class="cat-pupil" cx="74" cy="112" r="8.5" fill="#2D134D"/>
      <circle class="cat-pupil" cx="126" cy="112" r="8.5" fill="#2D134D"/>
      <circle cx="71" cy="108" r="3" fill="#fff"/>
      <circle cx="123" cy="108" r="3" fill="#fff"/>
    </g>
    <!-- blush -->
    <ellipse cx="58" cy="138" rx="11" ry="7" fill="#E5B8FF" opacity=".6"/>
    <ellipse cx="142" cy="138" rx="11" ry="7" fill="#E5B8FF" opacity=".6"/>
    <!-- nose + mouth -->
    <polygon points="100,128 92,135 108,135" fill="#4A1F73"/>
    <path d="M100 135 q-9 12 -19 6 M100 135 q9 12 19 6" stroke="#4A1F73" stroke-width="3" fill="none" stroke-linecap="round"/>
    <!-- whiskers -->
    <g stroke="#C9A3EE" stroke-width="2.4" stroke-linecap="round">
      <path d="M52 124 q-22 -3 -34 2"/><path d="M52 134 q-22 3 -34 10"/>
      <path d="M148 124 q22 -3 34 2"/><path d="M148 134 q22 3 34 10"/>
    </g>
    <!-- paws gripping the edge -->
    <g class="cat-paws">
      <rect x="54" y="168" width="38" height="30" rx="15" fill="#8B3FD4"/>
      <rect x="108" y="168" width="38" height="30" rx="15" fill="#8B3FD4"/>
      <g stroke="#6B2BB0" stroke-width="2.2" stroke-linecap="round">
        <path d="M66 170 v12 M73 170 v13 M80 170 v12"/>
        <path d="M120 170 v12 M127 170 v13 M134 170 v12"/>
      </g>
    </g>
  </svg>`;

  const css = `
  .cat-creature{position:fixed;width:118px;height:124px;z-index:9999;pointer-events:none;
    filter:drop-shadow(0 8px 14px rgba(45,19,77,.28));opacity:0;
    transition:transform .65s cubic-bezier(.34,1.56,.64,1),opacity .3s ease}
  .cat-creature svg{width:100%;height:100%;display:block}
  /* corner anchors + hidden offsets */
  .cat-creature.tl{top:-12px;left:-12px;transform:translate(-128%,-128%) rotate(-10deg)}
  .cat-creature.tr{top:-12px;right:-12px;transform:translate(128%,-128%) rotate(10deg)}
  .cat-creature.bl{bottom:-12px;left:-12px;transform:translate(-128%,128%) rotate(8deg)}
  .cat-creature.br{bottom:-12px;right:-12px;transform:translate(128%,128%) rotate(-8deg)}
  /* revealed */
  .cat-creature.tl.show{opacity:1;transform:translate(-14%,-12%) rotate(-10deg)}
  .cat-creature.tr.show{opacity:1;transform:translate(14%,-12%) rotate(10deg)}
  .cat-creature.bl.show{opacity:1;transform:translate(-14%,12%) rotate(8deg)}
  .cat-creature.br.show{opacity:1;transform:translate(14%,12%) rotate(-8deg)}
  /* idle micro-bob while peeking */
  .cat-creature.show svg{animation:catBob 2.2s ease-in-out infinite}
  @keyframes catBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  /* blink + pupil dart */
  .cat-eyes{animation:catBlink 4.5s infinite;transform-origin:100px 110px}
  @keyframes catBlink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
  .cat-pupil{animation:catLook 5s ease-in-out infinite}
  @keyframes catLook{0%,40%{transform:translateX(0)}50%,70%{transform:translateX(4px)}85%,100%{transform:translateX(-3px)}}
  /* tail wag */
  .cat-tail{transform-origin:168px 150px;animation:catWag 1.6s ease-in-out infinite}
  @keyframes catWag{0%,100%{transform:rotate(0)}50%{transform:rotate(-16deg)}}
  /* jump across the page */
  .cat-creature.jump{opacity:1;bottom:0;transition:none}
  @keyframes catJump{
    0%{transform:translate(0,40px) rotate(0) scale(.9);opacity:0}
    12%{opacity:1}
    50%{transform:translate(46vw,-58vh) rotate(190deg) scale(1.05)}
    88%{opacity:1}
    100%{transform:translate(92vw,30px) rotate(380deg) scale(.9);opacity:0}
  }
  @media (prefers-reduced-motion:reduce){
    .cat-creature.show svg,.cat-eyes,.cat-pupil,.cat-tail{animation:none}
  }`;

  function start() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    const cat = document.createElement('div');
    cat.className = 'cat-creature';
    cat.innerHTML = CAT_SVG;
    document.body.appendChild(cat);

    const corners = ['tl', 'tr', 'bl', 'br'];
    let busy = false;

    function rand(min, max) { return min + Math.random() * (max - min); }

    function peek() {
      busy = true;
      cat.style.left = cat.style.right = cat.style.top = cat.style.bottom = '';
      cat.className = 'cat-creature ' + corners[Math.floor(Math.random() * 4)];
      // force reflow so the transition runs from the hidden state
      void cat.offsetWidth;
      cat.classList.add('show');
      const stay = rand(2200, 4200);
      setTimeout(() => {
        cat.classList.remove('show');           // slide back out
        setTimeout(() => { busy = false; loop(); }, 700);
      }, stay);
    }

    function jump() {
      busy = true;
      cat.className = 'cat-creature';
      cat.style.top = cat.style.right = '';
      cat.style.left = rand(2, 18) + 'vw';
      cat.style.bottom = '0';
      void cat.offsetWidth;
      cat.classList.add('jump');
      cat.style.animation = 'catJump ' + rand(1800, 2400).toFixed(0) + 'ms ease-in-out forwards';
      const onEnd = () => {
        cat.removeEventListener('animationend', onEnd);
        cat.style.animation = '';
        cat.className = 'cat-creature';
        busy = false; loop();
      };
      cat.addEventListener('animationend', onEnd);
    }

    function loop() {
      if (busy) return;
      const wait = rand(5000, 11000);
      setTimeout(() => {
        if (busy) return;
        (Math.random() < 0.28 ? jump : peek)();
      }, wait);
    }

    setTimeout(peek, 2200);   // first appearance shortly after load
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else { start(); }
})();
