/* ==========================================================================
   CCL / Discern Explorer Documentation — Interactive Enhancements
   - Theme toggle (light/dark, persisted in localStorage)
   - Copy-to-clipboard buttons on all code blocks
   - Lightweight CCL syntax highlighting
   - Auto-generated "On this page" table of contents
   ========================================================================== */

(function () {
  "use strict";

  // 1. Theme initialization & toggle
  const THEME_KEY = "ccl-docs-theme";
  const root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  document.addEventListener("DOMContentLoaded", function () {
    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      applyTheme(root.getAttribute("data-theme") || "light");
      toggleBtn.addEventListener("click", function () {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    }

    initCodeBlocks();
    initToc();
  });

  // 2. Lightweight CCL Syntax Highlighter
  const CCL_KEYWORDS = new Set([
    "SELECT", "FROM", "WHERE", "PLAN", "JOIN", "ORDER", "BY", "GROUP", "HAVING",
    "INTO", "WITH", "HEAD", "DETAIL", "FOOT", "REPORT", "PAGE", "END", "GO",
    "CREATE", "DROP", "PROGRAM", "RECORD", "FREE", "DECLARE", "SET", "CALL",
    "IF", "ELSE", "ELSEIF", "ENDIF", "FOR", "ENDFOR", "WHILE", "ENDWHILE",
    "CASE", "OF", "ENDCASE", "SUBROUTINE", "RETURN", "EXECUTE", "INCLUDE",
    "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE", "IS", "NULL", "AS", "DISTINCT",
    "DESC", "ASC", "UNION", "ALL", "EXISTS", "OUTERJOIN", "DONTWHERE",
    "UPDATE", "INSERT", "DELETE", "VALUES", "COMMIT", "ROLLBACK",
    "DEFINE", "PRIVATE", "PUBLIC", "PROTECT", "CONSTANT", "NOCONSTANT",
    "PERSIST", "PERSISTSCRIPT", "PROMPT", "ACCEPT", "COL", "ROW", "FILL",
    "COUNT", "SUM", "AVG", "MIN", "MAX", "MOD", "TRUE", "FALSE",
    "NOCOUNTER", "SEPARATOR", "FORMAT", "MAXREC", "MAXQUAL", "TIME", "NOHEADING",
    "SKIPREPORT", "NOFORMFEED", "CHECK", "DIO", "LANDSCAPE", "PORTRAIT"
  ]);

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightCCL(code) {
    // Tokenize comments, strings, identifiers/keywords, and numbers in a single pass
    const tokenRe = /(\/\*[\s\S]*?\*\/|;[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?(?:[Ww])?\b)/g;
    let out = "";
    let last = 0;
    let match;

    while ((match = tokenRe.exec(code)) !== null) {
      if (match.index > last) {
        out += escapeHtml(code.slice(last, match.index));
      }
      const tok = match[0];
      const escaped = escapeHtml(tok);

      if (tok.startsWith("/*") || tok.startsWith(";")) {
        out += '<span class="tok-cmt">' + escaped + "</span>";
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        out += '<span class="tok-str">' + escaped + "</span>";
      } else if (/^\d/.test(tok)) {
        out += '<span class="tok-num">' + escaped + "</span>";
      } else {
        const nextChar = code.charAt(tokenRe.lastIndex);
        if (nextChar === "(") {
          out += '<span class="tok-fn">' + escaped + "</span>";
        } else if (CCL_KEYWORDS.has(tok.toUpperCase())) {
          out += '<span class="tok-kw">' + escaped + "</span>";
        } else {
          out += escaped;
        }
      }
      last = tokenRe.lastIndex;
    }

    if (last < code.length) {
      out += escapeHtml(code.slice(last));
    }
    return out;
  }

  // 3. Wire up code block headers, copy buttons, and syntax highlighting
  function initCodeBlocks() {
    const blocks = document.querySelectorAll(".code-block");
    blocks.forEach(function (block) {
      const codeEl = block.querySelector("pre > code");
      if (!codeEl) return;

      const rawText = codeEl.textContent;

      // Apply CCL syntax highlighting
      if (codeEl.classList.contains("language-ccl")) {
        codeEl.innerHTML = highlightCCL(rawText);
      }

      // Add header with Copy button if not already present
      if (!block.querySelector(".code-block-header")) {
        const header = document.createElement("div");
        header.className = "code-block-header";

        const lang = document.createElement("span");
        lang.className = "code-block-lang";
        lang.textContent = block.getAttribute("data-lang") || "CCL";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "code-copy-btn";
        copyBtn.textContent = "Copy";

        copyBtn.addEventListener("click", function () {
          copyToClipboard(rawText, copyBtn);
        });

        header.appendChild(lang);
        header.appendChild(copyBtn);
        block.insertBefore(header, block.firstChild);
      }
    });
  }

  function copyToClipboard(text, btn) {
    function markCopied() {
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = "Copy";
        btn.classList.remove("copied");
      }, 1800);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onDone();
    } catch (_) {
      // ignore
    }
    document.body.removeChild(ta);
  }

  // 4. Auto-generate "On this page" TOC when there are 2+ H2 headings
  function initToc() {
    const content = document.querySelector(".doc-content");
    if (!content) return;
    const headings = Array.from(content.querySelectorAll("h2"));
    if (headings.length < 2) return;

    const toc = document.createElement("nav");
    toc.className = "doc-toc";
    toc.setAttribute("aria-label", "On this page");

    const title = document.createElement("div");
    title.className = "doc-toc-title";
    title.textContent = "On this page";
    toc.appendChild(title);

    const ul = document.createElement("ul");
    headings.forEach(function (h, idx) {
      if (!h.id) {
        const slug = h.textContent
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        h.id = slug || "section-" + (idx + 1);
      }
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      ul.appendChild(li);
    });

    toc.appendChild(ul);
    content.insertBefore(toc, content.firstChild);
  }
})();
