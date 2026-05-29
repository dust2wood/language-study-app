const STORAGE_KEY = "linguadock.v1";
const DAY_MS = 24 * 60 * 60 * 1000;

const seedCards = [
  {
    id: "jp-予定",
    language: "jp",
    term: "予定",
    reading: "よてい",
    meaning: "예정, 계획",
    example: "明日の予定を確認します。",
    tag: "daily",
    due: todayOffset(-1),
    interval: 0,
    ease: 2.4,
    reviews: 0,
    correct: 0
  },
  {
    id: "jp-確認",
    language: "jp",
    term: "確認する",
    reading: "かくにんする",
    meaning: "확인하다",
    example: "メールの内容を確認してください。",
    tag: "work",
    due: todayOffset(0),
    interval: 1,
    ease: 2.5,
    reviews: 1,
    correct: 1
  },
  {
    id: "jp-遠慮",
    language: "jp",
    term: "遠慮する",
    reading: "えんりょする",
    meaning: "사양하다, 삼가다",
    example: "ご遠慮なく質問してください。",
    tag: "polite",
    due: todayOffset(0),
    interval: 0,
    ease: 2.35,
    reviews: 0,
    correct: 0
  },
  {
    id: "jp-助かります",
    language: "jp",
    term: "助かります",
    reading: "たすかります",
    meaning: "도움이 됩니다, 고맙습니다",
    example: "今日中に送っていただけると助かります。",
    tag: "business",
    due: todayOffset(1),
    interval: 2,
    ease: 2.5,
    reviews: 2,
    correct: 2
  },
  {
    id: "en-rain-check",
    language: "en",
    term: "take a rain check",
    reading: "",
    meaning: "다음 기회로 미루다",
    example: "Can I take a rain check on dinner?",
    tag: "idiom",
    due: todayOffset(-1),
    interval: 0,
    ease: 2.45,
    reviews: 0,
    correct: 0
  },
  {
    id: "en-follow-up",
    language: "en",
    term: "follow up",
    reading: "",
    meaning: "후속 조치를 하다, 다시 확인하다",
    example: "I will follow up with the client tomorrow.",
    tag: "work",
    due: todayOffset(0),
    interval: 1,
    ease: 2.4,
    reviews: 1,
    correct: 1
  },
  {
    id: "en-on-track",
    language: "en",
    term: "on track",
    reading: "",
    meaning: "순조롭게 진행 중인",
    example: "The project is still on track.",
    tag: "business",
    due: todayOffset(2),
    interval: 3,
    ease: 2.6,
    reviews: 3,
    correct: 3
  },
  {
    id: "en-nuance",
    language: "en",
    term: "nuance",
    reading: "",
    meaning: "미묘한 차이, 뉘앙스",
    example: "This word has a slightly formal nuance.",
    tag: "vocab",
    due: todayOffset(0),
    interval: 0,
    ease: 2.35,
    reviews: 0,
    correct: 0
  }
];

const kanaItems = [
  ["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"],
  ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
  ["さ", "sa"], ["し", "shi"], ["す", "su"], ["せ", "se"], ["そ", "so"],
  ["た", "ta"], ["ち", "chi"], ["つ", "tsu"], ["て", "te"], ["と", "to"],
  ["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"],
  ["は", "ha"], ["ひ", "hi"], ["ふ", "fu"], ["へ", "he"], ["ほ", "ho"],
  ["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"],
  ["や", "ya"], ["ゆ", "yu"], ["よ", "yo"],
  ["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"],
  ["わ", "wa"], ["を", "wo"], ["ん", "n"]
];

const state = loadState();
let activeView = "today";
let reviewLanguage = "all";
let listLanguage = "all";
let quizLanguage = "all";
let currentReview = null;
let currentQuiz = null;
let currentKana = null;
let answerVisible = false;

const els = {};

document.addEventListener("DOMContentLoaded", () => {
  bindElements();
  bindEvents();
  setDateLabel();
  pickReview();
  pickQuiz();
  pickKana();
  renderAll();
});

function bindElements() {
  Object.assign(els, {
    dateLabel: document.querySelector("#dateLabel"),
    globalSearch: document.querySelector("#globalSearch"),
    quickAddBtn: document.querySelector("#quickAddBtn"),
    quickAddDialog: document.querySelector("#quickAddDialog"),
    quickTerm: document.querySelector("#quickTerm"),
    quickMeaning: document.querySelector("#quickMeaning"),
    quickSaveBtn: document.querySelector("#quickSaveBtn"),
    reviewCard: document.querySelector("#reviewCard"),
    reviewLang: document.querySelector("#reviewLang"),
    reviewTag: document.querySelector("#reviewTag"),
    reviewTerm: document.querySelector("#reviewTerm"),
    reviewReading: document.querySelector("#reviewReading"),
    reviewAnswer: document.querySelector("#reviewAnswer"),
    reviewExample: document.querySelector("#reviewExample"),
    showAnswerBtn: document.querySelector("#showAnswerBtn"),
    speakReviewBtn: document.querySelector("#speakReviewBtn"),
    todayCount: document.querySelector("#todayCount"),
    streakCount: document.querySelector("#streakCount"),
    dueCount: document.querySelector("#dueCount"),
    cardCount: document.querySelector("#cardCount"),
    goalLabel: document.querySelector("#goalLabel"),
    goalBar: document.querySelector("#goalBar"),
    dueList: document.querySelector("#dueList"),
    cardList: document.querySelector("#cardList"),
    cardForm: document.querySelector("#cardForm"),
    cardLanguage: document.querySelector("#cardLanguage"),
    cardTerm: document.querySelector("#cardTerm"),
    cardReading: document.querySelector("#cardReading"),
    cardMeaning: document.querySelector("#cardMeaning"),
    cardExample: document.querySelector("#cardExample"),
    cardTag: document.querySelector("#cardTag"),
    quizTag: document.querySelector("#quizTag"),
    quizPrompt: document.querySelector("#quizPrompt"),
    choiceList: document.querySelector("#choiceList"),
    quizFeedback: document.querySelector("#quizFeedback"),
    nextQuizBtn: document.querySelector("#nextQuizBtn"),
    speakQuizBtn: document.querySelector("#speakQuizBtn"),
    kanaPrompt: document.querySelector("#kanaPrompt"),
    kanaAnswer: document.querySelector("#kanaAnswer"),
    checkKanaBtn: document.querySelector("#checkKanaBtn"),
    kanaResult: document.querySelector("#kanaResult"),
    noteForm: document.querySelector("#noteForm"),
    noteLanguage: document.querySelector("#noteLanguage"),
    noteText: document.querySelector("#noteText"),
    noteMemo: document.querySelector("#noteMemo"),
    noteList: document.querySelector("#noteList"),
    exportBtn: document.querySelector("#exportBtn"),
    importInput: document.querySelector("#importInput"),
    resetBtn: document.querySelector("#resetBtn"),
    dataBox: document.querySelector("#dataBox")
  });
}

function bindEvents() {
  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  document.querySelectorAll("[data-filter-language]").forEach((button) => {
    button.addEventListener("click", () => {
      reviewLanguage = button.dataset.filterLanguage;
      activateSegment(button, "[data-filter-language]");
      pickReview();
      renderReview();
      renderStats();
    });
  });

  document.querySelectorAll("[data-list-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      listLanguage = button.dataset.listFilter;
      activateSegment(button, "[data-list-filter]");
      renderCards();
    });
  });

  document.querySelectorAll("[data-quiz-language]").forEach((button) => {
    button.addEventListener("click", () => {
      quizLanguage = button.dataset.quizLanguage;
      activateSegment(button, "[data-quiz-language]");
      pickQuiz();
      renderQuiz();
    });
  });

  document.querySelectorAll("[data-score]").forEach((button) => {
    button.addEventListener("click", () => gradeReview(button.dataset.score));
  });

  els.showAnswerBtn.addEventListener("click", showAnswer);
  els.reviewCard.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      showAnswer();
    }
  });
  els.cardForm.addEventListener("submit", addCard);
  els.noteForm.addEventListener("submit", addNote);
  els.globalSearch.addEventListener("input", () => {
    renderCards();
    renderNotes();
  });
  els.quickAddBtn.addEventListener("click", () => {
    els.quickTerm.value = "";
    els.quickMeaning.value = "";
    els.quickAddDialog.showModal();
    els.quickTerm.focus();
  });
  els.quickSaveBtn.addEventListener("click", saveQuickCard);
  els.nextQuizBtn.addEventListener("click", () => {
    pickQuiz();
    renderQuiz();
  });
  els.speakReviewBtn.addEventListener("click", () => speak(currentReview?.term, currentReview?.language));
  els.speakQuizBtn.addEventListener("click", () => speak(currentQuiz?.term, currentQuiz?.language));
  els.checkKanaBtn.addEventListener("click", checkKana);
  els.kanaAnswer.addEventListener("keydown", (event) => {
    if (event.key === "Enter") checkKana();
  });
  els.exportBtn.addEventListener("click", exportData);
  els.importInput.addEventListener("change", importData);
  els.resetBtn.addEventListener("click", resetData);
}

function loadState() {
  const fallback = {
    cards: seedCards,
    notes: [
      {
        id: uniqueId(),
        language: "jp",
        text: "お世話になっております。",
        memo: "업무 메일 첫머리에서 자주 쓰는 표현",
        createdAt: new Date().toISOString()
      },
      {
        id: uniqueId(),
        language: "en",
        text: "Let me clarify one thing before we move on.",
        memo: "회의에서 자연스럽게 정리할 때",
        createdAt: new Date().toISOString()
      }
    ],
    stats: {
      goal: 20,
      reviewedToday: 0,
      lastStudyDate: todayKey(),
      streak: 0
    }
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.cards)) return fallback;
    return {
      cards: saved.cards,
      notes: Array.isArray(saved.notes) ? saved.notes : fallback.notes,
      stats: { ...fallback.stats, ...(saved.stats || {}) }
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderAll() {
  renderReview();
  renderStats();
  renderCards();
  renderQuiz();
  renderKana();
  renderNotes();
  renderDataBox();
}

function switchView(view) {
  activeView = view;
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.view === view);
  });
  document.querySelectorAll(".view").forEach((section) => {
    section.classList.remove("active");
  });
  document.querySelector(`#${view}View`).classList.add("active");
  document.querySelector(".topbar h1").textContent = {
    today: "오늘의 학습",
    cards: "단어장",
    quiz: "퀴즈",
    notes: "문장 노트",
    data: "백업"
  }[view];
}

function activateSegment(button, selector) {
  document.querySelectorAll(selector).forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
}

function setDateLabel() {
  els.dateLabel.textContent = new Intl.DateTimeFormat("ko-KR", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());
}

function dueCards(language = reviewLanguage) {
  const now = Date.now();
  return state.cards
    .filter((card) => language === "all" || card.language === language)
    .filter((card) => new Date(card.due).getTime() <= now)
    .sort((a, b) => new Date(a.due) - new Date(b.due));
}

function pickReview() {
  const due = dueCards();
  currentReview = due[0] || filteredCards(reviewLanguage)[0] || null;
  answerVisible = false;
}

function renderReview() {
  if (!currentReview) {
    els.reviewLang.textContent = "--";
    els.reviewTag.textContent = "empty";
    els.reviewTerm.textContent = "카드를 추가하세요";
    els.reviewReading.textContent = "";
    els.reviewAnswer.textContent = "";
    els.reviewExample.textContent = "";
    els.reviewAnswer.classList.add("hidden");
    els.reviewExample.classList.add("hidden");
    return;
  }

  els.reviewLang.textContent = currentReview.language.toUpperCase();
  els.reviewTag.textContent = currentReview.tag || "untagged";
  els.reviewTerm.textContent = currentReview.term;
  els.reviewReading.textContent = currentReview.reading || "";
  els.reviewAnswer.textContent = currentReview.meaning;
  els.reviewExample.textContent = currentReview.example || "";
  els.reviewAnswer.classList.toggle("hidden", !answerVisible);
  els.reviewExample.classList.toggle("hidden", !answerVisible || !currentReview.example);
  els.showAnswerBtn.textContent = answerVisible ? "정답 숨기기" : "정답 보기";
}

function showAnswer() {
  answerVisible = !answerVisible;
  renderReview();
}

function gradeReview(score) {
  if (!currentReview) return;
  const card = state.cards.find((item) => item.id === currentReview.id);
  if (!card) return;

  const multipliers = {
    again: 0,
    hard: 0.7,
    good: 1.8,
    easy: 2.7
  };

  const baseInterval = card.interval || 1;
  const nextInterval = score === "again" ? 0 : Math.max(1, Math.round(baseInterval * multipliers[score]));
  card.interval = nextInterval;
  card.ease = clamp((card.ease || 2.4) + ({ again: -0.22, hard: -0.08, good: 0.02, easy: 0.08 }[score]), 1.4, 3.2);
  card.due = new Date(Date.now() + (nextInterval || 0.25) * DAY_MS).toISOString();
  card.reviews = (card.reviews || 0) + 1;
  card.correct = (card.correct || 0) + (score === "again" ? 0 : 1);
  updateDailyStats();
  saveState();
  pickReview();
  renderAll();
}

function updateDailyStats() {
  const today = todayKey();
  if (state.stats.lastStudyDate !== today) {
    const yesterday = new Date(Date.now() - DAY_MS).toISOString().slice(0, 10);
    state.stats.streak = state.stats.lastStudyDate === yesterday ? (state.stats.streak || 0) + 1 : 1;
    state.stats.reviewedToday = 0;
    state.stats.lastStudyDate = today;
  }
  state.stats.reviewedToday += 1;
  if (!state.stats.streak) state.stats.streak = 1;
}

function renderStats() {
  const due = dueCards();
  const reviewed = state.stats.reviewedToday || 0;
  const goal = state.stats.goal || 20;
  els.todayCount.textContent = reviewed;
  els.streakCount.textContent = state.stats.streak || 0;
  els.dueCount.textContent = due.length;
  els.cardCount.textContent = state.cards.length;
  els.goalLabel.textContent = `${reviewed} / ${goal}`;
  els.goalBar.style.width = `${Math.min(100, Math.round((reviewed / goal) * 100))}%`;

  els.dueList.innerHTML = "";
  const items = due.slice(0, 5);
  if (!items.length) {
    els.dueList.append(emptyState("오늘 예정된 복습을 모두 끝냈습니다."));
    return;
  }
  items.forEach((card) => {
    const item = document.createElement("div");
    item.className = "mini-item";
    item.innerHTML = `
      <strong>${escapeHtml(card.term)}</strong>
      <span>${languageName(card.language)} · ${escapeHtml(card.meaning)}</span>
    `;
    els.dueList.append(item);
  });
}

function filteredCards(language = listLanguage) {
  const query = els.globalSearch?.value?.trim().toLowerCase() || "";
  return state.cards
    .filter((card) => language === "all" || card.language === language)
    .filter((card) => {
      if (!query) return true;
      return [card.term, card.reading, card.meaning, card.example, card.tag]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
}

function renderCards() {
  els.cardList.innerHTML = "";
  const cards = filteredCards();
  if (!cards.length) {
    els.cardList.append(emptyState("일치하는 카드가 없습니다."));
    return;
  }

  cards.forEach((card) => {
    const item = document.createElement("article");
    item.className = "library-card";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(card.term)}</strong>
        <span>${escapeHtml(card.reading || languageName(card.language))}</span>
        <span>${escapeHtml(card.meaning)}</span>
        <span>${escapeHtml(card.example || "")}</span>
      </div>
      <div class="card-controls">
        <button class="tiny-button" type="button" data-speak="${card.id}" aria-label="소리 듣기">♪</button>
        <button class="tiny-button delete" type="button" data-delete="${card.id}" aria-label="삭제">×</button>
      </div>
    `;
    els.cardList.append(item);
  });

  els.cardList.querySelectorAll("[data-speak]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = state.cards.find((item) => item.id === button.dataset.speak);
      speak(card?.term, card?.language);
    });
  });

  els.cardList.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.cards = state.cards.filter((item) => item.id !== button.dataset.delete);
      saveState();
      pickReview();
      pickQuiz();
      renderAll();
    });
  });
}

function addCard(event) {
  event.preventDefault();
  const card = {
    id: uniqueId(),
    language: els.cardLanguage.value,
    term: els.cardTerm.value.trim(),
    reading: els.cardReading.value.trim(),
    meaning: els.cardMeaning.value.trim(),
    example: els.cardExample.value.trim(),
    tag: els.cardTag.value.trim() || "personal",
    due: new Date().toISOString(),
    interval: 0,
    ease: 2.4,
    reviews: 0,
    correct: 0
  };
  state.cards.unshift(card);
  els.cardForm.reset();
  saveState();
  pickReview();
  pickQuiz();
  renderAll();
}

function saveQuickCard() {
  const term = els.quickTerm.value.trim();
  const meaning = els.quickMeaning.value.trim();
  if (!term || !meaning) return;
  state.cards.unshift({
    id: uniqueId(),
    language: /[\u3040-\u30ff\u3400-\u9fff]/.test(term) ? "jp" : "en",
    term,
    reading: "",
    meaning,
    example: "",
    tag: "quick",
    due: new Date().toISOString(),
    interval: 0,
    ease: 2.4,
    reviews: 0,
    correct: 0
  });
  saveState();
  els.quickAddDialog.close();
  pickReview();
  pickQuiz();
  renderAll();
}

function pickQuiz() {
  const pool = filteredCards(quizLanguage);
  currentQuiz = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}

function renderQuiz() {
  els.choiceList.innerHTML = "";
  els.quizFeedback.textContent = "";

  if (!currentQuiz) {
    els.quizTag.textContent = "empty";
    els.quizPrompt.textContent = "카드를 추가하세요";
    return;
  }

  els.quizTag.textContent = `${currentQuiz.language.toUpperCase()} · ${currentQuiz.tag || "quiz"}`;
  els.quizPrompt.textContent = currentQuiz.term;

  buildChoices(currentQuiz).forEach((choice) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", () => answerQuiz(button, choice));
    els.choiceList.append(button);
  });
}

function buildChoices(card) {
  const choices = new Set([card.meaning]);
  const pool = state.cards.filter((item) => item.id !== card.id);
  shuffle(pool).forEach((item) => {
    if (choices.size < 4) choices.add(item.meaning);
  });
  return shuffle([...choices]);
}

function answerQuiz(button, choice) {
  if (!currentQuiz) return;
  const isCorrect = choice === currentQuiz.meaning;
  els.choiceList.querySelectorAll(".choice").forEach((item) => {
    item.disabled = true;
    if (item.textContent === currentQuiz.meaning) item.classList.add("correct");
  });
  if (!isCorrect) button.classList.add("wrong");
  els.quizFeedback.textContent = isCorrect ? "정답입니다." : `정답: ${currentQuiz.meaning}`;
}

function pickKana() {
  currentKana = kanaItems[Math.floor(Math.random() * kanaItems.length)];
}

function renderKana() {
  els.kanaPrompt.textContent = currentKana?.[0] || "あ";
  els.kanaResult.textContent = "";
  els.kanaAnswer.value = "";
}

function checkKana() {
  const answer = els.kanaAnswer.value.trim().toLowerCase();
  if (!currentKana) return;
  if (answer === currentKana[1]) {
    els.kanaResult.textContent = "정답입니다.";
    pickKana();
    window.setTimeout(renderKana, 650);
  } else {
    els.kanaResult.textContent = `정답: ${currentKana[1]}`;
  }
}

function addNote(event) {
  event.preventDefault();
  state.notes.unshift({
    id: uniqueId(),
    language: els.noteLanguage.value,
    text: els.noteText.value.trim(),
    memo: els.noteMemo.value.trim(),
    createdAt: new Date().toISOString()
  });
  els.noteForm.reset();
  saveState();
  renderNotes();
  renderDataBox();
}

function renderNotes() {
  els.noteList.innerHTML = "";
  const query = els.globalSearch?.value?.trim().toLowerCase() || "";
  const notes = state.notes.filter((note) => {
    if (!query) return true;
    return `${note.text} ${note.memo}`.toLowerCase().includes(query);
  });

  if (!notes.length) {
    els.noteList.append(emptyState("저장된 문장이 없습니다."));
    return;
  }

  notes.forEach((note) => {
    const item = document.createElement("article");
    item.className = "note-card";
    item.innerHTML = `
      <strong>${escapeHtml(note.text)}</strong>
      <span>${languageName(note.language)} · ${formatDate(note.createdAt)}</span>
      <span>${escapeHtml(note.memo || "")}</span>
    `;
    els.noteList.append(item);
  });
}

function renderDataBox() {
  els.dataBox.value = JSON.stringify(state, null, 2);
}

function exportData() {
  renderDataBox();
  const blob = new Blob([els.dataBox.value], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `linguadock-${todayKey()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(String(reader.result));
      if (!Array.isArray(imported.cards)) throw new Error("Invalid data");
      state.cards = imported.cards;
      state.notes = Array.isArray(imported.notes) ? imported.notes : [];
      state.stats = { goal: 20, reviewedToday: 0, lastStudyDate: todayKey(), streak: 0, ...(imported.stats || {}) };
      saveState();
      pickReview();
      pickQuiz();
      renderAll();
    } catch {
      els.dataBox.value = "가져올 수 없는 JSON 파일입니다.";
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function resetData() {
  const confirmed = window.confirm("저장된 학습 데이터를 초기화할까요?");
  if (!confirmed) return;
  localStorage.removeItem(STORAGE_KEY);
  const fresh = loadState();
  state.cards = fresh.cards;
  state.notes = fresh.notes;
  state.stats = fresh.stats;
  pickReview();
  pickQuiz();
  renderAll();
}

function speak(text, language) {
  if (!text || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === "jp" ? "ja-JP" : "en-US";
  utterance.rate = language === "jp" ? 0.86 : 0.92;
  window.speechSynthesis.speak(utterance);
}

function emptyState(text) {
  const div = document.createElement("div");
  div.className = "empty-state";
  div.textContent = text;
  return div;
}

function languageName(language) {
  return language === "jp" ? "일본어" : "영어";
}

function uniqueId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function todayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayOffset(days) {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}

function formatDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
