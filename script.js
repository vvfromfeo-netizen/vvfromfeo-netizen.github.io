(function () {
  "use strict";

  var root = document.documentElement;
  var supportsObserver = "IntersectionObserver" in window;
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (supportsObserver) root.classList.remove("no-js");
  else root.classList.add("no-observer");

  /* ============ Burger menu ============ */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  }
  function openMenu() {
    if (!nav || !burger) return;
    nav.classList.add("open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Закрыть меню");
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      if (nav.classList.contains("open")) closeMenu();
      else openMenu();
    });
    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(e.target) || burger.contains(e.target)) return;
      closeMenu();
    });
  }

  /* ============ Accordion ============ */
  var caseHeads = Array.prototype.slice.call(document.querySelectorAll(".case__head"));

  function closeCase(head) {
    if (!head) return;
    head.setAttribute("aria-expanded", "false");
    var icon = head.querySelector(".case__icon");
    if (icon) icon.textContent = "+";
    var bodyId = head.getAttribute("aria-controls");
    var body = bodyId ? document.getElementById(bodyId) : null;
    if (body) body.style.maxHeight = "0";
  }
  function openCase(head) {
    if (!head) return;
    head.setAttribute("aria-expanded", "true");
    var icon = head.querySelector(".case__icon");
    if (icon) icon.textContent = "−";
    var bodyId = head.getAttribute("aria-controls");
    var body = bodyId ? document.getElementById(bodyId) : null;
    if (body) body.style.maxHeight = body.scrollHeight + "px";
  }

  caseHeads.forEach(function (head) {
    head.addEventListener("click", function () {
      var isOpen = head.getAttribute("aria-expanded") === "true";
      caseHeads.forEach(function (other) {
        if (other !== head) closeCase(other);
      });
      if (isOpen) closeCase(head);
      else openCase(head);
    });
  });

  document.addEventListener("click", function (e) {
    var openHead = document.querySelector('.case__head[aria-expanded="true"]');
    if (!openHead) return;
    var caseEl = openHead.closest(".case");
    if (caseEl && caseEl.contains(e.target)) return;
    closeCase(openHead);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openHead = document.querySelector('.case__head[aria-expanded="true"]');
    if (openHead) closeCase(openHead);
    closeMenu();
  });

  window.addEventListener("resize", function () {
    var openHead = document.querySelector('.case__head[aria-expanded="true"]');
    if (openHead) {
      var bodyId = openHead.getAttribute("aria-controls");
      var body = bodyId ? document.getElementById(bodyId) : null;
      if (body) body.style.maxHeight = body.scrollHeight + "px";
    }
  });

  /* ============ Career accordion ============ */
  var careerHeads = Array.prototype.slice.call(document.querySelectorAll(".timeline__head"));

  function closeCareer(head) {
    head.setAttribute("aria-expanded", "false");
    var icon = head.querySelector(".timeline__icon");
    if (icon) icon.textContent = "+";
    var bodyId = head.getAttribute("aria-controls");
    var body = bodyId ? document.getElementById(bodyId) : null;
    if (body) body.style.maxHeight = "0";
  }
  function openCareer(head) {
    head.setAttribute("aria-expanded", "true");
    var icon = head.querySelector(".timeline__icon");
    if (icon) icon.textContent = "−";
    var bodyId = head.getAttribute("aria-controls");
    var body = bodyId ? document.getElementById(bodyId) : null;
    if (body) body.style.maxHeight = body.scrollHeight + "px";
  }

  careerHeads.forEach(function (head) {
    head.addEventListener("click", function () {
      if (head.getAttribute("aria-expanded") === "true") closeCareer(head);
      else openCareer(head);
    });
  });

  window.addEventListener("resize", function () {
    careerHeads.forEach(function (head) {
      if (head.getAttribute("aria-expanded") !== "true") return;
      var bodyId = head.getAttribute("aria-controls");
      var body = bodyId ? document.getElementById(bodyId) : null;
      if (body) body.style.maxHeight = body.scrollHeight + "px";
    });
  });

  /* ============ Reveal on scroll (stagger) ============ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  function staggerReveal(section) {
    var items = Array.prototype.slice.call(section.querySelectorAll("[data-reveal]"));
    items.forEach(function (el, i) {
      setTimeout(function () {
        el.classList.add("is-visible");
      }, i * 70);
    });
  }

  if (supportsObserver && !prefersReduced) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var section = entry.target;
        var directReveals = Array.prototype.slice.call(
          section.querySelectorAll(":scope > [data-reveal]")
        );
        if (directReveals.length) {
          directReveals.forEach(function (el, i) {
            setTimeout(function () { el.classList.add("is-visible"); }, i * 70);
          });
        } else {
          staggerReveal(section);
        }
        sectionObserver.unobserve(section);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    document.querySelectorAll("main > section").forEach(function (section) {
      sectionObserver.observe(section);
    });
    revealEls.forEach(function (el) {
      if (!el.closest("main > section")) el.classList.add("is-visible");
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ============ Count-up stats ============ */
  var countEls = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function runCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    if (prefersReduced) {
      el.textContent = prefix + target + suffix;
      return;
    }
    var duration = 800;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var value = Math.round(easeOut(progress) * target);
      el.textContent = prefix + value + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = prefix + target + suffix;
    }
    requestAnimationFrame(step);
  }

  if (countEls.length) {
    if (supportsObserver && !prefersReduced) {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          countObserver.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      countEls.forEach(function (el) { countObserver.observe(el); });
    } else {
      countEls.forEach(runCount);
    }
  }

  /* ============ Sticky header shadow ============ */
  var header = document.getElementById("header");
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 20) header.classList.add("header--scrolled");
    else header.classList.remove("header--scrolled");
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ============ Scroll-spy ============ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var spyTargets = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return null;
      var el = document.getElementById(id.slice(1));
      return el ? { link: link, el: el } : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + id) link.classList.add("is-active");
      else link.classList.remove("is-active");
    });
  }

  if (supportsObserver && spyTargets.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { threshold: 0.3, rootMargin: "-20% 0px -50% 0px" });
    spyTargets.forEach(function (t) { spyObserver.observe(t.el); });
  }

  /* ============ Back-to-top ============ */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.hidden = false;
    function onScrollTop() {
      if (window.scrollY > 600) toTop.classList.add("is-visible");
      else toTop.classList.remove("is-visible");
    }
    window.addEventListener("scroll", onScrollTop, { passive: true });
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      var top = document.getElementById("top");
      if (top) top.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      else window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
    onScrollTop();
  }

  /* ============ Artifacts section toggle ============ */
  var artifactsHead = document.getElementById("artifactsHead");
  var artifactsBody = document.getElementById("artifactsBody");

  function closeArtifacts() {
    if (!artifactsHead || !artifactsBody) return;
    artifactsHead.setAttribute("aria-expanded", "false");
    artifactsHead.querySelector(".case__icon").textContent = "+";
    artifactsBody.style.maxHeight = "0";
  }
  function openArtifacts() {
    if (!artifactsHead || !artifactsBody) return;
    artifactsHead.setAttribute("aria-expanded", "true");
    artifactsHead.querySelector(".case__icon").textContent = "−";
    artifactsBody.style.maxHeight = artifactsBody.scrollHeight + "px";
  }

  if (artifactsHead && artifactsBody) {
    artifactsHead.addEventListener("click", function () {
      if (artifactsHead.getAttribute("aria-expanded") === "true") closeArtifacts();
      else openArtifacts();
    });
    window.addEventListener("resize", function () {
      if (artifactsHead.getAttribute("aria-expanded") === "true") {
        artifactsBody.style.maxHeight = artifactsBody.scrollHeight + "px";
      }
    });
  }

  /* "Все артефакты" button: scroll to and expand the section */
  var casesArtifactsBtn = document.querySelector(".cases__artifacts-btn");
  if (casesArtifactsBtn) {
    casesArtifactsBtn.addEventListener("click", function () {
      openArtifacts();
    });
  }

  /* Hero "Артефакты" button: expand the section before the anchor jump */
  var heroArtifactsBtn = document.querySelector(".hero__artifacts");
  if (heroArtifactsBtn) {
    heroArtifactsBtn.addEventListener("click", function () {
      openArtifacts();
    });
  }

  /* Direct link to #artifacts (e.g. back from the PDF viewer): open the section */
  if (window.location.hash === "#artifacts") {
    window.requestAnimationFrame(function () {
      openArtifacts();
    });
  }

  /* ============ Artifacts filter ============ */
  var artifactsGrid = document.getElementById("artifactsGrid");
  var artifactsSearch = document.getElementById("artifactsSearch");
  var artifactsTags = document.getElementById("artifactsTags");
  var artifactsCount = document.getElementById("artifactsCount");
  var artifactsEmpty = document.getElementById("artifactsEmpty");

  if (artifactsGrid) {
    var allArtifacts = [];
    var allTags = {};
    var activeTag = null;

    Array.prototype.forEach.call(document.querySelectorAll(".case"), function (caseEl) {
      var caseTitle = caseEl.querySelector(".case__title");
      var caseName = caseTitle ? caseTitle.textContent : "";
      var caseTags = [];
      Array.prototype.forEach.call(caseEl.querySelectorAll(".tags--inline .tag"), function (t) {
        caseTags.push(t.textContent);
      });
      Array.prototype.forEach.call(caseEl.querySelectorAll(".artifact-link"), function (link) {
        var name = link.textContent.trim();
        var href = link.getAttribute("href");
        var tagAttr = link.getAttribute("data-tags");
        var tags = tagAttr
          ? tagAttr.split("|").map(function (tag) { return tag.trim(); }).filter(Boolean)
          : caseTags.slice();
        allArtifacts.push({
          name: name,
          href: href,
          caseName: caseName,
          tags: tags,
          el: link
        });
        tags.forEach(function (tag) {
          if (!allTags[tag]) allTags[tag] = 0;
          allTags[tag]++;
        });
      });
    });

    var tagKeys = Object.keys(allTags).sort();

    function renderTags() {
      if (!artifactsTags) return;
      artifactsTags.innerHTML = "";
      var allBtn = document.createElement("button");
      allBtn.className = "filter-tag is-active";
      allBtn.textContent = "Все";
      allBtn.setAttribute("data-tag", "");
      allBtn.addEventListener("click", function () {
        activeTag = null;
        updateActiveTag(this);
        renderGrid();
      });
      artifactsTags.appendChild(allBtn);
      tagKeys.forEach(function (tag) {
        var btn = document.createElement("button");
        btn.className = "filter-tag";
        btn.textContent = tag + " (" + allTags[tag] + ")";
        btn.setAttribute("data-tag", tag);
        btn.addEventListener("click", function () {
          activeTag = tag;
          updateActiveTag(btn);
          renderGrid();
        });
        artifactsTags.appendChild(btn);
      });
    }

    function updateActiveTag(clickedBtn) {
      Array.prototype.forEach.call(artifactsTags.querySelectorAll(".filter-tag"), function (b) {
        b.classList.remove("is-active");
      });
      clickedBtn.classList.add("is-active");
    }

    function renderGrid() {
      if (!artifactsGrid) return;
      var query = artifactsSearch ? artifactsSearch.value.toLowerCase().trim() : "";
      var filtered = allArtifacts.filter(function (a) {
        var matchesTag = !activeTag || a.tags.indexOf(activeTag) !== -1;
        var matchesQuery = !query || a.name.toLowerCase().indexOf(query) !== -1 || a.caseName.toLowerCase().indexOf(query) !== -1;
        return matchesTag && matchesQuery;
      });

      artifactsGrid.innerHTML = "";
      filtered.forEach(function (a) {
        var card = document.createElement("a");
        card.className = "artifact-card";
        card.href = a.href;
        if (a.href && a.href.indexOf("http") === 0) {
          card.target = "_blank";
          card.rel = "noopener";
        } else {
          card.target = "_blank";
          card.rel = "noopener";
        }
        var tagsHtml = a.tags.map(function (t) {
          return '<span class="artifact-card__tag">' + t + "</span>";
        }).join("");
        card.innerHTML =
          '<div class="artifact-card__name">' + a.name + "</div>" +
          '<div class="artifact-card__case">' + a.caseName + "</div>" +
          '<div class="artifact-card__tags">' + tagsHtml + "</div>";
        artifactsGrid.appendChild(card);
      });

      if (artifactsCount) {
        artifactsCount.textContent = "Найдено: " + filtered.length;
      }
      if (artifactsEmpty) {
        artifactsEmpty.hidden = filtered.length > 0;
      }
    }

    if (artifactsSearch) {
      artifactsSearch.addEventListener("input", renderGrid);
    }

    renderTags();
    renderGrid();
  }

  /* ============ Copy email ============ */
  var emailLink = document.querySelector('a[href^="mailto:v.v.fromfeo@gmail.com"]');
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast() {
    if (!toast) return;
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add("is-visible"); });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2000);
  }

  if (emailLink) {
    emailLink.addEventListener("click", function (e) {
      e.preventDefault();
      var email = "v.v.fromfeo@gmail.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showToast).catch(function () {
          window.location.href = "mailto:" + email;
        });
      } else {
        window.location.href = "mailto:" + email;
      }
    });
  }
})();
