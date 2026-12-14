// Fromline site: install links and the From menu demo.
(function () {
  var CWS = "https://chromewebstore.google.com/detail/fromline-send-mail-as-for/aepdleddjmjpbpcafbpccgfpblfcabmm"; // Chrome Web Store listing
  var target = CWS || "https://chromewebstore.google.com/search/Fromline%20Send%20As%20for%20Gmail";
  document.querySelectorAll("[data-install]").forEach(function (a) { a.href = target; a.target = "_blank"; a.rel = "noopener"; });
  var menu = document.getElementById("demo-menu"), from = document.getElementById("demo-from"), tick = document.getElementById("demo-tick");
  if (!menu || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var items = [].slice.call(menu.children), i = 1;
  function step() {
    tick.classList.remove("on");
    menu.classList.add("open");
    var next = (i + 1) % items.length; if (next === 0) next = 1;
    var k = 0, order = [i, next];
    var t = setInterval(function () {
      items.forEach(function (x) { x.classList.remove("hot"); });
      items[order[Math.min(k, 1)]].classList.add("hot");
      if (++k > 2) {
        clearInterval(t);
        from.textContent = items[next].textContent;
        menu.classList.remove("open");
        i = next;
        setTimeout(function () { tick.classList.add("on"); }, 600);
      }
    }, 450);
  }
  setTimeout(step, 1200);
  setInterval(step, 4200);
})();
