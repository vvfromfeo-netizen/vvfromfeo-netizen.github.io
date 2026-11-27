(function () {
  "use strict";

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

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  var caseHeads = document.querySelectorAll(".case__head");
  Array.prototype.forEach.call(caseHeads, function (head) {
    head.addEventListener("click", function () {
      var bodyId = head.getAttribute("aria-controls");
      var body = bodyId ? document.getElementById(bodyId) : null;
      if (!body) return;
      var isOpen = head.getAttribute("aria-expanded") === "true";

      Array.prototype.forEach.call(caseHeads, function (other) {
        if (other === head) return;
        other.setAttribute("aria-expanded", "false");
        var icon = other.querySelector(".case__icon");
        if (icon) icon.textContent = "+";
        var otherId = other.getAttribute("aria-controls");
        var otherBody = otherId ? document.getElementById(otherId) : null;
        if (otherBody) otherBody.style.maxHeight = "0";
      });

      if (isOpen) {
        head.setAttribute("aria-expanded", "false");
        var icon = head.querySelector(".case__icon");
        if (icon) icon.textContent = "+";
        body.style.maxHeight = "0";
      } else {
        head.setAttribute("aria-expanded", "true");
        var icon2 = head.querySelector(".case__icon");
        if (icon2) icon2.textContent = "−";
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });

  window.addEventListener("resize", function () {
    var openHead = document.querySelector('.case__head[aria-expanded="true"]');
    if (openHead) {
      var bodyId = openHead.getAttribute("aria-controls");
      var body = bodyId ? document.getElementById(bodyId) : null;
      if (body) body.style.maxHeight = body.scrollHeight + "px";
    }
  });
})();
