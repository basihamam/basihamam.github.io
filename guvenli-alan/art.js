/* GüvenliAlan — Crisp Inline SVG Icons & Deterministic Animal Avatars (adapted from Codex redesign) */
(function () {
  const icons = {
    home: "M3 10 12 3l9 7v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1Z",
    community: "M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8.5 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7M16 4a3.5 3.5 0 0 1 0 6.5M18 14q4 1 4 6",
    chat: "M5 18Q2 15 2 11A10 9 0 1 1 12 20Q10 20 8 19L3 21ZM7.8 11h.1m4 0h.1m4 0h.1",
    reply: "M20 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4Z",
    forum: "M5 15l-3 2V6q0-3 3-3h10q3 0 3 3v6q0 3-3 3ZM7 7h6M7 11h3M8 18q0 1 3 1h7l4 3V10",
    ai: "M10 3Q11 11 19 12Q11 13 10 21Q9 13 1 12Q9 11 10 3M19 2v6m-3-3h6M19 16v5m-2.5-2.5h5",
    book: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
    search: "M17 17l5 5M11 3a8 8 0 1 0 .01 0",
    hide: "M3 3l18 18M9 5q8-2 13 7l-3 4M6 6l-4 6q4 8 14 6M9 9a4 4 0 0 0 6 6",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    close: "M5 5l14 14M19 5 5 19",
    back: "M20 12H4m7-7-7 7 7 7",
    next: "M4 12h16m-7-7 7 7-7 7",
    down: "M6 9l6 6 6-6",
    more: "M5 12h.2M12 12h.2M19 12h.2",
    save: "M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5Z",
    heart: "M12 21S2 15 2 8.7C2 3 9 1 12 6 15 1 22 3 22 8.7 22 15 12 21 12 21Z",
    scale: "M12 3v17M7 21h10M3 6h18M6 6l-4 9q4 4 8 0ZM18 6l-4 9q4 4 8 0ZM2 15h8m4 0h8",
    shield: "M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5Q8 5 12 2M8 12l3 3 5-6",
    sun: "M12 7a5 5 0 1 0 .01 0M12 2v2M12 20v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    moon: "M20 15A9 9 0 0 1 9 3a9.4 9.4 0 1 0 11 12Z",
    bag: "M3 7h18v13H3ZM8 7V4h8v3M3 12q9 4 18 0M12 13v3",
    coffee: "M3 9h14v6q0 6-7 6t-7-6ZM17 10h2a3 3 0 1 1 0 6h-2M6 3v2m4-3v3m4-2v2",
    hash: "M10 3 6 21M18 3l-4 18M4 9h17M3 15h17",
    trend: "M2 18l7-7 4 4 9-10M15 5h7v7",
    clock: "M12 3a9 9 0 1 0 .01 0M12 7v5l3 2",
    send: "M3 9 22 2l-7 19-4-8ZM11 13 22 2",
    lock: "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 15v2",
    menu: "M3 6h18M3 12h18M3 18h18",
    filter: "M3 7h4m4 0h10M3 17h9m4 0h5M9 5a2 2 0 1 0 .01 0M14 15a2 2 0 1 0 .01 0",
    list: "M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",
    grid: "M3 4h18v6H3ZM3 14h18v6H3Z",
    phone: "M4 3h5l2 5-3 2q2 4 6 6l2-3 5 2v5Q7 23 3 6Z",
    pen: "M3 21l1-6L16 3q2-2 5 1t0 4L9 20ZM14 5l5 5",
    check: "M4 12l5 5L20 6",
    user: "M12 3a4 4 0 1 0 .01 0M4 21q0-7 8-7t8 7",
    flag: "M5 22V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0",
    logout: "M10 4H4v16h6M9 12h12m-5-5 5 5-5 5",
    image: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 10a1.5 1.5 0 1 0 .01 0M22 15l-5-5-6 6-3-3-6 5",
    map: "M9 3 3 5.5v15L9 18l6 2.5 6-2.5V3l-6 2.5L9 3ZM9 3v15M15 5.5v15",
    poll: "M5 20V11M12 20V5M19 20v-7M3 20h18",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
    download: "M12 3v12m-5-5 5 5 5-5M4 20h16",
    settings: "M12 9a3 3 0 1 0 .01 0M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.41 1.09H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z",
    ext: "M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 .01 0",
    alert: "M12 3 2 20h20L12 3ZM12 10v4M12 17h.01",
    sparkles: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z",
    bulb: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2v.3h6v-.3c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z",
  };

  const ROOM_ICON_MAP = {
    genel: "coffee",
    "icini-dok": "heart",
    "hukuki-haklar": "scale",
    "aile-ici-siddet": "shield",
    "psikolojik-dayanisma": "moon",
    "ekonomik-bagimsizlik": "sun",
    "felsefe-ve-kitaplar": "book",
    "gece-nobeti": "sparkles",
  };

  const ROOM_TILE_MAP = {
    genel: 0,
    "icini-dok": 1,
    "hukuki-haklar": 2,
    "aile-ici-siddet": 3,
    "psikolojik-dayanisma": 4,
    "ekonomik-bagimsizlik": 5,
    "felsefe-ve-kitaplar": 4,
    "gece-nobeti": 2,
  };

  function icon(name, size = 19, cls = "") {
    const d = icons[name] || icons.hash;
    const sw = name === "more" ? "3.2" : "1.8";
    return `<svg aria-hidden="true" class="icon${cls ? " " + cls : ""}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  }

  function roomIcon(slug, size = 18) {
    return icon(ROOM_ICON_MAP[slug] || "hash", size);
  }

  function roomTileIndex(slug, fallbackIdx = 0) {
    if (Object.prototype.hasOwnProperty.call(ROOM_TILE_MAP, slug)) {
      return ROOM_TILE_MAP[slug];
    }
    return ((Number(fallbackIdx) || 0) % 6 + 6) % 6;
  }

  function roomTile(slug, size = 16, fallbackIdx = 0) {
    const idx = roomTileIndex(slug, fallbackIdx);
    return `<span class="room-tile t${idx}" aria-hidden="true">${roomIcon(slug, size)}</span>`;
  }

  function roomTagClass(slug, fallbackIdx = 0) {
    return `t${roomTileIndex(slug, fallbackIdx)}`;
  }

  const animals = [
    ["Gece kedisi", "#e0d7ff", "#68629d", "#fff6ef", "cat"],
    ["Tarçın tilki", "#ffe0c7", "#e98447", "#fff6e3", "fox"],
    ["Badem tavşan", "#ffd9e6", "#fff9ee", "#ffafbd", "bunny"],
    ["Bal ayısı", "#ffebbc", "#b5754b", "#f8d4aa", "bear"],
    ["Bulut kedi", "#c6e6ff", "#fff9ed", "#faa156", "cat"],
    ["Panda", "#e2ddff", "#fffdf3", "#42405c", "bear"],
    ["Gümüş tavşan", "#cddfff", "#a1a1c6", "#ffd0cf", "bunny"],
    ["Kutup tilkisi", "#f6d4f3", "#9587d1", "#fff9e6", "fox"],
  ];

  function avatarIndexForAlias(alias) {
    const presets = {
      GeceMavisi: 0,
      KahveKokusu: 1,
      EkimRuzgari: 2,
      DefneDalim: 3,
    };
    const s = String(alias || "");
    if (Object.prototype.hasOwnProperty.call(presets, s)) return presets[s];
    let h = 0;
    for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % animals.length;
  }

  function avatarSvg(index = 0, size = 38) {
    const n = ((Number(index) || 0) % animals.length + animals.length) % animals.length;
    const [label, bg, fur, accent, kind] = animals[n];
    const ears = {
      cat: "M14 40Q9 5 17 11L40 25 61 11Q70 6 66 41",
      fox: "M12 47Q0 2 10 10L40 28 69 10Q79 4 68 47",
      bunny: "M23 42C-5-3 29-14 36 32H44C48-14 87-3 57 42",
      bear: "M7 26a13 13 0 1 0 26 0 13 13 0 1 0-26 0M47 26a13 13 0 1 0 26 0 13 13 0 1 0-26 0",
    }[kind];
    const face =
      kind === "fox"
        ? '<path d="M7 48Q23 31 40 53Q57 31 73 48Q67 69 40 69T7 48"/>'
        : kind === "bear"
          ? '<ellipse cx="40" cy="56" rx="14" ry="11"/>'
          : kind === "cat"
            ? '<path d="M35 22l5 12 5-12M23 25l6 8 1-10M57 25l-6 8-1-10"/>'
            : "";
    const innerEar =
      kind === "bunny"
        ? '<path d="M21 11Q16 14 29 35H34Q26 8 21 11M59 11Q64 14 51 35H46Q54 8 59 11"/>'
        : kind === "bear"
          ? '<circle cx="20" cy="26" r="7"/><circle cx="60" cy="26" r="7"/>'
          : '<path d="M18 32L16 17 31 29M62 32L64 17 49 29"/>';
    const scarf = ["#f8a3ad", "#6585cb", "#da84b3", "#7c65c7"][n % 4];
    return `<svg role="img" aria-label="${label}" class="avatar" width="${size}" height="${size}" viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="${bg}"/><path fill="${n === 5 ? accent : fur}" d="${ears}"/><g fill="${accent}" opacity=".82">${innerEar}</g><ellipse fill="${fur}" cx="40" cy="76" rx="23" ry="16"/><path d="M9 48Q10 22 40 22T71 48Q73 69 40 69T9 48" fill="${fur}"/><g fill="${n === 5 ? "#f0e7e3" : accent}">${face}</g>${n === 5 ? '<g fill="#4a465e"><circle cx="27" cy="46" r="9"/><circle cx="53" cy="46" r="9"/></g>' : ""}<g fill="#ff9099" opacity=".68"><ellipse cx="20" cy="53" rx="5" ry="3"/><ellipse cx="60" cy="53" rx="5" ry="3"/></g><g fill="#30283e"><ellipse cx="27" cy="45" rx="3.1" ry="4.1"/><ellipse cx="53" cy="45" rx="3.1" ry="4.1"/><path d="M36 50Q40 48 44 50Q40 58 36 50"/></g><circle cx="26" cy="43.5" r="1" fill="white"/><circle cx="52" cy="43.5" r="1" fill="white"/><path d="M34 55Q37 59 40 54Q43 59 46 55" fill="none" stroke="#30283e" stroke-width="2" stroke-linecap="round"/><path d="M21 70Q42 77 59 70L62 80H18Z" fill="${scarf}"/></svg>`;
  }

  function avatarForAlias(alias, size = 38) {
    return avatarSvg(avatarIndexForAlias(alias), size);
  }

  window.GAArt = { icon, roomIcon, roomTile, roomTileIndex, roomTagClass, avatarSvg, avatarForAlias, avatarIndexForAlias, animals };
})();
