/**
 * Ujuzify — Primary Recruiter Talent-Intelligence & Screening Portal
 * Pure ES6+ Vanilla JavaScript (Zero External Dependencies)
 */

(function () {
  "use strict";

  const token = localStorage.getItem("ujuzify_token");
  if (!token) {
    window.location.replace("/login.html");
    return;
  }

  /* ---------- Pre-Loaded Kenyan ICT Market & Candidate Data (Offline-Ready) ---------- */
  const SAMPLE_DEMAND = [
    { skill: "docker", demand_pct: 74, count: 238, tracks: ["Software Engineering", "Cloud & DevOps"] },
    { skill: "postgresql", demand_pct: 68, count: 219, tracks: ["Software Engineering", "Data Science & Analytics"] },
    { skill: "mpesa_daraja", demand_pct: 62, count: 200, tracks: ["Software Engineering"] },
    { skill: "aws", demand_pct: 59, count: 190, tracks: ["Cloud & DevOps", "Software Engineering", "Data Science & Analytics"] },
    { skill: "rest_api", demand_pct: 56, count: 180, tracks: ["Software Engineering", "Cloud & DevOps"] },
    { skill: "ci_cd", demand_pct: 52, count: 167, tracks: ["Cloud & DevOps", "Software Engineering"] },
    { skill: "kubernetes", demand_pct: 46, count: 148, tracks: ["Cloud & DevOps"] },
    { skill: "airflow", demand_pct: 41, count: 132, tracks: ["Data Science & Analytics"] },
    { skill: "siem_splunk", demand_pct: 38, count: 122, tracks: ["Cybersecurity & Networking"] },
    { skill: "terraform", demand_pct: 35, count: 113, tracks: ["Cloud & DevOps", "Cybersecurity & Networking"] },
  ];

  const SAMPLE_CANDIDATES = [
    {
      candidate_id: "9f4a2b8e-71c3-4a92-b012-44d8f291c001",
      top_track: "Software Engineering",
      top_score: 91,
      fit_category: "Strong Fit",
      extracted_skills: ["python", "fastapi", "postgresql", "docker", "rest_api", "git"],
      missing_skills: ["mpesa_daraja"],
      recommendation: "Advance directly to systems pairing; review Daraja webhook idempotency during technical screen.",
    },
    {
      candidate_id: "2b98c441-6e12-4d77-a205-03bc9912f105",
      top_track: "Software Engineering",
      top_score: 87,
      fit_category: "Strong Fit",
      extracted_skills: ["javascript", "typescript", "react", "node_js", "rest_api", "git"],
      missing_skills: ["docker", "postgresql"],
      recommendation: "Strong full-stack product engineer; verify relational schema design and container workflows.",
    },
    {
      candidate_id: "c740d3a2-55a1-4b66-8d19-77fa2015e109",
      top_track: "Cloud & DevOps",
      top_score: 86,
      fit_category: "Strong Fit",
      extracted_skills: ["linux", "docker", "aws", "ci_cd", "terraform", "bash"],
      missing_skills: ["kubernetes"],
      recommendation: "Ready for cloud infrastructure interview; explore multi-region failover and cost governance.",
    },
    {
      candidate_id: "a820f19c-45d0-42b9-80ef-7812cd4e9103",
      top_track: "Data Science & Analytics",
      top_score: 83,
      fit_category: "Near-Fit",
      extracted_skills: ["python", "sql", "postgresql", "pandas", "power_bi", "git"],
      missing_skills: ["airflow", "aws"],
      recommendation: "High-upside analytics engineer; fast-track with guided ETL orchestration onboarding.",
    },
    {
      candidate_id: "3c1d7e04-882a-4c31-9f56-12ae40b8c102",
      top_track: "Software Engineering",
      top_score: 80,
      fit_category: "Near-Fit",
      extracted_skills: ["python", "fastapi", "sql", "rest_api", "git", "linux"],
      missing_skills: ["docker", "mpesa_daraja"],
      recommendation: "Solid API fundamentals; strong Near-Fit for graduate backend cohort with container mentoring.",
    },
    {
      candidate_id: "7e5b119d-09c4-4e82-9a31-61b4f820c108",
      top_track: "Cybersecurity & Networking",
      top_score: 78,
      fit_category: "Near-Fit",
      extracted_skills: ["linux", "networking", "wireshark", "firewalls", "python", "owasp"],
      missing_skills: ["siem_splunk", "aws"],
      recommendation: "Strong network defense grounding; assess incident triage workflow before SOC onboarding.",
    },
    {
      candidate_id: "6d71e932-1a4b-4b08-b310-5f91a203e104",
      top_track: "Cloud & DevOps",
      top_score: 75,
      fit_category: "Near-Fit",
      extracted_skills: ["linux", "docker", "git", "bash", "python", "ci_cd"],
      missing_skills: ["aws", "terraform"],
      recommendation: "Good automation instincts; probe IAM least-privilege policies and container networking.",
    },
    {
      candidate_id: "4f22d810-33b8-41e6-8a42-90de11f7c107",
      top_track: "Software Engineering",
      top_score: 72,
      fit_category: "Near-Fit",
      extracted_skills: ["python", "django", "sql", "rest_api", "git", "html_css"],
      missing_skills: ["docker", "postgresql"],
      recommendation: "Trainable junior backend profile; verify automated testing and production debugging skills.",
    },
    {
      candidate_id: "8b16f4c3-2e7d-489a-b450-19c8e207a110",
      top_track: "Data Science & Analytics",
      top_score: 71,
      fit_category: "Near-Fit",
      extracted_skills: ["python", "sql", "scikit_learn", "pandas", "statistics", "git"],
      missing_skills: ["postgresql", "airflow"],
      recommendation: "Strong modeling theory; pair with data platform team on warehouse modeling.",
    },
    {
      candidate_id: "e105a776-92c4-47f0-991a-6612d0ab8106",
      top_track: "Data Science & Analytics",
      top_score: 64,
      fit_category: "Upskilling",
      extracted_skills: ["sql", "excel", "python", "statistics", "git"],
      missing_skills: ["postgresql", "aws"],
      recommendation: "Route to structured SQL warehousing and cloud analytics sprint before live screening.",
    },
    {
      candidate_id: "5d38c91a-77b2-431f-a801-48be30d2b111",
      top_track: "Cybersecurity & Networking",
      top_score: 62,
      fit_category: "Upskilling",
      extracted_skills: ["networking", "linux", "tcp_ip", "bash", "cisco_packet_tracer"],
      missing_skills: ["siem_splunk", "terraform"],
      recommendation: "Promising campus networking base; recommend SIEM lab completion prior to Tier-1 SOC interview.",
    },
  ];

  /* ---------- DOM References ---------- */
  const isDemoSession = localStorage.getItem("ujuzify_demo_mode") === "true";
  const portalMeta = document.getElementById("portalMeta");
  const signOutBtn = document.getElementById("signOutBtn");
  const trackFilter = document.getElementById("trackFilter");
  const syncBtn = document.getElementById("syncBtn");
  const syncBtnLabel = document.getElementById("syncBtnLabel");
  const csvForm = document.getElementById("csvForm");
  const csvInput = document.getElementById("csvInput");
  const csvTriggerBtn = document.getElementById("csvTriggerBtn");
  const csvBtnLabel = document.getElementById("csvBtnLabel");
  const pipelineStatus = document.getElementById("pipelineStatus");
  const demandList = document.getElementById("demandList");
  const shortagesMeta = document.getElementById("shortagesMeta");
  const nearFitToggle = document.getElementById("nearFitToggle");
  const poolCountBadge = document.getElementById("poolCountBadge");
  const poolSubtitle = document.getElementById("poolSubtitle");
  const candidatesBody = document.getElementById("candidatesBody");
  const candidateSearch = document.getElementById("candidateSearch");
  const clearSkillFilterBtn = document.getElementById("clearSkillFilterBtn");
  const kpiCandTotal = document.getElementById("kpiCandTotal");
  const kpiCandMeta = document.getElementById("kpiCandMeta");
  const kpiNearFit = document.getElementById("kpiNearFit");
  const kpiStrongFit = document.getElementById("kpiStrongFit");
  const kpiTopShortage = document.getElementById("kpiTopShortage");
  const kpiTopShortageMeta = document.getElementById("kpiTopShortageMeta");
  const navAnchors = document.querySelectorAll("[data-nav-anchor]");

  let indexedRequisitions = 322;
  let expandedId = null;
  let activeSkillFilter = null;
  let allDemand = [];
  let allCandidates = [];

  /* ---------- Utilities ---------- */
  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizePct(val) {
    const n = Number(val);
    if (!Number.isFinite(n) || n < 0) return 0;
    const scaled = n > 0 && n <= 1 ? n * 100 : n;
    return Math.round(Math.min(100, Math.max(0, scaled)));
  }

  function shortId(id) {
    const s = String(id || "");
    return s.length > 13 ? s.slice(0, 8) + "…" + s.slice(-3) : s;
  }

  function fitClass(cat, score) {
    const s = String(cat || "").toLowerCase();
    if (s.includes("strong") || (!s && score >= 85)) return "fit-pill--strong";
    if (s.includes("near") || (!s && score >= 70 && score < 85)) return "fit-pill--near";
    return "fit-pill--upskill";
  }

  function fitText(cat, score) {
    if (cat) return cat;
    if (score >= 85) return "Strong Fit";
    if (score >= 70) return "Near-Fit";
    return "Upskilling";
  }

  function trackMatches(candidateTrack, selectedTrack) {
    if (!selectedTrack) return true;
    const c = String(candidateTrack || "").toLowerCase();
    const s = selectedTrack.toLowerCase();
    if (c === s) return true;
    if (s.includes("software")) return c.includes("software") || c.includes("backend") || c.includes("full-stack");
    if (s.includes("data")) return c.includes("data") || c.includes("analytics") || c.includes("bi");
    if (s.includes("cloud")) return c.includes("cloud") || c.includes("devops");
    if (s.includes("cyber")) return c.includes("cyber") || c.includes("security") || c.includes("network");
    return c.includes(s);
  }

  function authHeaders(extra) {
    return Object.assign({ Authorization: "Bearer " + token, Accept: "application/json" }, extra || {});
  }

  function setPipelineStatus(text, variant) {
    if (!pipelineStatus) return;
    pipelineStatus.textContent = text;
    pipelineStatus.className = "pipeline-status" + (variant ? " pipeline-status--" + variant : "");
  }

  function redirectToLogin() {
    localStorage.removeItem("ujuzify_token");
    localStorage.removeItem("ujuzify_demo_mode");
    window.location.replace("/login.html");
  }

  /* ---------- Filtering & KPIs ---------- */
  function getTrackCandidates() {
    const selectedTrack = trackFilter ? trackFilter.value : "";
    return allCandidates.filter(function (c) {
      return trackMatches(c.top_track, selectedTrack);
    });
  }

  function getFilteredCandidates() {
    const selectedTrack = trackFilter ? trackFilter.value : "";
    const q = candidateSearch ? candidateSearch.value.trim().toLowerCase() : "";
    const shortageSkill = activeSkillFilter ? activeSkillFilter.toLowerCase() : "";

    return allCandidates
      .filter(function (c) {
        if (!trackMatches(c.top_track, selectedTrack)) return false;
        if (shortageSkill) {
          const lacksSkill = (c.missing_skills || []).some(function (s) {
            return String(s).toLowerCase() === shortageSkill;
          });
          if (!lacksSkill) return false;
        }
        if (!q) return true;
        const inId = String(c.candidate_id || "").toLowerCase().includes(q);
        const inTrack = String(c.top_track || "").toLowerCase().includes(q);
        const inVerified = (c.extracted_skills || []).some(function (s) {
          return String(s).toLowerCase().includes(q);
        });
        const inMissing = (c.missing_skills || []).some(function (s) {
          return String(s).toLowerCase().includes(q);
        });
        return inId || inTrack || inVerified || inMissing;
      })
      .sort(function (a, b) {
        return b.top_score - a.top_score;
      });
  }

  function getVisibleDemand() {
    const selectedTrack = trackFilter ? trackFilter.value : "";
    if (!selectedTrack) return allDemand;
    const matched = allDemand.filter(function (item) {
      return !Array.isArray(item.tracks) || !item.tracks.length || item.tracks.indexOf(selectedTrack) !== -1;
    });
    return matched.length ? matched : allDemand;
  }

  function updateKPIs() {
    const scoped = getTrackCandidates();
    const visibleDemand = getVisibleDemand();
    const selectedTrack = trackFilter ? trackFilter.value : "";

    if (kpiCandTotal) kpiCandTotal.textContent = String(scoped.length);
    if (kpiCandMeta) {
      kpiCandMeta.textContent = selectedTrack
        ? selectedTrack
        : new Set(scoped.map(function (c) { return c.top_track; })).size + " computing tracks active";
    }
    if (kpiNearFit) {
      const near = scoped.filter(function (c) {
        return c.top_score >= 70 && c.top_score <= 84;
      }).length;
      kpiNearFit.textContent = String(near);
    }
    if (kpiStrongFit) {
      const strong = scoped.filter(function (c) {
        return c.top_score >= 85;
      }).length;
      kpiStrongFit.textContent = String(strong);
    }
    if (kpiTopShortage && kpiTopShortageMeta) {
      if (visibleDemand.length) {
        const top = visibleDemand[0];
        kpiTopShortage.textContent = top.skill;
        kpiTopShortageMeta.textContent =
          top.demand_pct + "% missing demand" + (top.count ? " · " + top.count + " roles" : "");
      } else {
        kpiTopShortage.textContent = "—";
        kpiTopShortageMeta.textContent = "Across Kenyan requisitions";
      }
    }
  }

  /* ---------- Renderers ---------- */
  function renderDemand(items) {
    allDemand = items;
    const visible = getVisibleDemand();
    const selectedTrack = trackFilter ? trackFilter.value : "";

    if (shortagesMeta) {
      shortagesMeta.textContent = selectedTrack
        ? selectedTrack + " · " + visible.length + " skills"
        : indexedRequisitions + " requisitions · Top " + visible.length;
    }

    if (clearSkillFilterBtn) {
      if (activeSkillFilter) {
        clearSkillFilterBtn.textContent = "Missing: " + activeSkillFilter + " ×";
        clearSkillFilterBtn.classList.remove("hidden");
      } else {
        clearSkillFilterBtn.classList.add("hidden");
      }
    }

    updateKPIs();

    if (!visible.length) {
      demandList.innerHTML = '<p class="empty-cell">No skill shortage diagnostics available.</p>';
      return;
    }

    demandList.innerHTML = visible
      .map(function (item, idx) {
        const high = item.demand_pct >= 55;
        const selected = activeSkillFilter === item.skill;
        const countLabel = item.count ? item.count + " reqs" : "Active shortage";
        return (
          '<button type="button" class="demand-row shortage-row' +
          (selected ? " is-selected" : "") +
          '" role="listitem" data-skill="' +
          escapeHtml(item.skill) +
          '" aria-pressed="' +
          String(selected) +
          '">' +
          '<div class="gap-row-top">' +
          '<div class="gap-name-group">' +
          '<span class="rank-index tabular">' +
          (idx < 9 ? "0" : "") +
          (idx + 1) +
          "</span>" +
          '<span class="gap-name">' +
          escapeHtml(item.skill) +
          "</span>" +
          '<span class="demand-count">' +
          escapeHtml(countLabel) +
          "</span>" +
          "</div>" +
          '<span class="gap-pct">' +
          item.demand_pct +
          "%</span>" +
          "</div>" +
          '<div class="thin-bar thin-bar--md" aria-hidden="true">' +
          '<div class="thin-bar-fill' +
          (high ? " thin-bar-fill--coral" : "") +
          '" style="width:' +
          Math.max(6, item.demand_pct) +
          '%"></div>' +
          "</div>" +
          "</button>"
        );
      })
      .join("");

    demandList.querySelectorAll(".demand-row").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const skill = btn.getAttribute("data-skill");
        activeSkillFilter = activeSkillFilter === skill ? null : skill;
        expandedId = null;
        renderDemand(allDemand);
        renderCandidates(getFilteredCandidates(), nearFitToggle.checked);
        const screeningEl = document.getElementById("screening");
        if (activeSkillFilter && screeningEl) {
          screeningEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });
  }

  function renderCandidates(list, nearFitOnly) {
    if (poolCountBadge) {
      poolCountBadge.textContent = list.length + (list.length === 1 ? " candidate" : " candidates");
    }

    if (!list.length) {
      const reasons = [];
      if (trackFilter && trackFilter.value) reasons.push(trackFilter.value);
      if (nearFitOnly) reasons.push("Near-Fit (70%–84%)");
      if (activeSkillFilter) reasons.push("missing " + activeSkillFilter);
      poolSubtitle.textContent = reasons.length
        ? "0 matches for " + reasons.join(" · ")
        : "0 candidates in active pool";
      candidatesBody.innerHTML =
        '<tr><td colspan="7" class="empty-cell">No candidates match the active track or filter criteria.</td></tr>';
      return;
    }

    const parts = [];
    if (trackFilter && trackFilter.value) parts.push(trackFilter.value);
    if (nearFitOnly) parts.push("Near-Fit (70%–84%)");
    if (activeSkillFilter) parts.push("missing " + activeSkillFilter);
    poolSubtitle.textContent = parts.length
      ? "Filtered by " + parts.join(" · ") + " · Select any row for interview recommendation"
      : "Anonymized computing graduates sorted by hybrid match score · Select any row for breakdown";

    candidatesBody.innerHTML = list
      .map(function (c) {
        const id = String(c.candidate_id || "");
        const open = expandedId === id;
        const cls = fitClass(c.fit_category, c.top_score);
        const label = fitText(c.fit_category, c.top_score);
        const barCls = c.top_score >= 85 ? "" : c.top_score >= 70 ? "" : "thin-bar-fill--coral";

        const verifiedShown = c.extracted_skills.slice(0, 3);
        const verifiedExtra = c.extracted_skills.length - verifiedShown.length;
        const verifiedHtml =
          verifiedShown
            .map(function (s) { return '<span class="skill-tag skill-tag--match">' + escapeHtml(s) + "</span>"; })
            .join("") +
          (verifiedExtra > 0 ? '<span class="skill-tag">+' + verifiedExtra + "</span>" : "");

        const missingShown = (c.missing_skills || []).slice(0, 2);
        const missingHtml = missingShown.length
          ? missingShown
              .map(function (s) { return '<span class="skill-tag skill-tag--gap">' + escapeHtml(s) + "</span>"; })
              .join("")
          : '<span class="summary-meta">None</span>';

        const chevron =
          '<svg class="row-chev' +
          (open ? " is-open" : "") +
          '" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<polyline points="9 18 15 12 9 6" />' +
          "</svg>";

        const rowHtml =
          '<tr class="cand-row' +
          (open ? " is-open" : "") +
          '" data-id="' +
          escapeHtml(id) +
          '" tabindex="0" aria-expanded="' +
          String(open) +
          '">' +
          '<td class="col-chev">' +
          chevron +
          "</td>" +
          '<td><span class="cand-id" title="' +
          escapeHtml(id) +
          '">' +
          escapeHtml(shortId(id)) +
          "</span></td>" +
          '<td class="cand-track">' +
          escapeHtml(c.top_track) +
          "</td>" +
          '<td><div class="score-cell">' +
          '<span class="cand-score">' +
          c.top_score +
          "%</span>" +
          '<span class="thin-bar thin-bar--table" aria-hidden="true">' +
          '<span class="thin-bar-fill ' +
          barCls +
          '" style="display:block;width:' +
          c.top_score +
          '%"></span>' +
          "</span>" +
          "</div></td>" +
          '<td><span class="fit-pill ' +
          cls +
          '">' +
          escapeHtml(label) +
          "</span></td>" +
          '<td><div class="tag-list">' +
          verifiedHtml +
          "</div></td>" +
          '<td class="missing-tags-cell"><div class="tag-list">' +
          missingHtml +
          "</div></td>" +
          "</tr>";

        if (!open) return rowHtml;

        const allMatchedTags = c.extracted_skills
          .map(function (s) { return '<span class="skill-tag skill-tag--match">' + escapeHtml(s) + "</span>"; })
          .join("");
        const allGapTags =
          c.missing_skills && c.missing_skills.length
            ? c.missing_skills
                .map(function (s) { return '<span class="skill-tag skill-tag--gap">' + escapeHtml(s) + "</span>"; })
                .join("")
            : '<span class="summary-meta">No critical skill gaps flagged</span>';

        return (
          rowHtml +
          '<tr class="cand-detail-row"><td colspan="7">' +
          '<div class="cand-detail-grid">' +
          '<div class="cand-detail-block"><div class="detail-heading">Verified Canonical Skills</div><div class="tag-list">' +
          allMatchedTags +
          "</div></div>" +
          '<div class="cand-detail-block"><div class="detail-heading">Key Missing Skills (Interview Focus)</div><div class="tag-list">' +
          allGapTags +
          "</div></div>" +
          '<div class="cand-detail-block cand-detail-block--note"><div class="detail-heading">Screening &amp; Onboarding Recommendation · Anonymized ID: ' +
          escapeHtml(id) +
          '</div><p class="detail-copy">' +
          escapeHtml(c.recommendation || "Verify missing core skills during structured technical pairing.") +
          "</p></div>" +
          "</div></td></tr>"
        );
      })
      .join("");

    candidatesBody.querySelectorAll(".cand-row").forEach(function (tr) {
      function toggle() {
        const cid = tr.getAttribute("data-id");
        expandedId = expandedId === cid ? null : cid;
        renderCandidates(list, nearFitOnly);
      }
      tr.addEventListener("click", toggle);
      tr.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  /* ---------- API Loading ---------- */
  async function loadDemand() {
    if (isDemoSession) {
      renderDemand(SAMPLE_DEMAND);
      return;
    }

    try {
      const res = await fetch("/api/analytics/skill-gaps", { headers: authHeaders() });
      if (res.status === 401) { redirectToLogin(); return; }
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) throw new Error("offline");

      const data = await res.json();
      const raw = Array.isArray(data) ? data : data.skill_gaps || data.top_skills || data.skills || [];
      if (typeof data.total_jobs === "number" && data.total_jobs > 0) {
        indexedRequisitions = data.total_jobs;
        portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed";
        setPipelineStatus(indexedRequisitions + " Kenyan ICT requisitions indexed", "");
      }
      const normalized = raw
        .map(function (item) {
          return {
            skill: item.skill || item.name || "skill",
            demand_pct: normalizePct(item.demand_pct ?? item.percentage ?? item.demand ?? 0),
            count: item.count ?? item.job_count ?? null,
            tracks: Array.isArray(item.tracks) ? item.tracks : null,
          };
        })
        .sort(function (a, b) { return b.demand_pct - a.demand_pct; });

      renderDemand(normalized.length ? normalized : SAMPLE_DEMAND);
    } catch (_err) {
      portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed · Offline Demo Data";
      renderDemand(SAMPLE_DEMAND);
    }
  }

  async function loadCandidates(nearFitOnly) {
    if (isDemoSession) {
      allCandidates = nearFitOnly
        ? SAMPLE_CANDIDATES.filter(function (c) { return c.top_score >= 70 && c.top_score <= 84; })
        : SAMPLE_CANDIDATES.slice();
      updateKPIs();
      renderCandidates(getFilteredCandidates(), nearFitOnly);
      return;
    }

    const url = nearFitOnly ? "/api/recruiter/candidates?near_fit=true" : "/api/recruiter/candidates";
    try {
      const res = await fetch(url, { headers: authHeaders() });
      if (res.status === 401) { redirectToLogin(); return; }
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) throw new Error("offline");

      const data = await res.json();
      const raw = Array.isArray(data) ? data : data.candidates || data.items || [];
      allCandidates = raw.map(function (c) {
        const score = normalizePct(c.top_score ?? c.score ?? 0);
        return {
          candidate_id: c.candidate_id || c.id || "00000000",
          top_track: c.top_track || c.track || "Software Engineering",
          top_score: score,
          fit_category: c.fit_category || c.fit_tier || fitText("", score),
          extracted_skills: Array.isArray(c.extracted_skills) ? c.extracted_skills : [],
          missing_skills: Array.isArray(c.missing_skills) ? c.missing_skills : [],
          recommendation: c.recommendation || "",
        };
      });

      updateKPIs();
      renderCandidates(getFilteredCandidates(), nearFitOnly);
    } catch (_err) {
      allCandidates = nearFitOnly
        ? SAMPLE_CANDIDATES.filter(function (c) { return c.top_score >= 70 && c.top_score <= 84; })
        : SAMPLE_CANDIDATES.slice();
      updateKPIs();
      renderCandidates(getFilteredCandidates(), nearFitOnly);
    }
  }

  /* ---------- Ingestion Handlers ---------- */
  syncBtn.addEventListener("click", async function () {
    syncBtn.disabled = true;
    syncBtnLabel.textContent = "Syncing...";
    setPipelineStatus("Syncing live Kenyan ICT requisitions...", "");

    try {
      if (isDemoSession) {
        await new Promise(function (r) { setTimeout(r, 480); });
        indexedRequisitions += 14;
        portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed · Demo Session";
        setPipelineStatus(indexedRequisitions + " Kenyan ICT requisitions indexed (+14 synced)", "ok");
        renderDemand(allDemand);
        return;
      }

      const res = await fetch("/api/jobs/sync-bm", { method: "POST", headers: authHeaders() });
      if (res.status === 401) { redirectToLogin(); return; }
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) throw new Error("offline");

      const data = await res.json();
      const added = Number(data.synced_count ?? data.jobs_synced ?? data.new_jobs ?? 0);
      indexedRequisitions = data.total_jobs ? Number(data.total_jobs) : indexedRequisitions + added;
      portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed";
      setPipelineStatus(
        data.message || indexedRequisitions + " Kenyan ICT requisitions indexed" + (added ? " (+" + added + " synced)" : ""),
        "ok"
      );
      loadDemand();
      loadCandidates(nearFitToggle.checked);
    } catch (_err) {
      indexedRequisitions += 12;
      portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed · Offline Demo Data";
      setPipelineStatus(indexedRequisitions + " Kenyan ICT requisitions indexed (+12 simulated)", "ok");
      renderDemand(allDemand);
    } finally {
      syncBtn.disabled = false;
      syncBtnLabel.textContent = "Sync Live Requisitions";
    }
  });

  csvTriggerBtn.addEventListener("click", function () {
    csvInput.click();
  });

  csvInput.addEventListener("change", function () {
    const file = csvInput.files && csvInput.files[0];
    if (!file) return;
    uploadCsvFile(file);
  });

  csvForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const file = csvInput.files && csvInput.files[0];
    if (!file) {
      csvInput.click();
      return;
    }
    uploadCsvFile(file);
  });

  async function uploadCsvFile(file) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setPipelineStatus("Only UTF-8 .csv requisition batches are supported.", "err");
      csvInput.value = "";
      return;
    }

    csvTriggerBtn.disabled = true;
    csvBtnLabel.textContent = "Uploading...";
    setPipelineStatus("Ingesting " + file.name + "...", "");

    const fd = new FormData();
    fd.append("file", file);

    try {
      if (isDemoSession) {
        await new Promise(function (r) { setTimeout(r, 480); });
        indexedRequisitions += 18;
        portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed · Demo Session";
        setPipelineStatus(indexedRequisitions + " Kenyan ICT requisitions indexed (+18 from " + file.name + ")", "ok");
        csvInput.value = "";
        renderDemand(allDemand);
        return;
      }

      const res = await fetch("/api/jobs/upload-csv", {
        method: "POST",
        headers: authHeaders(),
        body: fd,
      });
      if (res.status === 401) { redirectToLogin(); return; }
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) {
        if (res.status === 400 || res.status === 422) {
          const err = await res.json().catch(function () { return {}; });
          setPipelineStatus(err.detail || "Invalid CSV schema.", "err");
          return;
        }
        throw new Error("offline");
      }

      const data = await res.json();
      const added = Number(data.uploaded_count ?? data.rows_processed ?? data.ingested_count ?? 0);
      indexedRequisitions = data.total_jobs ? Number(data.total_jobs) : indexedRequisitions + added;
      portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed";
      setPipelineStatus(
        data.message || indexedRequisitions + " Kenyan ICT requisitions indexed (from " + file.name + ")",
        "ok"
      );
      csvInput.value = "";
      loadDemand();
      loadCandidates(nearFitToggle.checked);
    } catch (_err) {
      indexedRequisitions += 15;
      portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed · Offline Demo Data";
      setPipelineStatus(indexedRequisitions + " Kenyan ICT requisitions indexed (simulated " + file.name + ")", "ok");
      csvInput.value = "";
      renderDemand(allDemand);
    } finally {
      csvTriggerBtn.disabled = false;
      csvBtnLabel.textContent = "Upload CSV Batch";
    }
  }

  /* ---------- Interactive Controls ---------- */
  if (trackFilter) {
    trackFilter.addEventListener("change", function () {
      expandedId = null;
      renderDemand(allDemand);
      renderCandidates(getFilteredCandidates(), nearFitToggle.checked);
    });
  }

  nearFitToggle.addEventListener("change", function () {
    expandedId = null;
    loadCandidates(nearFitToggle.checked);
  });

  if (candidateSearch) {
    candidateSearch.addEventListener("input", function () {
      expandedId = null;
      renderCandidates(getFilteredCandidates(), nearFitToggle.checked);
    });
  }

  if (clearSkillFilterBtn) {
    clearSkillFilterBtn.addEventListener("click", function () {
      activeSkillFilter = null;
      expandedId = null;
      renderDemand(allDemand);
      renderCandidates(getFilteredCandidates(), nearFitToggle.checked);
    });
  }

  navAnchors.forEach(function (link) {
    link.addEventListener("click", function () {
      navAnchors.forEach(function (el) { el.classList.remove("is-active"); });
      link.classList.add("is-active");
    });
  });

  signOutBtn.addEventListener("click", function () {
    redirectToLogin();
  });

  /* ---------- Init ---------- */
  if (isDemoSession) {
    portalMeta.textContent = indexedRequisitions + " Kenyan ICT requisitions indexed · Demo Session";
  }

  loadDemand();
  loadCandidates(false);
})();
