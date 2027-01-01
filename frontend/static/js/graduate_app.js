/**
 * Ujuzify — Graduate Career & Skill-Gap Workspace
 * Pure ES6+ Vanilla JavaScript (Zero External Dependencies)
 */

(function () {
  "use strict";

  /* ---------- Graduate Diagnostic Engine ---------- */
  const MAX_BYTES = 5 * 1024 * 1024;
  const ALLOWED_EXT = [".pdf", ".docx"];

  const SAMPLE_REPORT = {
    experience_level: "Internship & Graduate",
    fit_category: "Near-Fit",
    top_score: 79,
    extracted_skills: [
      "python",
      "fastapi",
      "postgresql",
      "sql",
      "git",
      "rest_apis",
      "javascript",
      "linux",
      "html_css",
      "unit_testing",
    ],
    career_tracks: [
      {
        track_name: "Backend Software Engineer",
        score: 79,
        matched_count: 8,
        total_required: 11,
      },
      {
        track_name: "Data Engineer & Analytics",
        score: 68,
        matched_count: 6,
        total_required: 10,
      },
      {
        track_name: "Full-Stack Web Developer",
        score: 64,
        matched_count: 7,
        total_required: 11,
      },
    ],
    skill_gaps: [
      {
        skill: "docker",
        demand_pct: 73,
        priority: "critical",
        recommended_milestone:
          "Containerize a FastAPI + PostgreSQL service with a multi-stage Dockerfile and docker-compose.yml.",
      },
      {
        skill: "ci_cd",
        demand_pct: 61,
        priority: "critical",
        recommended_milestone:
          "Add a GitHub Actions workflow running automated tests, linting, and container builds on pull requests.",
      },
      {
        skill: "redis",
        demand_pct: 47,
        priority: "secondary",
        recommended_milestone:
          "Implement response caching and rate limiting in front of an M-Pesa callback webhook endpoint.",
      },
      {
        skill: "aws",
        demand_pct: 43,
        priority: "secondary",
        recommended_milestone:
          "Deploy an API with managed PostgreSQL, IAM least-privilege roles, and structured application logging.",
      },
      {
        skill: "pytest",
        demand_pct: 38,
        priority: "secondary",
        recommended_milestone:
          "Write integration tests covering auth and CRUD routes with httpx AsyncClient targeting 80% coverage.",
      },
    ],
    matched_jobs: [
      {
        title: "Junior Backend Engineer (Python / FastAPI)",
        company: "Cellulant Kenya",
        location: "Nairobi",
        work_type: "Hybrid",
        experience_level: "Entry level",
        match_score: 84,
        matched_skills: ["python", "fastapi", "postgresql", "rest_apis", "git"],
        track: "Backend Software Engineer",
      },
      {
        title: "Graduate Software Engineer",
        company: "Safaricom PLC",
        location: "Nairobi",
        work_type: "Full Time",
        experience_level: "Internship & Graduate",
        match_score: 81,
        matched_skills: ["python", "sql", "linux", "git", "unit_testing"],
        track: "Backend Software Engineer",
      },
      {
        title: "Junior Data & BI Engineer",
        company: "M-KOPA Labs",
        location: "Nairobi",
        work_type: "Hybrid",
        experience_level: "Entry level",
        match_score: 74,
        matched_skills: ["python", "sql", "postgresql", "git"],
        track: "Data Engineer & Analytics",
      },
      {
        title: "Software Developer — Payments API",
        company: "PesaPal",
        location: "Nairobi",
        work_type: "Full Time",
        experience_level: "Entry level",
        match_score: 72,
        matched_skills: ["python", "rest_apis", "sql", "linux", "javascript"],
        track: "Backend Software Engineer",
      },
      {
        title: "Associate Full-Stack Developer",
        company: "Wasoko",
        location: "Remote",
        work_type: "Remote",
        experience_level: "Internship & Graduate",
        match_score: 68,
        matched_skills: ["javascript", "html_css", "rest_apis", "git", "sql"],
        track: "Full-Stack Web Developer",
      },
      {
        title: "Analytics Engineer Trainee",
        company: "Equity Group Holdings",
        location: "Nairobi",
        work_type: "Full Time",
        experience_level: "Internship & Graduate",
        match_score: 65,
        matched_skills: ["sql", "postgresql", "python", "git"],
        track: "Data Engineer & Analytics",
      },
    ],
  };

  /* ---------- DOM References ---------- */
  const form = document.getElementById("analyzeForm");
  const dropzone = document.getElementById("cvDropzone");
  const fileInput = document.getElementById("cvFileInput");
  const dropzoneName = document.getElementById("dropzoneName");
  const dropzoneLimit = document.getElementById("dropzoneLimit");
  const experienceSelect = document.getElementById("experienceLevel");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const analyzeBtnLabel = document.getElementById("analyzeBtnLabel");
  const loadSampleBtn = document.getElementById("loadSampleBtn");
  const clearReportBtn = document.getElementById("clearReportBtn");
  const statusLine = document.getElementById("statusLine");

  const workspace = document.getElementById("workspace");
  const idleState = document.getElementById("idleState");
  const resultsSection = document.getElementById("resultsSection");
  const fitPill = document.getElementById("fitPill");
  const topScoreText = document.getElementById("topScoreText");
  const expMetaText = document.getElementById("expMetaText");
  const skillCountMeta = document.getElementById("skillCountMeta");
  const scoreRingFill = document.getElementById("scoreRingFill");
  const scoreRingValue = document.getElementById("scoreRingValue");
  const kpiSkillCount = document.getElementById("kpiSkillCount");
  const kpiCriticalCount = document.getElementById("kpiCriticalCount");
  const kpiRolesCount = document.getElementById("kpiRolesCount");
  const gapsCountMeta = document.getElementById("gapsCountMeta");
  const clearTrackBtn = document.getElementById("clearTrackBtn");
  const extractedSkillsList = document.getElementById("extractedSkillsList");
  const tracksGrid = document.getElementById("tracksGrid");
  const skillGapsList = document.getElementById("skillGapsList");
  const workTypeFilter = document.getElementById("workTypeFilter");
  const rolesSubtitle = document.getElementById("rolesSubtitle");
  const matchedRolesList = document.getElementById("matchedRolesList");

  let selectedFile = null;
  let currentReport = null;
  let activeTrack = null;

  /* ---------- Helpers ---------- */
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

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function resolveFit(score, explicit) {
    const text = String(explicit || "").toLowerCase();
    if (text.includes("strong")) return { label: "Strong Fit", cls: "fit-pill--strong" };
    if (text.includes("near")) return { label: "Near-Fit", cls: "fit-pill--near" };
    if (text.includes("upskill")) return { label: "Upskilling", cls: "fit-pill--upskill" };
    if (score >= 85) return { label: "Strong Fit", cls: "fit-pill--strong" };
    if (score >= 70) return { label: "Near-Fit", cls: "fit-pill--near" };
    return { label: "Upskilling", cls: "fit-pill--upskill" };
  }

  function setStatus(msg, variant) {
    statusLine.textContent = msg;
    statusLine.className = "status-inline" + (variant ? " status-inline--" + variant : "");
    statusLine.classList.remove("hidden");
  }

  function clearStatus() {
    statusLine.classList.add("hidden");
    statusLine.textContent = "";
  }

  function setBusy(busy) {
    analyzeBtn.disabled = busy;
    loadSampleBtn.disabled = busy;
    if (busy) {
      analyzeBtnLabel.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Analyzing...</span>';
      analyzeBtnLabel.style.display = "inline-flex";
      analyzeBtnLabel.style.alignItems = "center";
      analyzeBtnLabel.style.gap = "8px";
    } else {
      analyzeBtnLabel.textContent = "Analyze CV";
      analyzeBtnLabel.removeAttribute("style");
    }
  }

  function validateFile(file) {
    if (!file) return "Select a .pdf or .docx CV file first.";
    const lower = file.name.toLowerCase();
    const okExt = ALLOWED_EXT.some(function (ext) { return lower.endsWith(ext); });
    if (!okExt) return "Only .pdf and .docx files are accepted.";
    if (file.size > MAX_BYTES) return "File exceeds 5MB limit (" + formatSize(file.size) + ").";
    if (file.size === 0) return "Selected file is empty.";
    return null;
  }

  function onFileChosen(file) {
    const err = validateFile(file);
    if (err) {
      selectedFile = null;
      fileInput.value = "";
      dropzone.classList.remove("has-file");
      dropzoneName.textContent = "Drop CV or tap to browse (.pdf, .docx)";
      dropzoneLimit.textContent = "max 5MB";
      setStatus(err, "error");
      return;
    }
    clearStatus();
    selectedFile = file;
    dropzone.classList.add("has-file");
    dropzoneName.textContent = file.name;
    dropzoneLimit.textContent = formatSize(file.size);
  }

  function normalizeApiPayload(raw, expFilter) {
    const tracksRaw = raw.career_tracks || raw.top_tracks || raw.track_recommendations || raw.tracks || [];
    const tracks = tracksRaw.slice(0, 3).map(function (t) {
      return {
        track_name: t.track_name || t.name || t.track || "Computing Track",
        score: normalizePct(t.score ?? t.match_score ?? t.compatibility ?? 0),
        matched_count: t.matched_count ?? null,
        total_required: t.total_required ?? null,
      };
    });

    const skillsRaw = raw.extracted_skills || raw.skills || [];
    const extractedSkills = skillsRaw
      .map(function (s) { return typeof s === "string" ? s : s.name || s.skill || ""; })
      .filter(Boolean);

    const gapsRaw = raw.skill_gaps || raw.missing_skills || raw.prioritized_skill_gaps || raw.roadmap || [];
    const skillGaps = gapsRaw
      .map(function (g) {
        if (typeof g === "string") {
          return {
            skill: g,
            demand_pct: 0,
            priority: "secondary",
            recommended_milestone: "Build a practical project using " + g + ".",
          };
        }
        const pct = normalizePct(g.demand_pct ?? g.demand_percentage ?? g.demand ?? 0);
        return {
          skill: g.skill || g.name || "core_skill",
          demand_pct: pct,
          priority: g.priority || (pct >= 55 ? "critical" : "secondary"),
          recommended_milestone:
            g.recommended_milestone || g.milestone || g.action || "Complete a hands-on milestone for this skill.",
        };
      })
      .sort(function (a, b) { return b.demand_pct - a.demand_pct; });

    const jobsRaw = raw.matched_jobs || raw.matched_vacancies || raw.jobs || [];
    const matchedJobs = jobsRaw.map(function (j) {
      return {
        title: j.title || j.job_title || "Software & Data Role",
        company: j.company || j.company_name || "Kenya Employer",
        location: j.location || "Kenya",
        work_type: j.work_type || j.work_mode || "Full Time",
        experience_level: j.experience_level || j.seniority || expFilter || "All Levels",
        match_score: normalizePct(j.match_score ?? j.score ?? 0),
        matched_skills: Array.isArray(j.matched_skills) ? j.matched_skills : [],
        track: j.track || j.career_track || "",
      };
    });

    const topScore =
      raw.top_score !== undefined || raw.best_match_score !== undefined
        ? normalizePct(raw.top_score ?? raw.best_match_score)
        : tracks.length
          ? tracks[0].score
          : 0;

    return {
      experience_level: expFilter || raw.experience_level || "All Levels",
      fit_category: raw.fit_category || raw.fit_tier || raw.tier || "",
      top_score: topScore,
      extracted_skills: extractedSkills,
      career_tracks: tracks,
      skill_gaps: skillGaps,
      matched_jobs: matchedJobs,
    };
  }

  /* ---------- Renderers ---------- */
  const RING_CIRCUMFERENCE = 2 * Math.PI * 40;

  function renderSummary(report) {
    const tier = resolveFit(report.top_score, report.fit_category);
    fitPill.textContent = tier.label;
    fitPill.className = "fit-pill " + tier.cls;
    topScoreText.textContent = report.top_score + "% top match";
    expMetaText.textContent = report.experience_level || "All Levels";
    skillCountMeta.textContent = "(" + report.extracted_skills.length + ")";

    const criticalCount = report.skill_gaps.filter(function (g) {
      return g.priority === "critical" || g.demand_pct >= 55;
    }).length;

    if (kpiSkillCount) kpiSkillCount.textContent = String(report.extracted_skills.length);
    if (kpiCriticalCount) kpiCriticalCount.textContent = String(criticalCount);
    if (kpiRolesCount) kpiRolesCount.textContent = String(report.matched_jobs.length);

    if (scoreRingValue) scoreRingValue.textContent = report.top_score + "%";
    if (scoreRingFill) {
      const strokeCls =
        tier.cls === "fit-pill--strong"
          ? "score-ring-fill score-ring-fill--strong"
          : tier.cls === "fit-pill--near"
            ? "score-ring-fill score-ring-fill--teal"
            : "score-ring-fill score-ring-fill--coral";
      scoreRingFill.setAttribute("class", strokeCls);
      scoreRingFill.style.strokeDasharray = RING_CIRCUMFERENCE.toFixed(2);
      const targetOffset = RING_CIRCUMFERENCE * (1 - report.top_score / 100);
      scoreRingFill.style.strokeDashoffset = RING_CIRCUMFERENCE.toFixed(2);
      requestAnimationFrame(function () {
        scoreRingFill.style.strokeDashoffset = targetOffset.toFixed(2);
      });
    }

    if (!report.extracted_skills.length) {
      extractedSkillsList.innerHTML = '<span class="summary-meta">No canonical skills detected.</span>';
      return;
    }

    extractedSkillsList.innerHTML = report.extracted_skills
      .map(function (skill) { return '<span class="skill-tag">' + escapeHtml(skill) + "</span>"; })
      .join("");
  }

  function renderTracks(report) {
    if (!report.career_tracks.length) {
      tracksGrid.innerHTML = '<p class="empty-cell">No career track rankings returned.</p>';
      return;
    }

    tracksGrid.innerHTML = report.career_tracks
      .map(function (track, idx) {
        const selected = activeTrack === track.track_name;
        const ratio =
          track.matched_count !== null && track.total_required !== null
            ? track.matched_count + "/" + track.total_required + " skills"
            : "Market benchmark";
        const barCls = idx === 0 ? "thin-bar-fill--coral" : "";
        return (
          '<button type="button" class="track-card' +
          (selected ? " is-selected" : "") +
          (idx === 0 ? " is-top" : "") +
          '" data-track="' +
          escapeHtml(track.track_name) +
          '" aria-pressed="' +
          String(selected) +
          '">' +
          '<span class="track-kicker"><span class="track-rank tabular">0' +
          (idx + 1) +
          "</span><span>" +
          escapeHtml(selected ? "Filtering roles" : ratio) +
          "</span></span>" +
          '<span class="track-title">' +
          escapeHtml(track.track_name) +
          "</span>" +
          '<span class="track-score-row">' +
          '<span class="track-score">' +
          track.score +
          "%</span>" +
          '<span class="track-ratio-sub">' +
          escapeHtml(idx === 0 ? "Best fit" : "Match") +
          "</span>" +
          "</span>" +
          '<span class="thin-bar thin-bar--md" role="progressbar" aria-valuenow="' +
          track.score +
          '" aria-valuemin="0" aria-valuemax="100">' +
          '<span class="thin-bar-fill ' +
          barCls +
          '" style="display:block;width:' +
          track.score +
          '%"></span>' +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    tracksGrid.querySelectorAll(".track-card").forEach(function (cell) {
      cell.addEventListener("click", function () {
        const name = cell.getAttribute("data-track");
        activeTrack = activeTrack === name ? null : name;
        renderTracks(currentReport);
        renderRoles(currentReport);
      });
    });
  }

  function renderGaps(report) {
    if (gapsCountMeta) {
      gapsCountMeta.textContent =
        report.skill_gaps.length + (report.skill_gaps.length === 1 ? " gap" : " gaps");
    }

    if (!report.skill_gaps.length) {
      skillGapsList.innerHTML = '<p class="empty-cell">No major skill gaps detected against local demand.</p>';
      return;
    }

    skillGapsList.innerHTML = report.skill_gaps
      .map(function (gap, idx) {
        const critical = gap.priority === "critical" || gap.demand_pct >= 55;
        return (
          '<div class="gap-item gap-item--card" role="listitem">' +
          '<div class="gap-row-top">' +
          '<div class="gap-name-group">' +
          '<span class="rank-index tabular">' +
          (idx < 9 ? "0" : "") +
          (idx + 1) +
          "</span>" +
          '<span class="gap-name">' +
          escapeHtml(gap.skill) +
          "</span>" +
          '<span class="gap-level' +
          (critical ? "" : " gap-level--secondary") +
          '">' +
          (critical ? "Critical" : "Secondary") +
          "</span>" +
          "</div>" +
          '<span class="gap-pct">' +
          gap.demand_pct +
          "% demand</span>" +
          "</div>" +
          '<div class="thin-bar thin-bar--md" aria-hidden="true">' +
          '<div class="thin-bar-fill' +
          (critical ? " thin-bar-fill--coral" : "") +
          '" style="width:' +
          Math.max(6, gap.demand_pct) +
          '%"></div>' +
          "</div>" +
          '<p class="gap-milestone-box">' +
          escapeHtml(gap.recommended_milestone) +
          "</p>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderRoles(report) {
    const wf = workTypeFilter.value.toLowerCase();
    const filtered = report.matched_jobs.filter(function (job) {
      const workOk = !wf || String(job.work_type || "").toLowerCase().includes(wf);
      const trackOk = !activeTrack || !job.track || job.track === activeTrack;
      return workOk && trackOk;
    });

    if (clearTrackBtn) {
      clearTrackBtn.classList.toggle("hidden", !activeTrack);
    }

    rolesSubtitle.textContent = activeTrack
      ? filtered.length + " of " + report.matched_jobs.length + " roles in " + activeTrack
      : filtered.length + " of " + report.matched_jobs.length + " roles sorted by skill overlap";

    if (!filtered.length) {
      matchedRolesList.innerHTML = '<p class="empty-cell">No matched roles for the active filter.</p>';
      return;
    }

    matchedRolesList.innerHTML = filtered
      .map(function (job) {
        const scoreCls =
          job.match_score >= 80
            ? ""
            : job.match_score >= 70
              ? " role-match--near"
              : " role-match--low";
        const barCls = job.match_score >= 80 ? "thin-bar-fill--coral" : "";
        const workLabel =
          job.location && job.location.toLowerCase() === String(job.work_type || "").toLowerCase()
            ? job.work_type
            : job.location + " · " + job.work_type;

        const tags = (job.matched_skills || [])
          .map(function (s) { return '<span class="skill-tag skill-tag--match">' + escapeHtml(s) + "</span>"; })
          .join("");

        return (
          '<article class="role-row role-row--card">' +
          '<div class="role-top">' +
          '<div class="role-main">' +
          '<h3 class="role-title">' +
          escapeHtml(job.title) +
          "</h3>" +
          '<p class="role-meta">' +
          escapeHtml(job.company) +
          " · " +
          escapeHtml(workLabel) +
          "</p>" +
          "</div>" +
          '<div class="role-score-box">' +
          '<span class="role-match' +
          scoreCls +
          '">' +
          job.match_score +
          "%</span>" +
          '<span class="thin-bar thin-bar--micro" aria-hidden="true">' +
          '<span class="thin-bar-fill ' +
          barCls +
          '" style="display:block;width:' +
          job.match_score +
          '%"></span>' +
          "</span>" +
          "</div>" +
          "</div>" +
          (tags ? '<div class="tag-list">' + tags + "</div>" : "") +
          "</article>"
        );
      })
      .join("");
  }

  function showReport(report) {
    currentReport = report;
    activeTrack = null;
    if (workspace) {
      workspace.classList.remove("is-landing");
      workspace.classList.add("is-results");
    }
    idleState.classList.add("hidden");
    resultsSection.classList.remove("hidden");
    clearReportBtn.classList.remove("hidden");
    renderSummary(report);
    renderTracks(report);
    renderGaps(report);
    renderRoles(report);
  }

  function loadSample(note) {
    const sample = Object.assign({}, SAMPLE_REPORT, {
      experience_level: experienceSelect.value || SAMPLE_REPORT.experience_level,
    });
    if (note) {
      setStatus(note, "teal");
    } else {
      setStatus("Loaded representative Kenyan software & data graduate sample.", "teal");
    }
    showReport(sample);
  }

  /* ---------- Event Bindings ---------- */
  fileInput.addEventListener("change", function () {
    if (fileInput.files && fileInput.files[0]) onFileChosen(fileInput.files[0]);
  });

  dropzone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropzone.classList.add("is-dragover");
  });

  dropzone.addEventListener("dragleave", function () {
    dropzone.classList.remove("is-dragover");
  });

  dropzone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropzone.classList.remove("is-dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileChosen(e.dataTransfer.files[0]);
    }
  });

  dropzone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  loadSampleBtn.addEventListener("click", function () { loadSample(); });

  clearReportBtn.addEventListener("click", function () {
    currentReport = null;
    activeTrack = null;
    workTypeFilter.value = "";
    resultsSection.classList.add("hidden");
    idleState.classList.remove("hidden");
    clearReportBtn.classList.add("hidden");
    if (workspace) {
      workspace.classList.remove("is-results");
      workspace.classList.add("is-landing");
    }
    clearStatus();
  });

  workTypeFilter.addEventListener("change", function () {
    if (currentReport) renderRoles(currentReport);
  });

  if (clearTrackBtn) {
    clearTrackBtn.addEventListener("click", function () {
      activeTrack = null;
      if (currentReport) {
        renderTracks(currentReport);
        renderRoles(currentReport);
      }
    });
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const err = validateFile(selectedFile);
    if (err) {
      setStatus(err, "error");
      return;
    }

    clearStatus();
    setBusy(true);

    const fd = new FormData();
    fd.append("file", selectedFile);
    fd.append("experience_level", experienceSelect.value);

    try {
      const res = await fetch("/api/graduate/analyze-cv", { method: "POST", body: fd });
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) {
        if (res.status === 400 || res.status === 422) {
          const body = await res.json().catch(function () { return {}; });
          setStatus(body.detail || "Unable to parse the uploaded CV.", "error");
          return;
        }
        loadSample("Backend API unreachable. Showing offline sample results for " + selectedFile.name + ".");
        return;
      }

      const payload = await res.json();
      setStatus("Analyzed " + selectedFile.name + " against local ICT requisitions.", "teal");
      showReport(normalizeApiPayload(payload, experienceSelect.value));
    } catch (_err) {
      loadSample("Backend API unreachable. Showing offline sample results for " + selectedFile.name + ".");
    } finally {
      setBusy(false);
    }
  });

  /* ---------- Alive Illustration Cursor Parallax ---------- */
  (function initHeroParallax() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const stage = document.querySelector(".workspace");
    const imgs = document.querySelectorAll(".hero-illustration");
    if (!stage || !imgs.length) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

    function tick() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      const moveX = (cx * 12).toFixed(2) + "px";
      const moveY = (cy * 9).toFixed(2) + "px";
      const rotX = (-cy * 3.5).toFixed(2) + "deg";
      const rotY = (cx * 4).toFixed(2) + "deg";
      imgs.forEach(function (img) {
        img.style.setProperty("--tx", moveX);
        img.style.setProperty("--ty", moveY);
        img.style.setProperty("--rx", rotX);
        img.style.setProperty("--ry", rotY);
      });
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", function (e) {
      if (!stage.classList.contains("is-landing")) return;
      if (document.documentElement.dataset.motion === "reduced") return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      kick();
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      tx = 0;
      ty = 0;
      kick();
    });

    document.addEventListener("ujuzify:prefs-changed", function (e) {
      if (e.detail && e.detail.motion === "reduced") {
        tx = 0;
        ty = 0;
        cx = 0;
        cy = 0;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        imgs.forEach(function (img) {
          img.style.removeProperty("--tx");
          img.style.removeProperty("--ty");
          img.style.removeProperty("--rx");
          img.style.removeProperty("--ry");
        });
      }
    });
  })();
})();
