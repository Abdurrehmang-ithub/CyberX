// ==========================================================================
// CyberX LMS - Dashboard & Dedicated Lesson Page Controller
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("lmsDashboardGrid")) {
    renderLMSDashboard();
  }
  const lessonRoot = document.getElementById("lessonRoot");
  if (lessonRoot) {
    const modNum = Number(lessonRoot.dataset.module);
    initLessonPage(modNum);
  }
});

function renderLMSDashboard() {
  const grid = document.getElementById("lmsDashboardGrid");
  const stats = CyberXProgress.getOverallStats();
  const state = CyberXStorage.load();

  const overallBar = document.getElementById("overallProgressBar");
  const overallText = document.getElementById("overallProgressText");
  const heroPct = document.getElementById("heroProgressPct");
  if (overallBar) overallBar.style.width = `${stats.overallPct}%`;
  if (heroPct) heroPct.textContent = `${stats.overallPct}%`;
  if (overallText) {
    overallText.textContent = stats.isAllComplete
      ? `🎉 100% Complete! (${stats.completedCount} / ${stats.totalModules} Modules Passed)`
      : `${stats.completedCount} / ${stats.totalModules} Modules Completed (${stats.overallPct}%)`;
  }

  grid.innerHTML = [1, 2, 3, 4, 5, 6, 7]
    .map((num) => {
      const mod = window.CYBERX_MODULES[num];
      const unlocked = state.unlockedModules.includes(num);
      const passed = state.passedModules.includes(num);
      const bestScore = state.highestScores[num];

      const statusBadge = passed
        ? `<span class="badge badge-emerald">✓ Passed (${bestScore}%)</span>`
        : unlocked
        ? `<span class="badge">🔓 Unlocked</span>`
        : `<span class="badge" style="color:var(--accent-rose); border-color:var(--accent-rose);">🔒 Locked</span>`;

      const quizStatus = bestScore !== undefined ? `Best Quiz Score: ${bestScore}%` : "Quiz: Not attempted";

      return `
      <div class="lms-module-card ${unlocked ? "" : "locked"}">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.65rem;">
            <span class="section-tag" style="margin:0;">Module 0${mod.num}</span>
            ${statusBadge}
          </div>
          <h3 style="font-size:1.2rem; margin-bottom:0.45rem;">${mod.title}</h3>
          <p class="card-text" style="margin-bottom:0.85rem;">${mod.description}</p>
          <div class="lms-meta-row">
            <span><i class="fa-solid fa-signal"></i> ${mod.difficulty}</span>
            <span>•</span>
            <span><i class="fa-regular fa-clock"></i> ${mod.time}</span>
            <span>•</span>
            <span>${quizStatus}</span>
          </div>
        </div>
        <div style="margin-top:1rem;">
          ${
            unlocked
              ? `<a href="${mod.file}" class="btn btn-primary" style="width:100%; justify-content:center;">Start Learning →</a>`
              : `<button class="btn btn-outline" style="width:100%; justify-content:center; opacity:0.6; cursor:not-allowed;" onclick="alert('Pass Module 0${num - 1} Quiz with 60%+ to unlock!')">🔒 Locked (Pass Module 0${num - 1})</button>`
          }
        </div>
      </div>`;
    })
    .join("");
}

function initLessonPage(modNum) {
  if (!CyberXStorage.isUnlocked(modNum)) {
    alert(`Module 0${modNum} is locked! Pass Module 0${modNum - 1} with 60%+ first.`);
    window.location.href = "learn.html";
    return;
  }

  const mod = window.CYBERX_MODULES[modNum];
  if (!mod) return;

  const state = CyberXStorage.load();
  let topicIdx = state.lessonProgress[modNum] || 0;
  if (topicIdx >= mod.topics.length) topicIdx = 0;

  function renderTopic() {
    CyberXStorage.saveLessonTopic(modNum, topicIdx);
    const topic = mod.topics[topicIdx];
    const pct = Math.round(((topicIdx + 1) / mod.topics.length) * 100);

    document.getElementById("lessonHeader").innerHTML = `
      <span class="section-tag">Module 0${mod.num} • ${mod.difficulty} • ${mod.time}</span>
      <h1 style="font-size:1.85rem; margin-bottom:0.5rem;">${mod.title}</h1>
      <p class="card-text">${mod.description}</p>
      <div class="progress-track" style="margin-top:1rem;"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;

    document.getElementById("lessonBody").innerHTML = `
      <h2 style="font-size:1.35rem; color:var(--electric-cyan); margin-bottom:0.75rem;">${topic.title}</h2>
      <p class="card-text" style="font-size:1rem; line-height:1.8; margin-bottom:1.25rem;">${topic.explanation}</p>
      <div class="card" style="margin-bottom:1rem;">
        <div class="card-title"><i class="fa-solid fa-lightbulb" style="color:var(--accent-amber);"></i> Real-World Example</div>
        <p class="card-text">${topic.example}</p>
      </div>
      <div class="lesson-note">
        <strong><i class="fa-solid fa-circle-info"></i> Important Note:</strong> ${topic.note}
      </div>
      ${
        topicIdx === mod.topics.length - 1
          ? `<div class="card" style="margin-top:1.25rem; border-color:var(--accent-emerald);">
              <div class="card-title">Module Summary</div>
              <p class="card-text">${mod.summary}</p>
            </div>`
          : ""
      }
    `;

    document.getElementById("topicCounter").textContent = `Topic ${topicIdx + 1} of ${mod.topics.length}`;
    document.getElementById("prevTopicBtn").disabled = topicIdx === 0;
    document.getElementById("nextTopicBtn").style.display = topicIdx < mod.topics.length - 1 ? "inline-flex" : "none";
    document.getElementById("startQuizBtn").href = `quiz.html?mod=${modNum}`;
  }

  document.getElementById("prevTopicBtn").addEventListener("click", () => {
    if (topicIdx > 0) {
      topicIdx--;
      renderTopic();
    }
  });

  document.getElementById("nextTopicBtn").addEventListener("click", () => {
    if (topicIdx < mod.topics.length - 1) {
      topicIdx++;
      renderTopic();
    }
  });

  renderTopic();
}
