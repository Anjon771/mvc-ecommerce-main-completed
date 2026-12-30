// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Parts slide into the case one after another, and the last step switches the lights on
  const fans = [...document.querySelectorAll(".show .fan")], rgb = [...document.querySelectorAll(".show .rgb")], rf = [...document.querySelectorAll(".show .rgbf")], ram = [...document.querySelectorAll(".ram")], out = (t) => 1 - Math.pow(1 - t, 3), at = (id, x, y) => $(id).setAttribute("transform", `translate(${x} ${y})`);
  function scene(p) {
    const a = out(part(p, 0, 0.1)), b = out(part(p, 0.12, 0.22)), c = out(part(p, 0.52, 0.66)), f = out(part(p, 0.68, 0.76)), on = part(p, 0.8, 0.84);
    at("p0", 0, (1 - a) * -520); at("p1", 0, (1 - b) * -330); at("p3", (1 - c) * 620, 0); at("p4", 0, (1 - f) * 640); ram.forEach((r, i) => r.setAttribute("transform", `translate(0 ${(1 - out(part(p, 0.27 + i * 0.05, 0.34 + i * 0.05))) * -330})`));
    fans.forEach((g, i) => g.setAttribute("transform", `rotate(${on ? (p - 0.8) * 5200 + i * 20 : 0})`)); const h = p * 1500; rgb.forEach((g, i) => { g.style.stroke = on ? `hsl(${h + i * 40} 95% 62%)` : "#2a2456"; }); rf.forEach((g, i) => { g.style.fill = on ? `hsl(${h + i * 34} 95% 62%)` : "#2a2456"; });
    $("msg").textContent = p < 0.8 ? "NO SIGNAL" : p < 0.86 ? "HELLO?" : "HELLO!"; $("msg").style.fill = on ? "#7dffcf" : "#8f86d8"; $("gls").style.opacity = on * 0.05;
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
