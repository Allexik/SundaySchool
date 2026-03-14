const quizData = [
  {
    prompt: "До Ісуса з запитанням прийшов:",
    options: ["одинокий бідняк", "старий чоловік", "багатий юнак"],
    correctIndex: 2,
  },
  {
    prompt: "Охоче — це:",
    options: [
      "так, щоб усі побачили",
      "за власним бажанням, без примусу, з любов'ю",
      "тому, що потрібно",
    ],
    correctIndex: 1,
  },
  {
    prompt: "Багатий юнак запитав Ісуса:",
    options: [
      "як заробити більше грошей",
      "як прославитися",
      "що робити, щоб мати життя вічне",
    ],
    correctIndex: 2,
  },
  {
    prompt: "Ісус сказав, що йому слід:",
    options: ["нічого не робити", "виконувати заповіді", "заплатити гроші"],
    correctIndex: 1,
  },
  {
    prompt: "Юнак:",
    options: [
      "відійшов, засмутившись",
      "продав своє добро, роздав гроші бідним та пішов за Ісусом",
      "нічого не зробив",
    ],
    correctIndex: 0,
  },
];

const optionLetters = ["а", "б", "в"];

const state = {
  currentQuestion: 0,
  answers: quizData.map(() => ({
    selectedIndex: null,
    isChecked: false,
    isCorrect: false,
  })),
};

const questionText = document.getElementById("questionText");
const questionCount = document.getElementById("questionCount");
const optionsGrid = document.getElementById("optionsGrid");
const feedbackBox = document.getElementById("feedbackBox");
const prevButton = document.getElementById("prevButton");
const checkButton = document.getElementById("checkButton");
const nextButton = document.getElementById("nextButton");
const resultsDialog = document.getElementById("resultsDialog");
const resultsCard = resultsDialog.querySelector(".results-card");
const resultsTitle = document.getElementById("resultsTitle");
const resultsMessage = document.getElementById("resultsMessage");
const resultsScore = document.getElementById("resultsScore");
const playAgainButton = document.getElementById("playAgainButton");
const closeResultsButton = document.getElementById("closeResultsButton");

function isResultsOpen() {
  return !resultsDialog.hidden;
}

function closeResults() {
  resultsDialog.hidden = true;
  document.body.classList.remove("modal-open");
}

function getScore() {
  return state.answers.filter((answer) => answer.isCorrect).length;
}

function updateStatus() {
  const currentAnswer = state.answers[state.currentQuestion];
  const isLastQuestion = state.currentQuestion === quizData.length - 1;
  questionCount.textContent = `${state.currentQuestion + 1}/${quizData.length}`;

  prevButton.disabled = state.currentQuestion === 0;
  checkButton.disabled =
    currentAnswer.selectedIndex === null || currentAnswer.isChecked;

  if (isLastQuestion && currentAnswer.isChecked) {
    nextButton.textContent = "Результати";
  } else if (isLastQuestion) {
    nextButton.textContent = "Завершити";
  } else {
    nextButton.textContent = "Наступне";
  }

  nextButton.disabled = isLastQuestion && !currentAnswer.isChecked;
}

function setFeedback() {
  const currentAnswer = state.answers[state.currentQuestion];

  feedbackBox.classList.remove("is-success", "is-error");

  if (!currentAnswer.isChecked) {
    feedbackBox.textContent = "Обери відповідь.";
    return;
  }

  if (currentAnswer.isCorrect) {
    feedbackBox.classList.add("is-success");
    feedbackBox.textContent = "Правильно!";
    return;
  }

  feedbackBox.classList.add("is-error");
  feedbackBox.textContent = "Не зовсім.";
}

function renderOptions() {
  const question = quizData[state.currentQuestion];
  const currentAnswer = state.answers[state.currentQuestion];

  optionsGrid.innerHTML = "";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-card";
    button.dataset.letter = optionLetters[index];
    button.setAttribute("aria-pressed", String(currentAnswer.selectedIndex === index));

    if (currentAnswer.selectedIndex === index) {
      button.classList.add("is-selected");
    }

    if (currentAnswer.isChecked) {
      button.classList.add("is-locked");

      if (index === question.correctIndex) {
        button.classList.add("is-correct");
      } else if (currentAnswer.selectedIndex === index) {
        button.classList.add("is-wrong");
      }
    }

    const label = document.createElement("span");
    label.className = "option-text";
    label.textContent = option;
    button.appendChild(label);

    button.addEventListener("click", () => {
      if (currentAnswer.isChecked) {
        return;
      }

      state.answers[state.currentQuestion].selectedIndex = index;
      render();
    });

    optionsGrid.appendChild(button);
  });
}

function renderQuestion() {
  questionText.textContent = quizData[state.currentQuestion].prompt;
  renderOptions();
}

function render() {
  renderQuestion();
  setFeedback();
  updateStatus();
}

function checkAnswer() {
  const question = quizData[state.currentQuestion];
  const currentAnswer = state.answers[state.currentQuestion];

  if (currentAnswer.selectedIndex === null || currentAnswer.isChecked) {
    return;
  }

  currentAnswer.isChecked = true;
  currentAnswer.isCorrect = currentAnswer.selectedIndex === question.correctIndex;
  render();
}

function openResults() {
  const score = getScore();
  const total = quizData.length;
  const ratio = score / total;

  resultsCard.classList.remove("is-success", "is-encouraging", "is-rebuking");

  if (ratio >= 0.8) {
    resultsCard.classList.add("is-success");
    resultsTitle.textContent = "Чудово!";
    resultsMessage.textContent = "Ти дуже добре впорався з вікториною.";
  } else if (ratio >= 0.5) {
    resultsCard.classList.add("is-encouraging");
    resultsTitle.textContent = "Ти добре старався!";
    resultsMessage.textContent =
      "Ти старався, і тепер ця історія запам'ятається ще краще.";
  } else {
    resultsCard.classList.add("is-rebuking");
    resultsTitle.textContent = "Треба уважніше.";
    resultsMessage.textContent =
      "Треба уважніше слухати й запам'ятовувати важливі деталі історії.";
  }

  resultsScore.textContent = `${score} з ${total} правильних відповідей`;

  resultsDialog.hidden = false;
  document.body.classList.add("modal-open");
}

function goToNext() {
  const isLastQuestion = state.currentQuestion === quizData.length - 1;
  const currentAnswer = state.answers[state.currentQuestion];

  if (isLastQuestion && currentAnswer.isChecked) {
    openResults();
    return;
  }

  if (!isLastQuestion) {
    state.currentQuestion += 1;
    render();
  }
}

function goToPrevious() {
  if (state.currentQuestion === 0) {
    return;
  }

  state.currentQuestion -= 1;
  render();
}

function resetQuiz() {
  state.currentQuestion = 0;
  state.answers = quizData.map(() => ({
    selectedIndex: null,
    isChecked: false,
    isCorrect: false,
  }));

  closeResults();
  render();
}

function cycleSelection(direction) {
  const currentAnswer = state.answers[state.currentQuestion];
  if (currentAnswer.isChecked) {
    return;
  }

  const totalOptions = quizData[state.currentQuestion].options.length;
  const fallbackIndex = direction > 0 ? 0 : totalOptions - 1;
  const currentIndex = currentAnswer.selectedIndex ?? fallbackIndex - direction;
  const nextIndex = (currentIndex + direction + totalOptions) % totalOptions;

  currentAnswer.selectedIndex = nextIndex;
  render();
}

checkButton.addEventListener("click", checkAnswer);
nextButton.addEventListener("click", goToNext);
prevButton.addEventListener("click", goToPrevious);
playAgainButton.addEventListener("click", resetQuiz);
closeResultsButton.addEventListener("click", closeResults);

document.addEventListener("keydown", (event) => {
  if (isResultsOpen()) {
    if (event.key === "Escape") {
      closeResults();
    } else if (event.key === "Enter") {
      resetQuiz();
    }

    return;
  }

  if (event.key === "ArrowLeft") {
    goToPrevious();
  } else if (event.key === "ArrowRight") {
    goToNext();
  } else if (event.key === "ArrowUp") {
    cycleSelection(-1);
  } else if (event.key === "ArrowDown") {
    cycleSelection(1);
  } else if (event.key === "1" || event.key === "2" || event.key === "3") {
    const selectedIndex = Number(event.key) - 1;
    const currentAnswer = state.answers[state.currentQuestion];
    if (!currentAnswer.isChecked) {
      currentAnswer.selectedIndex = selectedIndex;
      render();
    }
  } else if (event.key === "Enter" || event.key === " ") {
    const currentAnswer = state.answers[state.currentQuestion];
    if (currentAnswer.isChecked) {
      goToNext();
    } else {
      checkAnswer();
    }
  }
});

render();
