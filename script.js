const questions = [
  "Does this page load correctly on your device?",
  "Are the text readable and easy to understand?",
  "Can you navigate through the page without confusion?",
  "Does the layout look clear and organized?"
];

let currentQuestion = 0;
let isTransitioning = false;

const noButtonRemarks = [
  "Sigina, Ibet!!",
  "Minsan lang ako magyaya oh!",
  "Libre ko na ang tickets!",
  "Iniiwasan mo talaga ako.",
  "DI AKO PAPAYAG 'DI MATULOY!",
  "Christmas naman, please? :<",
  "Worth it, promise!",
];

let lastNoButtonRemark = "";

const MOVIE_DATE = "2026-12-19T09:20:00+08:00";
let countdownInterval = null;

const EMAIL_ENDPOINT = "https://script.google.com/macros/s/AKfycbzSEszjvrj4IKZEjXIFt7FAgdoX5Y3-PIhcO1jANzLgFXNKiZP0ipppxg7VcCpS86a6/exec";

const receiptScreen = document.querySelector("#receipt-screen");
const receiptTime = document.querySelector("#receipt-time");
const receiptStatus = document.querySelector("#receipt-status");

const questionPanel = document.querySelector(".question-panel");
const questionText = document.querySelector("#question-text");
const progress = document.querySelector("#progress");
const statusMessage = document.querySelector("#status-message");
const buttonRow = document.querySelector(".button-row");
const answerButtons = buttonRow.querySelectorAll("button");
const revealScreen = document.querySelector("#reveal-screen");
const declineButton = document.querySelector("#decline-button");
const revealMessage = document.querySelector("#reveal-message");
const noRemark = document.querySelector("#no-remark");
const countdownDays = document.querySelector("#countdown-days");
const countdownHours = document.querySelector("#countdown-hours");
const countdownMinutes = document.querySelector("#countdown-minutes");
const countdownSeconds = document.querySelector("#countdown-seconds");
const countdownStatus = document.querySelector("#countdown-status");
const acceptButton = document.querySelector("#accept-button");
const revealButtonRow = revealScreen.querySelector(".button-row");

function showQuestion() {
  questionText.textContent = questions[currentQuestion];
  progress.textContent = `${String(currentQuestion + 1).padStart(2, "0")} / 05`;
  statusMessage.textContent = "";
}

function handleAnswer() {
  // Ignore extra clicks while the fade transition is running.
  if (isTransitioning) {
    return;
  }

  isTransitioning = true;
  questionPanel.classList.add("is-fading");

  window.setTimeout(() => {
    if (currentQuestion < questions.length - 1) {
      currentQuestion += 1;
      showQuestion();
   } else {
  questionPanel.hidden = true;
  revealScreen.hidden = false;
  document.body.classList.add("reveal-mode");
}

    questionPanel.classList.remove("is-fading");
    isTransitioning = false;
  }, 180);
}

function showRandomNoRemark() {
  const availableRemarks = noButtonRemarks.filter(
    (remark) => remark !== lastNoButtonRemark
  );

  lastNoButtonRemark =
    availableRemarks[Math.floor(Math.random() * availableRemarks.length)];

  noRemark.textContent = lastNoButtonRemark;
  noRemark.hidden = false;
  positionNoButtonRemark();
}

function positionNoButtonRemark() {
  const buttonSize = declineButton.getBoundingClientRect();
  const remarkSize = noRemark.getBoundingClientRect();
  const padding = 8;
  const gap = 8;

  const maxLeft = Math.max(
    padding,
    window.innerWidth - remarkSize.width - padding
  );
  const left = Math.min(
    Math.max(
      padding,
      buttonSize.left + (buttonSize.width - remarkSize.width) / 2
    ),
    maxLeft
  );

  let top = buttonSize.top - remarkSize.height - gap;
  if (top < padding) {
    top = buttonSize.bottom + gap;
  }

  const maxTop = Math.max(
    padding,
    window.innerHeight - remarkSize.height - padding
  );

  noRemark.style.left = `${left}px`;
  noRemark.style.top = `${Math.min(Math.max(padding, top), maxTop)}px`;
}

function moveDeclineButton() {
  declineButton.classList.add("is-escaping");

  const buttonSize = declineButton.getBoundingClientRect();
  const maxLeft = Math.max(0, window.innerWidth - buttonSize.width);
  const maxTop = Math.max(0, window.innerHeight - buttonSize.height);

  declineButton.style.left = `${Math.random() * maxLeft}px`;
  declineButton.style.top = `${Math.random() * maxTop}px`;
  showRandomNoRemark();;
}

function keepDeclineButtonInView() {
  if (!declineButton.classList.contains("is-escaping")) {
    return;
  }

  const buttonSize = declineButton.getBoundingClientRect();
  const maxLeft = Math.max(0, window.innerWidth - buttonSize.width);
  const maxTop = Math.max(0, window.innerHeight - buttonSize.height);

  declineButton.style.left =
    `${Math.max(0, Math.min(buttonSize.left, maxLeft))}px`;
  declineButton.style.top =
    `${Math.max(0, Math.min(buttonSize.top, maxTop))}px`;
    
    if (!noRemark.hidden) {
  positionNoButtonRemark();
}
}

function updateCountdown(targetTime) {
  const remainingMilliseconds = targetTime - Date.now();
  const totalSeconds = Math.max(
    0,
    Math.ceil(remainingMilliseconds / 1000)
  );

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  countdownDays.textContent = String(days).padStart(2, "0");
  countdownHours.textContent = String(hours).padStart(2, "0");
  countdownMinutes.textContent = String(minutes).padStart(2, "0");
  countdownSeconds.textContent = String(seconds).padStart(2, "0");

  if (remainingMilliseconds <= 0) {
    countdownStatus.textContent = "It's movie time!";
    window.clearInterval(countdownInterval);
    countdownInterval = null;
  } else {
    countdownStatus.textContent = "";
  }
}

function startCountdown() {
  const targetTime = Date.parse(MOVIE_DATE);

  if (!Number.isFinite(targetTime)) {
    countdownStatus.textContent = "The countdown date or time is invalid.";
    return;
  }

  updateCountdown(targetTime);

  if (targetTime > Date.now()) {
    countdownInterval = window.setInterval(() => {
      updateCountdown(targetTime);
    }, 1000);
  }
}

function confirmInvitation() {
  const acceptedAt = new Date();

  receiptTime.dateTime = acceptedAt.toISOString();
  receiptTime.textContent = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: "Asia/Manila"
  }).format(acceptedAt);

  revealScreen.hidden = true;
  receiptScreen.classList.add("is-accepted");
  receiptScreen.hidden = false;

  if (EMAIL_ENDPOINT === "PASTE_YOUR_WEB_APP_URL_HERE") {
    receiptStatus.textContent =
      "Your response is accepted, but the host email URL is not configured.";
    return;
  }

  const queued = navigator.sendBeacon(
    EMAIL_ENDPOINT,
    new URLSearchParams({ action: "accept" })
  );

  receiptStatus.textContent = queued
    ? "Your response is accepted. The host notification request was submitted."
    : "Your response is accepted here, but the host notification could not be queued.";
}

answerButtons.forEach((button) => {
  button.addEventListener("click", handleAnswer);
});

declineButton.addEventListener("pointerenter", moveDeclineButton);

declineButton.addEventListener("click", (event) => {
  event.preventDefault();
  moveDeclineButton();
});

window.addEventListener("resize", keepDeclineButtonInView);

acceptButton.addEventListener("click", confirmInvitation);

acceptButton.addEventListener("click", confirmInvitation);

showQuestion();
startCountdown();
