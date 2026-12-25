(function () {
  var EMAIL = "inventorfiyin.2022@gmail.com";
  var btns = document.querySelectorAll(".filters button");
  var cards = document.querySelectorAll(".project");
  var countEl = document.getElementById("projectCount");
  var progressEl = document.getElementById("scrollProgress");

  // Apple-style top scroll progress bar
  if (progressEl) {
    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
      progressEl.style.width = pct.toFixed(2) + "%";
    }, { passive: true });
  }

  // Linear-style mouse spotlight on project cards
  cards.forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  function updateCount(visible, total) {
    if (countEl) {
      countEl.textContent = "Showing " + visible + " of " + total;
    }
  }

  updateCount(cards.length, cards.length);

  var groups = document.querySelectorAll(".proj-group");

  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filter");
      var visible = 0;
      btns.forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      cards.forEach(function (c) {
        var show = f === "All" || c.getAttribute("data-cat").split("|").indexOf(f) > -1;
        c.hidden = !show;
        if (show) {
          visible += 1;
          c.classList.add("is-visible");
        }
      });
      groups.forEach(function (g) {
        var hasVisible = g.querySelectorAll(".project:not([hidden])").length > 0;
        g.hidden = !hasVisible;
      });
      updateCount(visible, cards.length);
    });
  });

  // Apple-style scroll reveal
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Contact form delivery. Paste your form service details here.
  //   Formspree:  endpoint "https://formspree.io/f/YOUR_FORM_ID", accessKey ""
  //   Web3Forms:  endpoint "https://api.web3forms.com/submit", accessKey "YOUR_PUBLIC_ACCESS_KEY"
  // While endpoint is empty, the form falls back to opening the visitor's email app.
  var FORM = {
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "82de51bc-f78a-42fc-bee2-d4c1796e4aa9"
  };

  var form = document.getElementById("cf");
  var status = document.getElementById("cs");
  if (form && status) {
    var sendBtn = form.querySelector("button[type=submit]");

    function setStatus(text, ok) {
      status.textContent = text;
      status.className = "meta" + (ok ? " ok" : "");
    }
    function mailtoFallback(n, m, g) {
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Portfolio message from " + n) + "&body=" + encodeURIComponent(g + "\n\nReply to: " + m);
    }
    function failed() {
      status.className = "meta";
      status.textContent = "The message could not be sent. Email me directly at ";
      var a = document.createElement("a");
      a.href = "mailto:" + EMAIL;
      a.textContent = EMAIL;
      status.appendChild(a);
      status.appendChild(document.createTextNode("."));
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = document.getElementById("cn").value.trim();
      var m = document.getElementById("ce").value.trim();
      var g = document.getElementById("cm").value.trim();
      var en = n.length < 2 ? "Enter your name." : "";
      var ee = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m) ? "" : "Enter a valid email address, like name@example.com.";
      var em = g.length < 20 ? "Write at least 20 characters so I know what you need." : "";
      document.getElementById("en").textContent = en;
      document.getElementById("ee").textContent = ee;
      document.getElementById("em").textContent = em;
      if (en || ee || em) return;

      if (document.getElementById("cw").value) {
        setStatus("Message sent. I will reply to " + m + ".", true);
        return;
      }

      if (!FORM.endpoint) {
        setStatus("Your email app should open with the message filled in. If it does not, write to " + EMAIL + ".", false);
        mailtoFallback(n, m, g);
        return;
      }

      var payload = { name: n, email: m, message: g, subject: "Portfolio message from " + n };
      if (FORM.accessKey) payload.access_key = FORM.accessKey;

      sendBtn.disabled = true;
      sendBtn.textContent = "Sending";
      setStatus("Sending your message.", false);

      fetch(FORM.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return r.ok && d.success !== false && !d.error; });
      }).then(function (ok) {
        if (ok) { form.reset(); setStatus("Message sent. I will reply to " + m + ".", true); }
        else failed();
      }).catch(failed).then(function () {
        sendBtn.disabled = false;
        sendBtn.textContent = "Send message";
      });
    });
  }

  var out = document.getElementById("tout");
  var inp = document.getElementById("tin");
  var tf = document.getElementById("tf");
  if (out && inp && tf) {
    function print(s, cls) {
      var d = document.createElement("div");
      if (cls) d.className = cls;
      d.textContent = s;
      out.appendChild(d);
      out.scrollTop = out.scrollHeight;
    }
    function list(sel) {
      return Array.prototype.map.call(document.querySelectorAll(sel), function (x) { return x.textContent; });
    }
    var cmds = {
      help: function () { return "Commands: help, about, skills, projects, resume, contact, links, clear"; },
      about: function () { return "Akinyemi Fiyinfoluwa. B.Eng. EEE at Covenant University (2023-2028). Seeking Summer 2027 internships in Embedded Systems, Automotive & IoT."; },
      skills: function () {
        return Array.prototype.map.call(document.querySelectorAll(".skills > div"), function (d) {
          return d.querySelector("h3").textContent + ": " + Array.prototype.map.call(d.querySelectorAll("li"), function (l) { return l.textContent; }).join(", ");
        }).join("\n");
      },
      projects: function () { return list(".project h3").join("\n"); },
      resume: function () { window.open("assets/resume/resume2.pdf", "_blank", "noopener"); return "Opening CV (assets/resume/resume2.pdf)..."; },
      contact: function () { return "Email: " + EMAIL + "\nLinkedIn: https://www.linkedin.com/in/fiyinfoluwa2007/"; },
      links: function () { return "GitHub: https://github.com/inventorfiyin/\nLinkedIn: https://www.linkedin.com/in/fiyinfoluwa2007/\nInstagram: https://www.instagram.com/_.fiyin.ak._/"; }
    };
    print("Type help to list commands.");
    print("Welcome. I am Akinyemi Fiyinfoluwa — Embedded Systems, Automotive & Software Engineer.");
    print("Try: about, skills, projects, resume, links");
    tf.addEventListener("submit", function (e) {
      e.preventDefault();
      var c = inp.value.trim().toLowerCase();
      inp.value = "";
      if (!c) return;
      if (c === "clear") { out.innerHTML = ""; return; }
      print("$ " + c, "c");
      print(Object.prototype.hasOwnProperty.call(cmds, c) ? cmds[c]() : "command not found: " + c + ". Type help.");
    });
  }

  // Toast helper & one-click email copy
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  }

  var copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () {
          showToast("Copied " + EMAIL);
        });
      } else {
        showToast(EMAIL);
      }
    });
  }

  // Linear-style Cmd+K Command Palette
  var cmdkBtn = document.getElementById("cmdkBtn");
  var cmdkBackdrop = document.getElementById("cmdkBackdrop");
  var cmdkInput = document.getElementById("cmdkInput");
  var cmdkList = document.getElementById("cmdkList");
  if (cmdkBackdrop && cmdkInput && cmdkList) {
    var items = Array.prototype.slice.call(cmdkList.querySelectorAll(".cmdk-item"));

    function openCmdk() {
      cmdkBackdrop.classList.add("open");
      cmdkInput.value = "";
      items.forEach(function (it) { it.hidden = false; });
      setTimeout(function () { cmdkInput.focus(); }, 30);
    }
    function closeCmdk() {
      cmdkBackdrop.classList.remove("open");
    }

    if (cmdkBtn) {
      cmdkBtn.addEventListener("click", openCmdk);
    }
    cmdkBackdrop.addEventListener("click", function (e) {
      if (e.target === cmdkBackdrop) closeCmdk();
    });
    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdkBackdrop.classList.contains("open")) closeCmdk();
        else openCmdk();
      } else if (e.key === "Escape" && cmdkBackdrop.classList.contains("open")) {
        closeCmdk();
      }
    });
    cmdkInput.addEventListener("input", function () {
      var q = cmdkInput.value.trim().toLowerCase();
      items.forEach(function (it) {
        it.hidden = q && it.textContent.toLowerCase().indexOf(q) === -1;
      });
    });
    items.forEach(function (it) {
      it.addEventListener("click", function () {
        if (it.getAttribute("data-action") === "copy-email") {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(EMAIL).then(function () {
              showToast("Copied " + EMAIL);
            });
          } else {
            showToast(EMAIL);
          }
        }
        closeCmdk();
      });
    });
  }
})();
