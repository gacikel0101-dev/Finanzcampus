// Behaviour of the static HTML export (replaces React there).
(() => {
  const header = document.querySelector("header");
  const toggle = document.querySelector("[aria-controls=mobile-menu]");
  const solid = ["border-white/8", "bg-ink/75", "py-3", "backdrop-blur-xl"];
  const clear = ["border-transparent", "py-5"];
  const menuIcon = toggle.innerHTML;
  const closeIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  // Mobile menu, built from the desktop navigation
  const menu = document.createElement("nav");
  menu.id = "mobile-menu";
  menu.hidden = true;
  menu.setAttribute("aria-label", "Mobile Navigation");
  menu.className = "overflow-hidden xl:hidden";
  const list = document.createElement("ul");
  list.className = "mx-auto flex max-w-7xl flex-col px-5 pt-6 pb-8 sm:px-8";
  const addLink = (href, label, itemClass, linkClass, current) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    item.className = itemClass;
    link.href = href;
    link.textContent = label;
    link.className = linkClass;
    if (current) link.setAttribute("aria-current", "page");
    item.append(link);
    list.append(item);
  };
  for (const a of header.querySelectorAll("nav a")) {
    addLink(
      a.getAttribute("href"),
      a.textContent,
      "",
      "flex items-center justify-between border-b border-white/8 py-4 font-serif text-3xl text-white transition-colors hover:text-gold-light aria-[current=page]:text-gold-light",
      a.hasAttribute("aria-current"),
    );
  }
  addLink(
    "kontakt.html",
    "Jetzt Kontakt aufnehmen",
    "mt-8",
    "flex w-full items-center justify-center rounded-full bg-gold px-7 py-4 text-sm font-semibold text-ink",
  );
  menu.append(list);
  header.append(menu);

  const updateHeader = () => {
    const isSolid = window.scrollY > 24 || !menu.hidden;
    solid.forEach((c) => header.classList.toggle(c, isSolid));
    clear.forEach((c) => header.classList.toggle(c, !isSolid));
  };
  const setMenu = (open) => {
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    toggle.innerHTML = open ? closeIcon : menuIcon;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    updateHeader();
  };
  toggle.addEventListener("click", () => setMenu(menu.hidden));
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || menu.hidden) return;
    setMenu(false);
    toggle.focus();
  });
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("pageshow", () => setMenu(false));

  // Scroll reveal
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.visible = "true";
        observer.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -10% 0px" },
  );
  document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));

  // Contact form: without a server the visitor's own e-mail program sends the message
  const form = document.querySelector("form[data-mailto]");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const body = [
      `Name: ${data.get("name")}`,
      `E-Mail: ${data.get("email")}`,
      `Telefon: ${data.get("phone") || "–"}`,
      `Anliegen: ${data.get("topic")}`,
      "",
      data.get("message"),
    ].join("\r\n");
    const subject = `Kontaktanfrage: ${data.get("topic")} – ${data.get("name")}`;
    window.location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
