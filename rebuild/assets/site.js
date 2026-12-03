document.addEventListener("DOMContentLoaded", () => {
  const page = document.querySelector("[data-rebuild-page]");
  const root = page?.dataset.root || ".";
  const active = location.pathname.endsWith("/") ? "index.html" : location.pathname.split("/").slice(root === ".." ? -2 : -1).join("/");
  const navItems = [
    ["Home", "index.html"],
    ["Services", "services.html"],
    ["How We Work", "how-we-work.html"],
    ["Private Equity", "private-equity.html"],
    ["Contact", "contact.html"]
  ];
  const home = location.protocol === "file:" ? `${root}/index.html` : "/";
  const link = (label, path) => `<a href="${path === "index.html" ? home : root + "/" + path}"${active === path ? ' aria-current="page"' : ""}>${label}</a>`;
  const nav = navItems.map(([label, path], i) => {
    const slug = path.replace(/\.html$/, "");
    const href = location.protocol === "file:" ? root + "/" + path : (slug === "index" ? "/" : "/" + slug);
    return `<a href="${href}"${active === path || active === slug ? ' aria-current="page"' : ""}><small aria-hidden="true">0${i + 1}</small><span>${label}</span><span class="nav-arrow" aria-hidden="true"><b aria-hidden="true" class="ui-arrow ui-arrow--left"></b></span></a>`;
  }).join("");
  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");

  if (header) {
    header.innerHTML = `
      <div class="wrap header-inner">
        <a class="brand" href="${root}/index.html" aria-label="TEQQI Consulting home"><img class="teqqi-logo" src="${root}/assets/images/logo.png" alt=""></a>
        <button class="nav-trigger" type="button" aria-label="Open navigation menu"><span></span><span></span><span></span></button>
      </div>`;
  }

  if (footer) {
    footer.innerHTML = `
      <div class="wrap">
        <div class="footer-grid">
          <div><h2>Improve the workflows that drive operating cost.</h2><p>TEQQI helps private equity firms and portfolio companies turn practical AI opportunities into measurable operational improvement.</p><a class="text-link" href="/contact#contact-form">Book a Discovery Call <span aria-hidden="true"><b aria-hidden="true" class="ui-arrow"></b></span></a></div>
          <div><h2>Explore</h2>${link("Services", "services.html")}${link("How We Work", "how-we-work.html")}${link("AI Workflow Pilot", "ai-workflow-pilot.html")}${link("Private Equity", "private-equity.html")}</div>
          <div><h2>Company</h2>${link("Insights", "insights.html")}${link("About", "about.html")}${link("Contact", "contact.html")}</div>
          <div><h2>Contact</h2><a href="mailto:info@byteqqi.com">info@byteqqi.com</a><a href="https://www.linkedin.com" rel="noreferrer">LinkedIn</a></div>
        </div>
        <div class="footer-wordmark" aria-hidden="true"><img class="teqqi-logo" src="${root}/assets/images/logo.png" alt=""></div>
        <div class="footer-base"><span>© <span data-year></span> TEQQI Consulting. All rights reserved.</span><a href="${root}/privacy.html">Privacy policy</a></div>
      </div>`;
    footer.querySelector("[data-year]").textContent = new Date().getFullYear();
  }

  const button = document.querySelector(".nav-trigger");
  if (!button) return;
  const menu = document.createElement("dialog");
  menu.id = "rebuild-menu";
  menu.setAttribute("aria-label", "Site menu");
  menu.innerHTML = `
    <div class="nav-bar"><img class="teqqi-logo" src="${root}/assets/images/logo.png" alt="TEQQI">
      <button type="button" class="nav-close" aria-label="Close menu" autofocus></button></div>
    <nav class="nav-groups" aria-label="Site navigation">
      <h2>Menu</h2><div>${nav}</div>
    </nav>`;
  document.body.append(menu);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", menu.id);
  button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", () => {
    menu.showModal();
    menu.scrollTop = 0;
    button.setAttribute("aria-expanded", "true");
  });
  let exiting = false;
  async function dismissMenu(destination) {
    if (!menu.open || exiting) return;
    exiting = true;
    let exit;
    if (menu.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      exit = menu.animate(
        [{ transform: getComputedStyle(menu).transform }, { transform: "translateX(100%)" }],
        { duration: 420, easing: "cubic-bezier(.45,0,.25,1)", fill: "forwards" }
      );
      try { await exit.finished; } catch { /* The page may have been left mid-exit. */ }
    }
    const shouldNavigate = menu.open && destination;
    if (menu.open) menu.close();
    exit?.cancel();
    exiting = false;
    if (shouldNavigate) location.assign(destination);
  }
  menu.querySelector(".nav-close").addEventListener("click", () => dismissMenu());
  menu.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || (link.target && link.target !== "_self")) return;
    event.preventDefault();
    dismissMenu(link.href);
  });
  menu.addEventListener("cancel", event => { event.preventDefault(); dismissMenu(); });
  menu.addEventListener("close", () => {
    button.setAttribute("aria-expanded", "false");
    button.focus({preventScroll: true});
  });
  window.addEventListener("pagehide", () => { if (menu.open) menu.close(); });
});
