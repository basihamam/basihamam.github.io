/* Güvenli Alan — Optional Online Demo Sync & Device Export/Import Engine
   Lets two devices share demo accounts, posts, comments, polls, friend requests,
   DMs, stats & surveys via:
     1) A Firebase Realtime Database REST URL (free, zero backend code)
     2) An optional self-hosted Flask/Node API base URL
     3) Manual JSON Export / Import & smart alias-based merge (even for offline messages)
   NOTE: Strictly for non-sensitive DEMO/TEST messages. Never hardcode secrets here. */
(function () {
  "use strict";

  const SYNC_CFG_KEY = "guvenli_alan_sync_cfg_v1";
  const DEFAULT_FIREBASE_URL = "https://faruk-e6aed-default-rtdb.firebaseio.com";
  const DEFAULT_CHANNEL = "demo-ortak";
  let pollTimer = null;
  let syncing = false;
  let lastRemoteEtag = "";
  let lastEtagUrl = "";
  let lastStatus = { state: "off", message: "Yerel demo modu (yalnızca bu cihaz)", lastAt: null };
  let listeners = [];

  function emitStatus(state, message) {
    lastStatus = { state, message, lastAt: new Date().toISOString() };
    listeners.forEach((fn) => {
      try { fn(lastStatus); } catch {}
    });
    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("guvenli:syncstatus", { detail: lastStatus }));
    }
  }

  function emitDataUpdated() {
    if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("guvenli:syncupdate"));
    }
  }

  function sanitizeChannel(raw) {
    const clean = String(raw || DEFAULT_CHANNEL)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    return clean || DEFAULT_CHANNEL;
  }

  function validateHttpUrl(raw) {
    const s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    let u;
    try {
      u = new URL(s);
    } catch {
      throw new Error("Geçerli bir URL gir (ör. https://proje-default-rtdb.firebaseio.com).");
    }
    const isLocal = ["localhost", "127.0.0.1"].includes(u.hostname) || /^192\.168\.\d+\.\d+$/.test(u.hostname) || /^10\.\d+\.\d+\.\d+$/.test(u.hostname);
    if (u.protocol !== "https:" && !(u.protocol === "http:" && isLocal)) {
      throw new Error("Güvenlik için yalnızca https:// adresleri (veya yerel ağ http://) desteklenir.");
    }
    return `${u.origin}${u.pathname}`.replace(/\/+$/, "");
  }

  function defaultFirebaseConfig() {
    return {
      mode: "firebase",
      url: DEFAULT_FIREBASE_URL,
      channel: DEFAULT_CHANNEL,
      auth: "",
      isDefault: true,
    };
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CFG_KEY);
      if (!raw) return defaultFirebaseConfig();
      const cfg = JSON.parse(raw);
      // Always auto-connect visitors to the live database (even if an older session saved mode:"off")
      if (!cfg || !cfg.mode || cfg.mode === "off") return defaultFirebaseConfig();
      return cfg;
    } catch {
      return defaultFirebaseConfig();
    }
  }

  function saveConfig(cfg) {
    try {
      if (!cfg || cfg.mode === "off") {
        localStorage.setItem(SYNC_CFG_KEY, JSON.stringify({ mode: "off" }));
      } else {
        localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
      }
    } catch {}
  }

  function asArray(val) {
    if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined);
    if (val && typeof val === "object") return Object.values(val).filter((x) => x !== null && x !== undefined);
    return [];
  }

  function endpointFor(cfg) {
    if (!cfg || cfg.mode !== "firebase" || !cfg.url) return "";
    const ch = sanitizeChannel(cfg.channel);
    const authParam = cfg.auth ? `?auth=${encodeURIComponent(cfg.auth)}` : "";
    return `${cfg.url}/guvenli_alan_sync/${ch}.json${authParam}`;
  }

  /* ================= SMART COLLISION-FREE MERGE ================= */
  function mergeDatabases(localDb, remoteDb, currentSessionUid = null) {
    if (!remoteDb || typeof remoteDb !== "object") return { db: localDb, changed: false, sessionUid: currentSessionUid };
    const out = JSON.parse(JSON.stringify(localDb));
    let changed = false;

    const ensureArr = (obj, k) => {
      if (!Array.isArray(obj[k])) obj[k] = [];
      return obj[k];
    };
    const ensureSeq = () => {
      if (!out.seq) out.seq = { user: 0, post: 0, comment: 0, opt: 0, fr: 0, dm: 0, rep: 0, ai: 0, survey: 0, reg: 0 };
    };
    ensureSeq();

    const bumpSeq = (key, id) => {
      if (Number(id) > Number(out.seq[key] || 0)) out.seq[key] = Number(id);
    };

    // Track current logged-in user by alias so ID remapping never signs anyone out
    const localUsers = ensureArr(out, "users");
    const remoteUsers = asArray(remoteDb.users);
    const currentUserObj = currentSessionUid != null ? localUsers.find((u) => Number(u.id) === Number(currentSessionUid)) : null;
    const currentAliasKey = currentUserObj ? String(currentUserObj.alias || "").toLowerCase() : null;

    const userAliasByLocalId = new Map();
    const localUserIdByAlias = new Map();
    localUsers.forEach((u) => {
      bumpSeq("user", u.id);
      const ak = String(u.alias || "").toLowerCase();
      userAliasByLocalId.set(Number(u.id), ak);
      if (ak) localUserIdByAlias.set(ak, Number(u.id));
    });

    const remoteUserAlias = new Map();
    const remoteUidToLocalUid = new Map();
    remoteUsers.forEach((ru) => {
      if (!ru || !ru.alias) return;
      const ak = String(ru.alias).toLowerCase();
      remoteUserAlias.set(Number(ru.id), ak);
      if (localUserIdByAlias.has(ak)) {
        const lid = localUserIdByAlias.get(ak);
        remoteUidToLocalUid.set(Number(ru.id), lid);
        const lu = localUsers.find((u) => Number(u.id) === lid);
        // Keep fresher mood/bio updates if provided
        if (lu && ru.updated_at && (!lu.updated_at || Date.parse(ru.updated_at) > Date.parse(lu.updated_at))) {
          lu.mood_tag = ru.mood_tag || lu.mood_tag;
          lu.need_tag = ru.need_tag || lu.need_tag;
          lu.bio_note = ru.bio_note ?? lu.bio_note;
          lu.updated_at = ru.updated_at;
          changed = true;
        }
      } else {
        out.seq.user = Number(out.seq.user || 0) + 1;
        const newId = out.seq.user;
        localUsers.push({ ...ru, id: newId });
        localUserIdByAlias.set(ak, newId);
        userAliasByLocalId.set(newId, ak);
        remoteUidToLocalUid.set(Number(ru.id), newId);
        changed = true;
      }
    });

    const mapUid = (rid) => remoteUidToLocalUid.get(Number(rid)) || Number(rid);

    // Rooms by slug
    const localRooms = ensureArr(out, "rooms");
    const roomSlugs = new Set(localRooms.map((r) => r.slug));
    asArray(remoteDb.rooms).forEach((rr) => {
      if (!rr || !rr.slug || roomSlugs.has(rr.slug)) return;
      localRooms.push({ ...rr, created_by: rr.created_by ? mapUid(rr.created_by) : null });
      roomSlugs.add(rr.slug);
      changed = true;
    });

    // Posts by natural key (author_alias, title, created_at)
    const localPosts = ensureArr(out, "posts");
    const postKey = (authorAlias, title, createdAt) =>
      `${String(authorAlias || "").toLowerCase()}|${String(title || "").trim()}|${String(createdAt || "")}`;
    const localPostMap = new Map();
    localPosts.forEach((p) => {
      bumpSeq("post", p.id);
      const ak = userAliasByLocalId.get(Number(p.author_id)) || "";
      localPostMap.set(postKey(ak, p.title, p.created_at), p);
    });

    const remotePidToLocalPid = new Map();
    asArray(remoteDb.posts).forEach((rp) => {
      if (!rp || !rp.title) return;
      const ak = remoteUserAlias.get(Number(rp.author_id)) || "";
      const k = postKey(ak, rp.title, rp.created_at);
      if (localPostMap.has(k)) {
        const lp = localPostMap.get(k);
        remotePidToLocalPid.set(Number(rp.id), Number(lp.id));
        if (Number(rp.support_count || 0) > Number(lp.support_count || 0)) {
          lp.support_count = Number(rp.support_count);
          changed = true;
        }
      } else {
        out.seq.post = Number(out.seq.post || 0) + 1;
        const newPid = out.seq.post;
        const copy = { ...rp, id: newPid, author_id: mapUid(rp.author_id) };
        localPosts.push(copy);
        localPostMap.set(k, copy);
        remotePidToLocalPid.set(Number(rp.id), newPid);
        changed = true;
      }
    });

    const mapPid = (rpid) => remotePidToLocalPid.get(Number(rpid)) || null;

    // Poll options by (local_post_id, label)
    const localOpts = ensureArr(out, "poll_options");
    const optMap = new Map();
    localOpts.forEach((o) => {
      bumpSeq("opt", o.id);
      optMap.set(`${o.post_id}|${o.label}`, o);
    });
    const remoteOidToLocalOid = new Map();
    asArray(remoteDb.poll_options).forEach((ro) => {
      const lpid = mapPid(ro.post_id);
      if (!lpid) return;
      const k = `${lpid}|${ro.label}`;
      if (optMap.has(k)) {
        const lo = optMap.get(k);
        remoteOidToLocalOid.set(Number(ro.id), Number(lo.id));
        if (Number(ro.vote_count || 0) > Number(lo.vote_count || 0)) {
          lo.vote_count = Number(ro.vote_count);
          changed = true;
        }
      } else {
        out.seq.opt = Number(out.seq.opt || 0) + 1;
        const no = { ...ro, id: out.seq.opt, post_id: lpid };
        localOpts.push(no);
        optMap.set(k, no);
        remoteOidToLocalOid.set(Number(ro.id), no.id);
        changed = true;
      }
    });

    // Comments by (local_post_id, author_alias, content, created_at)
    const localComments = ensureArr(out, "comments");
    const cKey = (pid, ak, content, createdAt) =>
      `${pid}|${String(ak || "").toLowerCase()}|${String(content || "").trim()}|${String(createdAt || "")}`;
    const cMap = new Map();
    localComments.forEach((c) => {
      bumpSeq("comment", c.id);
      cMap.set(cKey(c.post_id, userAliasByLocalId.get(Number(c.author_id)), c.content, c.created_at), c);
    });
    const remoteCidToLocalCid = new Map();
    const sortedRemoteComments = [...asArray(remoteDb.comments)].sort(
      (a, b) => Number(a.id || 0) - Number(b.id || 0)
    );
    sortedRemoteComments.forEach((rc) => {
      const lpid = mapPid(rc.post_id);
      if (!lpid) return;
      const ak = remoteUserAlias.get(Number(rc.author_id)) || "";
      const k = cKey(lpid, ak, rc.content, rc.created_at);
      if (cMap.has(k)) {
        const lc = cMap.get(k);
        remoteCidToLocalCid.set(Number(rc.id), Number(lc.id));
        if (Number(rc.helpful_count || 0) > Number(lc.helpful_count || 0)) {
          lc.helpful_count = Number(rc.helpful_count);
          changed = true;
        }
      } else {
        out.seq.comment = Number(out.seq.comment || 0) + 1;
        const lparent = rc.parent_id ? (remoteCidToLocalCid.get(Number(rc.parent_id)) || null) : null;
        const nc = { ...rc, id: out.seq.comment, post_id: lpid, author_id: mapUid(rc.author_id), parent_id: lparent };
        localComments.push(nc);
        cMap.set(k, nc);
        remoteCidToLocalCid.set(Number(rc.id), nc.id);
        changed = true;
      }
    });

    // Supports, reactions, helpful, poll_votes (set union)
    const addUnique = (arrName, remoteArr, mapFn, keyFn) => {
      const localArr = ensureArr(out, arrName);
      const seen = new Set(localArr.map(keyFn));
      asArray(remoteArr).forEach((item) => {
        const mapped = mapFn(item);
        if (!mapped) return;
        const k = keyFn(mapped);
        if (!seen.has(k)) {
          localArr.push(mapped);
          seen.add(k);
          changed = true;
        }
      });
    };

    addUnique(
      "post_supports",
      remoteDb.post_supports,
      (x) => {
        const pid = mapPid(x.post_id);
        const uid = remoteUidToLocalUid.get(Number(x.user_id));
        return pid && uid ? { post_id: pid, user_id: uid } : null;
      },
      (x) => `${x.post_id}|${x.user_id}`
    );
    addUnique(
      "post_reactions",
      remoteDb.post_reactions,
      (x) => {
        const pid = mapPid(x.post_id);
        const uid = remoteUidToLocalUid.get(Number(x.user_id));
        return pid && uid && x.reaction_key ? { post_id: pid, user_id: uid, reaction_key: x.reaction_key } : null;
      },
      (x) => `${x.post_id}|${x.user_id}|${x.reaction_key}`
    );
    addUnique(
      "comment_helpful",
      remoteDb.comment_helpful,
      (x) => {
        const cid = remoteCidToLocalCid.get(Number(x.comment_id));
        const uid = remoteUidToLocalUid.get(Number(x.user_id));
        return cid && uid ? { comment_id: cid, user_id: uid } : null;
      },
      (x) => `${x.comment_id}|${x.user_id}`
    );
    addUnique(
      "poll_votes",
      remoteDb.poll_votes,
      (x) => {
        const pid = mapPid(x.post_id);
        const uid = remoteUidToLocalUid.get(Number(x.user_id));
        const oid = remoteOidToLocalOid.get(Number(x.option_id));
        return pid && uid && oid ? { post_id: pid, user_id: uid, option_id: oid } : null;
      },
      (x) => `${x.post_id}|${x.user_id}`
    );

    // Friend requests (by sender_alias -> receiver_alias)
    const localFR = ensureArr(out, "friend_requests");
    const frMap = new Map();
    localFR.forEach((r) => {
      bumpSeq("fr", r.id);
      const sk = userAliasByLocalId.get(Number(r.sender_id)) || "";
      const rk = userAliasByLocalId.get(Number(r.receiver_id)) || "";
      frMap.set(`${sk}|${rk}`, r);
    });
    const statusRank = { pending: 1, declined: 2, accepted: 3 };
    asArray(remoteDb.friend_requests).forEach((rr) => {
      const sk = remoteUserAlias.get(Number(rr.sender_id)) || "";
      const rk = remoteUserAlias.get(Number(rr.receiver_id)) || "";
      if (!sk || !rk) return;
      const k = `${sk}|${rk}`;
      if (frMap.has(k)) {
        const lr = frMap.get(k);
        if ((statusRank[rr.status] || 0) > (statusRank[lr.status] || 0)) {
          lr.status = rr.status;
          changed = true;
        }
      } else {
        out.seq.fr = Number(out.seq.fr || 0) + 1;
        const nr = {
          ...rr,
          id: out.seq.fr,
          sender_id: mapUid(rr.sender_id),
          receiver_id: mapUid(rr.receiver_id),
        };
        localFR.push(nr);
        frMap.set(k, nr);
        changed = true;
      }
    });

    // Friendships (sorted pair of aliases)
    addUnique(
      "friendships",
      remoteDb.friendships,
      (f) => {
        const a = remoteUidToLocalUid.get(Number(f.user_a));
        const b = remoteUidToLocalUid.get(Number(f.user_b));
        if (!a || !b || a === b) return null;
        return { user_a: Math.min(a, b), user_b: Math.max(a, b), created_at: f.created_at || new Date().toISOString() };
      },
      (f) => `${Math.min(f.user_a, f.user_b)}|${Math.max(f.user_a, f.user_b)}`
    );

    // Direct messages (by sender_alias, receiver_alias, content, created_at)
    const localDMs = ensureArr(out, "direct_messages");
    const dmKey = (sa, ra, content, createdAt) =>
      `${sa}|${ra}|${String(content || "").trim()}|${String(createdAt || "")}`;
    const dmSeen = new Set();
    localDMs.forEach((d) => {
      bumpSeq("dm", d.id);
      dmSeen.add(
        dmKey(
          userAliasByLocalId.get(Number(d.sender_id)) || "",
          userAliasByLocalId.get(Number(d.receiver_id)) || "",
          d.content,
          d.created_at
        )
      );
    });
    asArray(remoteDb.direct_messages).forEach((rd) => {
      const sa = remoteUserAlias.get(Number(rd.sender_id)) || "";
      const ra = remoteUserAlias.get(Number(rd.receiver_id)) || "";
      if (!sa || !ra) return;
      const k = dmKey(sa, ra, rd.content, rd.created_at);
      if (dmSeen.has(k)) return;
      out.seq.dm = Number(out.seq.dm || 0) + 1;
      localDMs.push({
        ...rd,
        id: out.seq.dm,
        sender_id: mapUid(rd.sender_id),
        receiver_id: mapUid(rd.receiver_id),
      });
      dmSeen.add(k);
      changed = true;
    });
    if (changed) {
      localDMs.sort((a, b) => Date.parse(a.created_at || 0) - Date.parse(b.created_at || 0) || Number(a.id) - Number(b.id));
    }

    // Discord-style Room Messages by (room_slug, author_alias, content, created_at)
    const localRMsgs = ensureArr(out, "room_messages");
    const rmMap = new Map();
    const rmKey = (rm, aliasLookup) =>
      `${rm.room_slug}|${aliasLookup(rm.author_id)}|${String(rm.content || "").trim()}|${rm.created_at || ""}`;
    localRMsgs.forEach((rm) => {
      bumpSeq("rmsg", rm.id);
      rmMap.set(rmKey(rm, (id) => userAliasByLocalId.get(Number(id)) || ""), rm);
    });
    const remoteRmToLocal = new Map();
    asArray(remoteDb.room_messages).forEach((rrm) => {
      if (!rrm || !rrm.room_slug || !rrm.content) return;
      const ak = remoteUserAlias.get(Number(rrm.author_id)) || "";
      const k = `${rrm.room_slug}|${ak}|${String(rrm.content || "").trim()}|${rrm.created_at || ""}`;
      if (rmMap.has(k)) {
        const lrm = rmMap.get(k);
        remoteRmToLocal.set(Number(rrm.id), Number(lrm.id));
        if (rrm.reactions && typeof rrm.reactions === "object") {
          if (!lrm.reactions || typeof lrm.reactions !== "object") lrm.reactions = {};
          for (const [rk, rv] of Object.entries(rrm.reactions)) {
            if (Number(rv || 0) > Number(lrm.reactions[rk] || 0)) {
              lrm.reactions[rk] = Number(rv);
              changed = true;
            }
          }
        }
      } else {
        const localAuthor = mapUid(rrm.author_id);
        if (!localAuthor) return;
        out.seq.rmsg = Number(out.seq.rmsg || 0) + 1;
        const newId = out.seq.rmsg;
        const copy = {
          id: newId,
          room_slug: rrm.room_slug,
          author_id: localAuthor,
          reply_to_id: rrm.reply_to_id ? (remoteRmToLocal.get(Number(rrm.reply_to_id)) || null) : null,
          content: String(rrm.content),
          reactions: rrm.reactions && typeof rrm.reactions === "object" ? { ...rrm.reactions } : {},
          created_at: rrm.created_at || new Date().toISOString(),
        };
        localRMsgs.push(copy);
        rmMap.set(k, copy);
        remoteRmToLocal.set(Number(rrm.id), newId);
        changed = true;
      }
    });
    if (changed) {
      localRMsgs.sort((a, b) => Date.parse(a.created_at || 0) - Date.parse(b.created_at || 0) || Number(a.id) - Number(b.id));
    }

    // Blocks
    addUnique(
      "blocks",
      remoteDb.blocks,
      (b) => {
        const a = remoteUidToLocalUid.get(Number(b.blocker_id));
        const c = remoteUidToLocalUid.get(Number(b.blocked_id));
        return a && c ? { blocker_id: a, blocked_id: c } : null;
      },
      (b) => `${b.blocker_id}|${b.blocked_id}`
    );

    // Regional stats: keep max entry_count per (region, province, topic)
    const localReg = ensureArr(out, "regional_stats");
    const regMap = new Map();
    localReg.forEach((r) => {
      bumpSeq("reg", r.id);
      regMap.set(`${r.region_key}|${r.province_name}|${r.topic_key}`, r);
    });
    asArray(remoteDb.regional_stats).forEach((rr) => {
      if (!rr || !rr.region_key || !rr.topic_key) return;
      const k = `${rr.region_key}|${rr.province_name || ""}|${rr.topic_key}`;
      if (regMap.has(k)) {
        const lr = regMap.get(k);
        if (Number(rr.entry_count || 0) > Number(lr.entry_count || 0)) {
          lr.entry_count = Number(rr.entry_count);
          changed = true;
        }
      } else {
        out.seq.reg = Number(out.seq.reg || 0) + 1;
        const nr = { ...rr, id: out.seq.reg };
        localReg.push(nr);
        regMap.set(k, nr);
        changed = true;
      }
    });

    // Surveys by (anonymous_code, phase, created_at)
    const localSurveys = ensureArr(out, "effectiveness_surveys");
    const svSeen = new Set();
    localSurveys.forEach((s) => {
      bumpSeq("survey", s.id);
      svSeen.add(`${s.anonymous_code}|${s.phase}|${s.created_at}`);
    });
    asArray(remoteDb.effectiveness_surveys).forEach((rs) => {
      if (!rs || !rs.anonymous_code || !rs.phase) return;
      const k = `${rs.anonymous_code}|${rs.phase}|${rs.created_at}`;
      if (svSeen.has(k)) return;
      out.seq.survey = Number(out.seq.survey || 0) + 1;
      localSurveys.push({ ...rs, id: out.seq.survey });
      svSeen.add(k);
      changed = true;
    });

    // Recount poll_options, post_supports & comment_helpful accurately (never drop seeded baseline counts)
    const pollVotesByOpt = new Map();
    ensureArr(out, "poll_votes").forEach((v) => {
      const oid = Number(v.option_id);
      pollVotesByOpt.set(oid, (pollVotesByOpt.get(oid) || 0) + 1);
    });
    localOpts.forEach((o) => {
      const counted = pollVotesByOpt.get(Number(o.id)) || 0;
      if (counted > Number(o.vote_count || 0)) {
        o.vote_count = counted;
        changed = true;
      }
    });

    const supportsByPost = new Map();
    ensureArr(out, "post_supports").forEach((s) => {
      const pid = Number(s.post_id);
      supportsByPost.set(pid, (supportsByPost.get(pid) || 0) + 1);
    });
    localPosts.forEach((p) => {
      const counted = supportsByPost.get(Number(p.id)) || 0;
      if (counted > Number(p.support_count || 0)) {
        p.support_count = counted;
        changed = true;
      }
    });

    const helpfulByComment = new Map();
    ensureArr(out, "comment_helpful").forEach((h) => {
      const cid = Number(h.comment_id);
      helpfulByComment.set(cid, (helpfulByComment.get(cid) || 0) + 1);
    });
    localComments.forEach((c) => {
      const counted = helpfulByComment.get(Number(c.id)) || 0;
      if (counted > Number(c.helpful_count || 0)) {
        c.helpful_count = counted;
        changed = true;
      }
    });

    const nextSessionUid = currentAliasKey ? (localUserIdByAlias.get(currentAliasKey) || currentSessionUid) : currentSessionUid;
    return { db: out, changed, sessionUid: nextSessionUid };
  }

  /* ================= STRIP PRIVATE AI HISTORY BEFORE SHARED SYNC ================= */
  function buildShareableSnapshot(db) {
    const copy = JSON.parse(JSON.stringify(db || {}));
    // Never upload personal AI chat transcripts to the shared demo room
    copy.ai_messages = [];
    copy.reports = [];
    return copy;
  }

  /* ================= FIREBASE RTDB REST SYNC (ETag + optimistic retry) ================= */
  async function syncWithFirebase(pushFirst = false, _retry = 0) {
    const cfg = loadConfig();
    if (!cfg || cfg.mode !== "firebase") return { ok: false, reason: "off" };
    if (syncing && _retry === 0) return { ok: false, reason: "busy" };
    if (typeof window.guvenliAlanGetDb !== "function" || typeof window.guvenliAlanReplaceDb !== "function") {
      return { ok: false, reason: "no_static_backend" };
    }
    const url = endpointFor(cfg);
    if (!url) return { ok: false, reason: "no_url" };

    if (lastEtagUrl !== url) {
      lastRemoteEtag = "";
      lastEtagUrl = url;
    }

    syncing = true;
    try {
      const localDb = window.guvenliAlanGetDb();
      const getHeaders = { Accept: "application/json", "X-Firebase-ETag": "true" };
      const getRes = await fetch(url, { method: "GET", headers: getHeaders, cache: "no-store" });
      if (!getRes.ok) {
        if (getRes.status === 401 || getRes.status === 403) {
          throw new Error("Veritabanı okuma izni reddedildi (Firebase Rules kontrol edin).");
        }
        throw new Error(`Sunucu yanıtı: HTTP ${getRes.status}`);
      }
      const remoteEtag = getRes.headers.get("ETag") || getRes.headers.get("etag") || "";
      if (!pushFirst && remoteEtag && remoteEtag === lastRemoteEtag && remoteEtag !== "null_etag") {
        const nowStr = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        emitStatus("connected", `Otomatik canlı · Son: ${nowStr}`);
        return { ok: true, changed: false, pushed: false, skippedByEtag: true };
      }

      const remoteData = await getRes.json();
      const sessionUid = typeof window.guvenliAlanGetSessionUid === "function" ? window.guvenliAlanGetSessionUid() : null;

      const remoteHasData = remoteData && typeof remoteData === "object" && asArray(remoteData.users).length > 0;
      let workingDb = localDb;
      let localChanged = false;
      if (remoteHasData) {
        const merged = mergeDatabases(localDb, remoteData, sessionUid);
        workingDb = merged.db;
        localChanged = merged.changed;
        if (localChanged) {
          window.guvenliAlanReplaceDb(workingDb, merged.sessionUid);
        }
      }

      // Only push when remote is empty or local actually has records missing on remote
      const remoteNeedsPush =
        !remoteHasData ||
        mergeDatabases(remoteData, workingDb, null).changed;

      if (remoteNeedsPush) {
        const payload = buildShareableSnapshot(workingDb);
        const putHeaders = { "Content-Type": "application/json", "X-Firebase-ETag": "true" };
        if (remoteEtag) putHeaders["If-Match"] = remoteEtag;
        const putRes = await fetch(url, {
          method: "PUT",
          headers: putHeaders,
          body: JSON.stringify(payload),
        });
        if (putRes.status === 412 && _retry < 2) {
          // Concurrent update from another device: re-fetch and merge safely instead of overwriting
          syncing = false;
          return syncWithFirebase(true, _retry + 1);
        }
        if (!putRes.ok) {
          if (putRes.status === 401 || putRes.status === 403) {
            throw new Error("Veritabanı yazma izni reddedildi (Firebase Rules kontrol edin).");
          }
          throw new Error(`Yazma hatası: HTTP ${putRes.status}`);
        }
        const nextEtag = putRes.headers.get("ETag") || putRes.headers.get("etag") || "";
        if (nextEtag) lastRemoteEtag = nextEtag;
      } else if (remoteEtag) {
        lastRemoteEtag = remoteEtag;
      }

      const nowStr = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      emitStatus("connected", `Otomatik canlı · Son: ${nowStr}`);
      if (localChanged) emitDataUpdated();
      return { ok: true, changed: localChanged, pushed: remoteNeedsPush };
    } catch (err) {
      emitStatus("error", err.message || "Bağlantı kesildi, yeniden deneniyor…");
      return { ok: false, error: err.message };
    } finally {
      syncing = false;
    }
  }

  function startPolling() {
    stopPolling();
    const cfg = loadConfig();
    if (!cfg || cfg.mode !== "firebase") return;
    pollTimer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      syncWithFirebase(false);
    }, 3000);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function notifyLocalMutation() {
    const cfg = loadConfig();
    if (!cfg || cfg.mode !== "firebase") return;
    // Debounce rapid mutations briefly so bursts coalesce into one clean sync
    clearTimeout(notifyLocalMutation._t);
    notifyLocalMutation._t = setTimeout(() => {
      syncWithFirebase(true);
    }, 250);
  }

  async function connectFirebase(rawUrl, rawChannel, rawAuth = "") {
    const url = validateHttpUrl(rawUrl);
    if (!url) throw new Error("Firebase Realtime Database URL’sini yaz.");
    const channel = sanitizeChannel(rawChannel);
    const cfg = { mode: "firebase", url, channel, auth: String(rawAuth || "").trim() };
    saveConfig(cfg);
    emitStatus("connecting", "Canlı demo veritabanına bağlanılıyor…");
    const res = await syncWithFirebase(true);
    if (!res.ok && res.error) throw new Error(res.error);
    startPolling();
    return cfg;
  }

  function connectApiServer(rawUrl) {
    const url = validateHttpUrl(rawUrl);
    if (!url) throw new Error("API sunucu adresini yaz.");
    const cfg = { mode: "api", url };
    saveConfig(cfg);
    stopPolling();
    emitStatus("connected", `Sunucu API bağlı: ${url}`);
    emitDataUpdated();
    return cfg;
  }

  function disconnect() {
    stopPolling();
    lastRemoteEtag = "";
    saveConfig({ mode: "off" });
    emitStatus("off", "Yerel demo modu (yalnızca bu cihaz)");
    emitDataUpdated();
  }

  async function reconnectDefaultFirebase() {
    lastRemoteEtag = "";
    return connectFirebase(DEFAULT_FIREBASE_URL, DEFAULT_CHANNEL, "");
  }

  function buildShareLink() {
    const cfg = loadConfig();
    if (!cfg) return "";
    const payload = { m: cfg.mode, u: cfg.url, c: cfg.channel || DEFAULT_CHANNEL };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const base = `${location.origin}${location.pathname}`;
    return `${base}#sync=${encodeURIComponent(encoded)}`;
  }

  function tryApplyHashConfig() {
    if (typeof location === "undefined" || !location.hash.startsWith("#sync=")) return false;
    try {
      const encoded = decodeURIComponent(location.hash.slice(6));
      const parsed = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      if (parsed && parsed.m === "firebase" && parsed.u) {
        const url = validateHttpUrl(parsed.u);
        const channel = sanitizeChannel(parsed.c);
        saveConfig({ mode: "firebase", url, channel, auth: "" });
        // Clear hash from URL bar cleanly
        if (history && history.replaceState) {
          history.replaceState(null, "", location.pathname + location.search);
        }
        return true;
      }
      if (parsed && parsed.m === "api" && parsed.u) {
        const url = validateHttpUrl(parsed.u);
        saveConfig({ mode: "api", url });
        if (history && history.replaceState) {
          history.replaceState(null, "", location.pathname + location.search);
        }
        return true;
      }
    } catch {}
    return false;
  }

  function exportSnapshotJson() {
    if (typeof window.guvenliAlanGetDb !== "function") throw new Error("Yerel demo verisi bulunamadı.");
    const snap = buildShareableSnapshot(window.guvenliAlanGetDb());
    snap._exported_at = new Date().toISOString();
    snap._format = "guvenli-alan-demo-v1";
    return JSON.stringify(snap, null, 2);
  }

  function importSnapshotJson(rawText) {
    if (typeof window.guvenliAlanGetDb !== "function" || typeof window.guvenliAlanReplaceDb !== "function") {
      throw new Error("Yerel demo verisi hazır değil.");
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error("Dosya geçerli bir JSON yedeği değil.");
    }
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.users) || !Array.isArray(parsed.posts)) {
      throw new Error("Bu dosya Güvenli Alan demo yedeğine benzemiyor.");
    }
    const localDb = window.guvenliAlanGetDb();
    const sessionUid = typeof window.guvenliAlanGetSessionUid === "function" ? window.guvenliAlanGetSessionUid() : null;
    const merged = mergeDatabases(localDb, parsed, sessionUid);
    window.guvenliAlanReplaceDb(merged.db, merged.sessionUid);
    emitDataUpdated();
    // If live Firebase sync is also active, push merged result immediately
    if (loadConfig()?.mode === "firebase") syncWithFirebase(true);
    return {
      changed: merged.changed,
      users: (merged.db.users || []).length,
      posts: (merged.db.posts || []).length,
      dms: (merged.db.direct_messages || []).length,
    };
  }

  function getApiBase() {
    const cfg = loadConfig();
    return cfg && cfg.mode === "api" && cfg.url ? cfg.url : "";
  }

  let autoListenersBound = false;
  function bindAutoReconnectListeners() {
    if (autoListenersBound || typeof window === "undefined") return;
    autoListenersBound = true;
    window.addEventListener("online", () => {
      const c = loadConfig();
      if (c && c.mode === "firebase") {
        lastRemoteEtag = "";
        emitStatus("connecting", "Yeniden bağlanılıyor…");
        syncWithFirebase(true);
      }
    });
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && loadConfig()?.mode === "firebase") {
          syncWithFirebase(false);
        }
      });
    }
  }

  function init() {
    const fromHash = tryApplyHashConfig();
    const cfg = loadConfig();
    bindAutoReconnectListeners();
    if (cfg && cfg.mode === "firebase") {
      emitStatus("connecting", "Canlı veritabanına otomatik bağlanılıyor…");
      syncWithFirebase(false);
      startPolling();
      return { fromHash, cfg };
    }
    if (cfg && cfg.mode === "api") {
      emitStatus("connected", `Sunucu API bağlı: ${cfg.url}`);
      return { fromHash, cfg };
    }
    emitStatus("off", "Yerel demo modu (yalnızca bu cihaz)");
    return { fromHash: false, cfg: null };
  }

  window.GASync = {
    DEFAULT_FIREBASE_URL,
    DEFAULT_CHANNEL,
    init,
    loadConfig,
    getApiBase,
    getStatus: () => lastStatus,
    onStatus: (fn) => { listeners.push(fn); fn(lastStatus); },
    connectFirebase,
    reconnectDefaultFirebase,
    connectApiServer,
    disconnect,
    syncNow: () => syncWithFirebase(true),
    notifyLocalMutation,
    buildShareLink,
    exportSnapshotJson,
    importSnapshotJson,
    mergeDatabases,
    sanitizeChannel,
    validateHttpUrl,
  };
})();
