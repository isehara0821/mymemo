/* ==========================================================================
   Team Roster Interactive Renderer
   ========================================================================== */
(function () {
  const data = window.TEAM_DATA;
  if (!data) return;

  const FLAG_MAP = {
    "イングランド": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "スコットランド": "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
    "ウェールズ": "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
    "北アイルランド": "🇬🇧",
    "アイルランド": "🇮🇪",
    "イタリア": "🇮🇹",
    "フランス": "🇫🇷",
    "スペイン": "🇪🇸",
    "ドイツ": "🇩🇪",
    "オランダ": "🇳🇱",
    "ポルトガル": "🇵🇹",
    "ベルギー": "🇧🇪",
    "スイス": "🇨🇭",
    "オーストリア": "🇦🇹",
    "スウェーデン": "🇸🇪",
    "デンマーク": "🇩🇰",
    "ノルウェー": "🇳🇴",
    "フィンランド": "🇫🇮",
    "アイスランド": "🇮🇸",
    "ポーランド": "🇵🇱",
    "チェコ": "🇨🇿",
    "クロアチア": "🇭🇷",
    "セルビア": "🇷🇸",
    "ボスニア・ヘルツェゴビナ": "🇧🇦",
    "スロバキア": "🇸🇰",
    "ハンガリー": "🇭🇺",
    "ルーマニア": "🇷🇴",
    "ブルガリア": "🇧🇬",
    "ギリシャ": "🇬🇷",
    "トルコ": "🇹🇷",
    "ウクライナ": "🇺🇦",
    "ロシア": "🇷🇺",
    "エストニア": "🇪🇪",
    "ラトビア": "🇱🇻",
    "リトアニア": "🇱🇹",
    "ジョージア": "🇬🇪",
    "アルバニア": "🇦🇱",
    "モンテネグロ": "🇲🇪",
    "北マケドニア": "🇲🇰",
    "ブラジル": "🇧🇷",
    "アルゼンチン": "🇦🇷",
    "ウルグアイ": "🇺🇾",
    "コロンビア": "🇨🇴",
    "チリ": "🇨🇱",
    "エクアドル": "🇪🇨",
    "パラグアイ": "🇵🇾",
    "ベネズエラ": "🇻🇪",
    "メキシコ": "🇲🇽",
    "アメリカ": "🇺🇸",
    "カナダ": "🇨🇦",
    "コスタリカ": "🇨🇷",
    "ジャマイカ": "🇯🇲",
    "日本": "🇯🇵",
    "韓国": "🇰🇷",
    "中国": "🇨🇳",
    "オーストラリア": "🇦🇺",
    "ナイジェリア": "🇳🇬",
    "ガーナ": "🇬🇭",
    "コートジボワール": "🇨🇮",
    "セネガル": "🇸🇳",
    "カメルーン": "🇨🇲",
    "エジプト": "🇪🇬",
    "モロッコ": "🇲🇦",
    "アルジェリア": "🇩🇿",
    "マリ": "🇲🇱",
    "ギニア": "🇬🇳",
    "ガボン": "🇬🇦",
    "トーゴ": "🇹🇬",
    "コンゴ民主共和国": "🇨🇩",
    "イスラエル": "🇮🇱"
  };

  function toFullYear(yy) {
    const n = parseInt(yy, 10);
    return n >= 90 ? 1900 + n : 2000 + n;
  }

  function parseStints(yearsStr) {
    const stints = [];
    const regex = /(\d{2})年～(\d{2})年/g;
    let m;
    while ((m = regex.exec(yearsStr)) !== null) {
      stints.push({ start: toFullYear(m[1]), end: toFullYear(m[2]) });
    }
    return stints;
  }

  function getPrimaryFlag(natStr) {
    const first = natStr.split("/")[0].trim();
    return FLAG_MAP[first] || "🌍";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Ratings persistence (localStorage)
  const STORAGE_KEY = "mymemo_football_ratings_v1";
  let ratingsMap = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) ratingsMap = JSON.parse(raw) || {};
  } catch (_) {
    ratingsMap = {};
  }

  function saveRatings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ratingsMap));
    } catch (_) {}
  }

  function getPlayerKey(p) {
    return `${data.id}::${p.pos}::${p.en || p.ja}::${p.years}`;
  }

  function getRating(playerKey) {
    const v = Number(ratingsMap[playerKey]);
    return v >= 1 && v <= 5 ? v : 0;
  }

  function setRating(playerKey, value) {
    const current = getRating(playerKey);
    if (current === value) {
      delete ratingsMap[playerKey];
    } else {
      ratingsMap[playerKey] = value;
    }
    saveRatings();
  }

  function renderStarControl(playerKey, rating) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
      const filled = i <= rating ? "is-filled" : "";
      stars += `<button type="button" class="star-btn ${filled}" data-rate-key="${escapeHtml(playerKey)}" data-rate-val="${i}" aria-label="${i}つ星で評価" aria-pressed="${rating === i}">★</button>`;
    }
    const scoreText = rating > 0 ? `${rating}/5` : "—";
    return `<div class="star-rating" role="group" aria-label="5段階評価">${stars}<span class="rating-score">${scoreText}</span></div>`;
  }

  // Enrich players with parsed metadata
  const players = data.players.map((p, idx) => {
    const stints = parseStints(p.years);
    const minStart = stints.length ? Math.min(...stints.map((s) => s.start)) : 9999;
    const maxEnd = stints.length ? Math.max(...stints.map((s) => s.end)) : 0;
    const isActive2627 = maxEnd >= 2027;
    const natParts = p.nat.split("/").map((s) => s.trim()).filter(Boolean);
    return {
      ...p,
      idx,
      key: getPlayerKey(p),
      stints,
      minStart,
      maxEnd,
      isActive2627,
      natParts,
      flag: getPrimaryFlag(p.nat),
      displayName: p.ja || p.en,
      searchBlob: `${p.ja} ${p.en} ${p.nat} ${p.years} ${p.pos}`.toLowerCase()
    };
  });

  // State (default to compact table view on mobile screens)
  const isMobileViewport = () => window.innerWidth <= 768;
  let userPickedView = false;
  const state = {
    pos: "ALL",
    q: "",
    nat: "ALL",
    era: "ALL",
    rating: "ALL",
    sort: "default",
    view: isMobileViewport() ? "list" : "card"
  };

  // Read initial ?q= param if navigated from cross-club search
  try {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q");
    if (qParam) state.q = qParam;
  } catch (_) {}

  // DOM refs
  const posBarEl = document.getElementById("pos-filter-bar");
  const searchInputEl = document.getElementById("search-input");
  const natSelectEl = document.getElementById("nat-select");
  const eraSelectEl = document.getElementById("era-select");
  const ratingSelectEl = document.getElementById("rating-select");
  const sortSelectEl = document.getElementById("sort-select");
  const viewCardBtn = document.getElementById("view-card-btn");
  const viewListBtn = document.getElementById("view-list-btn");
  const resultCountEl = document.getElementById("result-count");
  const resetBtn = document.getElementById("reset-btn");
  const rosterContainer = document.getElementById("roster-container");

  // Populate hero metadata
  document.getElementById("team-name-ja").textContent = data.nameJa;
  document.getElementById("team-name-en").textContent = `${data.nameEn} ・ ${data.league} (${data.period})`;
  document.getElementById("team-tagline").textContent = data.tagline;

  // Build position filter pills
  const posItems = [
    { key: "ALL", label: "すべて", count: data.total },
    { key: "GK", label: "GK", count: data.counts.GK },
    { key: "DF", label: "DF", count: data.counts.DF },
    { key: "MF", label: "MF", count: data.counts.MF },
    { key: "FW", label: "FW", count: data.counts.FW }
  ];

  posBarEl.innerHTML = posItems.map((item) => `
    <button type="button" class="pos-pill ${item.key === "ALL" ? "is-active" : ""}" data-pos="${item.key}">
      <span>${item.label}</span>
      <span class="cnt">${item.count}</span>
    </button>
  `).join("");

  posBarEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".pos-pill");
    if (!btn) return;
    state.pos = btn.dataset.pos;
    posBarEl.querySelectorAll(".pos-pill").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.pos === state.pos);
    });
    render();
  });

  // Populate nationality dropdown (sorted by frequency)
  const natCountMap = new Map();
  players.forEach((p) => {
    p.natParts.forEach((n) => {
      natCountMap.set(n, (natCountMap.get(n) || 0) + 1);
    });
  });
  const sortedNats = Array.from(natCountMap.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ja"));
  natSelectEl.innerHTML = `<option value="ALL">🌍 国籍：すべて (${sortedNats.length}ヵ国)</option>` +
    sortedNats.map(([nat, cnt]) => {
      const flag = FLAG_MAP[nat] || "🌍";
      return `<option value="${escapeHtml(nat)}">${flag} ${escapeHtml(nat)} (${cnt})</option>`;
    }).join("");

  // Sync initial query
  if (state.q) {
    searchInputEl.value = state.q;
  }

  // Event listeners
  searchInputEl.addEventListener("input", () => {
    state.q = searchInputEl.value.trim();
    render();
  });

  natSelectEl.addEventListener("change", () => {
    state.nat = natSelectEl.value;
    render();
  });

  eraSelectEl.addEventListener("change", () => {
    state.era = eraSelectEl.value;
    render();
  });

  ratingSelectEl.addEventListener("change", () => {
    state.rating = ratingSelectEl.value;
    render();
  });

  sortSelectEl.addEventListener("change", () => {
    state.sort = sortSelectEl.value;
    render();
  });

  function syncViewButtons() {
    viewCardBtn.classList.toggle("is-active", state.view === "card");
    viewListBtn.classList.toggle("is-active", state.view === "list");
  }

  syncViewButtons();

  viewCardBtn.addEventListener("click", () => {
    userPickedView = true;
    state.view = "card";
    syncViewButtons();
    render();
  });

  viewListBtn.addEventListener("click", () => {
    userPickedView = true;
    state.view = "list";
    syncViewButtons();
    render();
  });

  window.addEventListener("resize", () => {
    if (userPickedView) return;
    const nextView = isMobileViewport() ? "list" : "card";
    if (state.view !== nextView) {
      state.view = nextView;
      syncViewButtons();
      render();
    }
  });

  resetBtn.addEventListener("click", () => {
    state.pos = "ALL";
    state.q = "";
    state.nat = "ALL";
    state.era = "ALL";
    state.rating = "ALL";
    state.sort = "default";
    searchInputEl.value = "";
    natSelectEl.value = "ALL";
    eraSelectEl.value = "ALL";
    ratingSelectEl.value = "ALL";
    sortSelectEl.value = "default";
    posBarEl.querySelectorAll(".pos-pill").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.pos === "ALL");
    });
    render();
  });

  // Delegated click handler for 5-star rating buttons
  rosterContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".star-btn");
    if (!btn) return;
    const key = btn.dataset.rateKey;
    const val = parseInt(btn.dataset.rateVal, 10);
    if (!key || !val) return;
    setRating(key, val);
    render();
  });

  function matchesEra(p, era) {
    if (era === "ALL") return true;
    if (era === "active2627") return p.isActive2627;
    if (era === "japan") return p.natParts.includes("日本");
    const ranges = {
      "1990s": [1995, 1999],
      "2000s": [2000, 2009],
      "2010s": [2010, 2019],
      "2020s": [2020, 2027]
    };
    const r = ranges[era];
    if (!r) return true;
    return p.stints.some((s) => s.start <= r[1] && s.end >= r[0]);
  }

  function matchesRating(p, ratingFilter) {
    if (ratingFilter === "ALL") return true;
    const r = getRating(p.key);
    if (ratingFilter === "0") return r === 0;
    const min = parseInt(ratingFilter, 10);
    return r >= min;
  }

  function getFilteredPlayers() {
    const qLower = state.q.toLowerCase();
    let list = players.filter((p) => {
      if (state.pos !== "ALL" && p.pos !== state.pos) return false;
      if (state.nat !== "ALL" && !p.natParts.includes(state.nat)) return false;
      if (!matchesEra(p, state.era)) return false;
      if (!matchesRating(p, state.rating)) return false;
      if (qLower && !p.searchBlob.includes(qLower)) return false;
      return true;
    });

    if (state.sort === "rating") {
      list = list.slice().sort((a, b) => getRating(b.key) - getRating(a.key) || a.idx - b.idx);
    } else if (state.sort === "newest") {
      list = list.slice().sort((a, b) => b.minStart - a.minStart || b.maxEnd - a.maxEnd || a.idx - b.idx);
    } else if (state.sort === "oldest") {
      list = list.slice().sort((a, b) => a.minStart - b.minStart || a.idx - b.idx);
    } else if (state.sort === "name") {
      list = list.slice().sort((a, b) => a.displayName.localeCompare(b.displayName, "ja"));
    }
    return list;
  }

  function render() {
    const list = getFilteredPlayers();
    const ratedCount = players.reduce((acc, p) => acc + (getRating(p.key) > 0 ? 1 : 0), 0);
    const isFiltered = state.pos !== "ALL" || state.q !== "" || state.nat !== "ALL" || state.era !== "ALL" || state.rating !== "ALL" || state.sort !== "default";
    resultCountEl.textContent = `${list.length.toLocaleString()} 名表示中 / 全 ${players.length.toLocaleString()} 名（⭐ 評価済み ${ratedCount} 名）`;
    resetBtn.style.display = isFiltered ? "inline-flex" : "none";

    if (list.length === 0) {
      rosterContainer.innerHTML = `
        <div class="empty-state">
          <div class="emoji">🔎</div>
          <p style="margin: 0; font-size: 1.05rem; font-weight: 800;">条件に一致する選手が見つかりませんでした</p>
          <p style="margin: 6px 0 0; color: var(--ink-muted); font-size: 0.9rem;">検索キーワードやフィルターを変更してみてください。</p>
        </div>
      `;
      return;
    }

    if (state.view === "card") {
      rosterContainer.innerHTML = `<div class="player-grid">${list.map((p) => {
        const yearChips = p.years.split("、").map((y) => `<span class="year-chip">${escapeHtml(y)}</span>`).join("");
        const rating = getRating(p.key);
        return `
          <article class="player-card pos-${p.pos}">
            <div class="player-card-head">
              <span class="pos-badge ${p.pos}">${p.pos}</span>
              ${p.isActive2627 ? `<span class="active-badge">★ 26-27</span>` : ""}
            </div>
            <div>
              <h3 class="player-name-main">${escapeHtml(p.displayName)}</h3>
              ${p.ja ? `<p class="player-name-sub">${escapeHtml(p.en)}</p>` : ""}
            </div>
            <div class="player-nat">
              <span>${p.flag}</span>
              <span>${escapeHtml(p.nat)}</span>
            </div>
            <div class="player-years">${yearChips}</div>
            <div class="player-card-rating">
              <span class="player-card-rating-label">マイ評価</span>
              ${renderStarControl(p.key, rating)}
            </div>
          </article>
        `;
      }).join("")}</div>`;
    } else {
      rosterContainer.innerHTML = `
        <div class="player-table-wrap">
          <table class="player-table">
            <thead>
              <tr>
                <th>POS</th>
                <th>選手名</th>
                <th class="col-en">外国語名</th>
                <th>国籍</th>
                <th>在籍年</th>
                <th class="col-rating">評価</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((p) => {
                const rating = getRating(p.key);
                const starHtml = renderStarControl(p.key, rating);
                return `
                  <tr>
                    <td><span class="pos-badge ${p.pos}">${p.pos}</span></td>
                    <td style="font-weight: 800;">
                      <span class="td-name-main">${escapeHtml(p.displayName)}</span>
                      ${p.isActive2627 ? `<span class="active-badge" style="margin-left: 6px;">★26-27</span>` : ""}
                      ${p.ja ? `<span class="td-sub-en">${escapeHtml(p.en)}</span>` : ""}
                      <div class="td-mobile-rating">${starHtml}</div>
                    </td>
                    <td class="col-en" style="color: var(--ink-muted); font-weight: 600;">${escapeHtml(p.en)}</td>
                    <td style="font-weight: 700;">${p.flag} ${escapeHtml(p.nat)}</td>
                    <td style="font-weight: 700; white-space: nowrap;">${escapeHtml(p.years)}</td>
                    <td class="col-rating" style="white-space: nowrap;">${starHtml}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  }

  // Back to top button
  const toTopBtn = document.getElementById("to-top-btn");
  if (toTopBtn) {
    window.addEventListener("scroll", () => {
      toTopBtn.classList.toggle("is-visible", window.scrollY > 360);
    }, { passive: true });
    toTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  render();
})();
