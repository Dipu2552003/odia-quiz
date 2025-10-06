// Simple quiz logic
// Put this file next to index.html and styles.css
(() => {
  // Questions array: you can replace / expand these
  const QUESTIONS = [
    {
      q: "Which famous sun temple is Odisha most famous for?",
      options: [
        "Konark Sun Temple",
        "Jagannath Temple",
        "Lingaraj Temple",
        "Hirakud Temple",
      ],
      answer: 0,
    },
    {
      q: "Which classical dance form originated in Odisha?",
      options: ["Bharatanatyam", "Odissi", "Kathak", "Kuchipudi"],
      answer: 1,
    },
    {
      q: "What is the language primarily spoken in Odisha?",
      options: ["Hindi", "Bengali", "Odia", "Marathi"],
      answer: 2,
    },
    {
      q: "Which craft is Odisha especially known for?",
      options: [
        "Pattachitra painting",
        "Madhubani painting",
        "Warli art",
        "Kalamkari",
      ],
      answer: 0,
    },
    {
      q: "Which festival features the famous chariot procession of deities in Puri?",
      options: ["Rath Yatra", "Diwali", "Holi", "Durga Puja"],
      answer: 0,
    },
  ];

  // DOM nodes
  const startBtn = document.getElementById("startBtn");
  const learnBtn = document.getElementById("learnBtn");
  const quizSection = document.getElementById("quizSection");
  const resultsSection = document.getElementById("resultsSection");
  const questionBlock = document.getElementById("questionBlock");
  const questionText = document.getElementById("questionText");
  const optionsList = document.getElementById("optionsList");
  const qIndex = document.getElementById("qIndex");
  const qTotal = document.getElementById("qTotal");
  const progressBar = document.getElementById("progressBar");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const resultText = document.getElementById("resultText");
  const resultMessage = document.getElementById("resultMessage");
  const retryBtn = document.getElementById("retryBtn");
  const shareBtn = document.getElementById("shareBtn");
  const odiaHeading = document.getElementById("odiaHeading");

  // State
  let currentIndex = 0;
  let userAnswers = new Array(QUESTIONS.length).fill(null);

  // Initialize UI
  qTotal.textContent = `/ ${QUESTIONS.length}`;

  function startQuiz() {
    document.getElementById("quizSection").classList.remove("hidden");
    document.getElementById("quizSection").setAttribute("aria-hidden", "false");
    document.querySelector(".hero").classList.add("hidden");
    document.querySelector(".hero").setAttribute("aria-hidden", "true");
    currentIndex = 0;
    userAnswers = new Array(QUESTIONS.length).fill(null);
    showQuestion();
  }

  function showQuestion() {
    const q = QUESTIONS[currentIndex];
    questionText.textContent = q.q;
    qIndex.textContent = `Question ${currentIndex + 1}`;
    // populate options
    optionsList.innerHTML = "";
    q.options.forEach((opt, i) => {
      const li = document.createElement("li");
      li.textContent = opt;
      li.setAttribute("role", "listitem");
      li.setAttribute("tabindex", "0");
      li.dataset.index = i;
      // mark selected if previously answered
      if (userAnswers[currentIndex] !== null) {
        li.setAttribute(
          "aria-checked",
          userAnswers[currentIndex] === i ? "true" : "false"
        );
      } else {
        li.setAttribute("aria-checked", "false");
      }

      // click handler
      li.addEventListener("click", () => onSelect(i, li));
      // keyboard handler (Enter/Space)
      li.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          onSelect(i, li);
        }
      });

      optionsList.appendChild(li);
    });

    updateButtons();
    updateProgress();
    // focus question for accessibility
    questionBlock.focus();
  }

  function onSelect(optionIndex, liElement) {
    // save answer
    userAnswers[currentIndex] = optionIndex;

    // mark aria-checked and visual selected class
    Array.from(optionsList.children).forEach((li, idx) => {
      li.setAttribute("aria-checked", idx === optionIndex ? "true" : "false");
      li.classList.remove("correct", "wrong");
    });

    // enable Next
    nextBtn.classList.remove("disabled");
    nextBtn.removeAttribute("aria-disabled");
  }

  function updateButtons() {
    prevBtn.classList.toggle("disabled", currentIndex === 0);
    prevBtn.setAttribute(
      "aria-disabled",
      currentIndex === 0 ? "true" : "false"
    );

    const answered = userAnswers[currentIndex] !== null;
    nextBtn.classList.toggle("disabled", !answered);
    nextBtn.setAttribute("aria-disabled", !answered ? "true" : "false");

    // change Next text on last
    nextBtn.textContent =
      currentIndex === QUESTIONS.length - 1 ? "Finish" : "Next";
  }

  prevBtn.addEventListener("click", () => {
    if (currentIndex === 0) return;
    currentIndex--;
    showQuestion();
  });

  nextBtn.addEventListener("click", () => {
    if (userAnswers[currentIndex] === null) return;
    // if last question -> finish
    if (currentIndex === QUESTIONS.length - 1) {
      showResults();
      return;
    }
    currentIndex++;
    showQuestion();
  });

  function updateProgress() {
    const pct = Math.round((currentIndex / QUESTIONS.length) * 100);
    progressBar.style.width = `${pct}%`;
  }

  function showResults() {
    // reveal correct/wrong on last shown list (optional)
    // compute score
    let score = 0;
    for (let i = 0; i < QUESTIONS.length; i++) {
      if (userAnswers[i] === QUESTIONS[i].answer) score++;
    }

    document.getElementById("quizSection").classList.add("hidden");
    document.getElementById("quizSection").setAttribute("aria-hidden", "true");
    resultsSection.classList.remove("hidden");
    resultsSection.setAttribute("aria-hidden", "false");

    resultText.textContent = `You scored ${score} / ${QUESTIONS.length}`;
    if (score === QUESTIONS.length) {
      resultMessage.textContent = "Perfect! You're an Odisha expert 🎉";
    } else if (score >= Math.ceil(QUESTIONS.length * 0.7)) {
      resultMessage.textContent = "Great job! You know Odisha well.";
    } else {
      resultMessage.textContent = "Nice attempt — learn more and try again!";
    }

    // set badge content
    const badge = document.querySelector(".result-badge");
    badge.textContent = `${score}`;
  }

  retryBtn.addEventListener("click", () => {
    resultsSection.classList.add("hidden");
    resultsSection.setAttribute("aria-hidden", "true");
    document.querySelector(".hero").classList.remove("hidden");
    document.querySelector(".hero").setAttribute("aria-hidden", "false");

    // trigger heading animation again (reset)
    resetHeadingAnimation();
  });

  // share button basic behavior
  shareBtn.addEventListener("click", async () => {
    const scoreText = resultText.textContent;
    const shareData = {
      title: "Odisha Quest",
      text: `I just took the Odisha Quiz — ${scoreText}. Try it yourself!`,
      url: location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        alert("Share canceled");
      }
    } else {
      // fallback copy
      try {
        await navigator.clipboard.writeText(
          `${shareData.text} ${shareData.url}`
        );
        alert("Result copied to clipboard — share it with friends!");
      } catch (err) {
        alert("Unable to share on this device.");
      }
    }
  });

  // Start button
  startBtn.addEventListener("click", startQuiz);
  // Learn more opens an external link (example) - replace as needed
  learnBtn.addEventListener("click", () => {
    window.open("https://en.wikipedia.org/wiki/Odisha", "_blank", "noopener");
  });

  // small helper to reset odia heading animation
  function resetHeadingAnimation() {
    odiaHeading.style.animation = "none";
    // force reflow to restart animation
    void odiaHeading.offsetWidth;
    odiaHeading.style.animation = "";
    // re-apply the default animation from CSS by removing inline none
    odiaHeading.style.removeProperty("animation");
  }

  // attempt to set background programmatically as fallback (if CSS path fails)
  // (useful if user serves from a different path)
  (function ensureBackground() {
    const app = document.querySelector(".app");
    const computed = getComputedStyle(app).backgroundImage;
    if (!computed || computed === "none") {
      // try setting inline
      app.style.backgroundImage = "url('assets/bg.png')";
    }
  })();

  // keyboard shortcuts
  document.addEventListener("keydown", (ev) => {
    // if quiz visible:
    if (!quizSection.classList.contains("hidden")) {
      if (ev.key === "ArrowRight") nextBtn.click();
      if (ev.key === "ArrowLeft") prevBtn.click();
    }
  });

  // accessibility: focus trap minimal: let questionBlock be focusable; skip complex trap for brevity

  // Expose for debugging (optional)
  window._odishaQuiz = {
    QUESTIONS,
    startQuiz,
  };
})();
