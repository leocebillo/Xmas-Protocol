/* Operation Christmas — the little holiday subsystem. */
const $ = (id) => document.getElementById(id);
const screens = ["boot", "intro", "world"];
const showScreen = (id) => screens.forEach((screen) => $(screen).classList.toggle("hidden", screen !== id));

const bootLines = [
  "POWERING J.A.R.V.I.S. CORE...",
  "Establishing holographic projection link... CONNECTED",
  "Calibrating environmental sensors........ OK",
  "Mapping local atmospheric conditions..... STABLE",
  "Verifying operator credentials........... CONFIRMED",
  "Checking scheduled tasks................. 05 FOUND",
  "Encrypted payload........................ SEALED",
  "<span class='warning'>NOTICE: one instruction requires operator approval.</span>",
  "Running final diagnostics.................",
  "All systems standing by."
];
let bootIndex = 0;
function bootNext() {
  if (bootIndex < bootLines.length) {
    const line = document.createElement("p");
    line.innerHTML = "> " + bootLines[bootIndex++];
    $("boot-lines").appendChild(line);
    $("progress-fill").style.width = `${(bootIndex / bootLines.length) * 100}%`;
    window.setTimeout(bootNext, 760 + (bootIndex % 3) * 190);
  } else {
    window.setTimeout(() => { showScreen("intro"); renderDialogue(); }, 1100);
  }
}
window.setTimeout(bootNext, 950);

// The opening stays deliberately vague. The reveal only happens on the final line.
const dialogue = [
  { who: "JARVIS", text: "Sir, I have detected an item in the queue that does not match any of our usual operations." },
  { who: "JARVIS", text: "Its contents are encrypted. The only instruction is to wait for your signal." },
  { who: "LEO", text: "Yeah, that's intentional. Don't read the details out loud." },
  { who: "JARVIS", text: "Understood. Shall I run a systems check?" },
  { who: "LEO", text: "Check the atmosphere, lights, sound... all of it. Make sure everything's ready." },
  { who: "JARVIS", text: "All systems nominal. I detect five sealed deliveries across four scheduled dates." },
  { who: "LEO", text: "Good. No spoilers. Let's keep the rest classified until the right time." },
  { who: "JARVIS", text: "Acknowledged. Shall I initiate?" },
  { who: "LEO", text: "Alright, Jarvis. Christmas Protocol." },
  { who: "JARVIS", text: "Christmas Protocol accepted. Bringing the environment online." }
];
let dialogueIndex = 0;
let typingTimer = null;
let soundContext = null;
let lastBlipAt = 0;

function getAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  soundContext = soundContext || new AudioContext();
  if (soundContext.state === "suspended") soundContext.resume();
  return soundContext;
}

// Short original 8-bit voice ticks: low, filtered and mechanical for JARVIS;
// brighter and a little rougher for Leo. They are cues, not spoken dialogue.
function voiceBlip(who) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (now - lastBlipAt < (who === "LEO" ? 0.065 : 0.085)) return;
  lastBlipAt = now;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const isLeo = who === "LEO";
  osc.type = isLeo ? "square" : "triangle";
  osc.frequency.setValueAtTime(isLeo ? 520 : 285, now);
  osc.frequency.exponentialRampToValueAtTime(isLeo ? 390 : 205, now + 0.045);
  filter.type = "lowpass";
  filter.frequency.value = isLeo ? 1850 : 1050;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(isLeo ? 0.025 : 0.018, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (isLeo ? 0.052 : 0.065));
  osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.07);
}

function renderDialogue() {
  const line = dialogue[dialogueIndex];
  const isLeo = line.who === "LEO";
  const stage = document.querySelector(".dialogue-stage");
  const avatar = $("leo-avatar");
  const hud = document.querySelector(".jarvis-hud");
  const speech = $("speech");
  avatar.classList.toggle("hidden", !isLeo);
  avatar.classList.toggle("leo-enter", isLeo && dialogueIndex === 2);
  hud.classList.toggle("hud-attending", isLeo);
  hud.classList.toggle("hud-speaking", !isLeo);
  stage.classList.toggle("leo-speaking", isLeo);
  stage.classList.toggle("jarvis-speaking", !isLeo);
  speech.dataset.speaker = line.who;
  $("speaker-name").textContent = line.who;
  $("speaker-role").textContent = isLeo ? "OPERATOR // LEO" : "PERSONAL ASSISTANT";
  const target = $("dialogue-text");
  target.textContent = "";
  clearInterval(typingTimer);
  let i = 0;
  typingTimer = window.setInterval(() => {
    if (i < line.text.length) {
      target.textContent += line.text[i];
      if (line.text[i] !== " " && i % (isLeo ? 2 : 3) === 0) voiceBlip(line.who);
      i += 1;
    } else {
      clearInterval(typingTimer);
    }
  }, isLeo ? 27 : 31);
  $("next-line").textContent = dialogueIndex === dialogue.length - 1 ? "AUTHORIZE ✦" : "CONTINUE  ▶";
}

$("next-line").addEventListener("click", () => {
  startMusic();
  voiceBlip(dialogue[dialogueIndex].who);
  dialogueIndex += 1;
  if (dialogueIndex >= dialogue.length) revealWorld();
  else renderDialogue();
});

function revealWorld() {
  document.querySelector(".jarvis-hud").classList.remove("hud-speaking", "hud-attending");
  $("intro").classList.add("protocol-shutdown");
  playUiSound("reveal");
  window.setTimeout(() => {
    showScreen("world");
    const scene = $("scene");
    $("world").classList.add("world-awakening");
    scene.classList.add("world-reveal");
    scene.animate(
      [
        { opacity: 0, transform: "scale(.78) translateY(30px)", filter: "blur(15px) brightness(1.8)" },
        { opacity: 1, transform: "scale(1) translateY(0)", filter: "blur(0) brightness(1)" }
      ],
      { duration: 2600, easing: "cubic-bezier(.16,1,.3,1)" }
    );
    startSnow();
    window.setTimeout(() => $("world-leo").classList.add("walk-in"), 2100);
    window.setTimeout(() => $("world").classList.remove("world-awakening"), 3200);
    updateGiftStates();
  }, 1050);
}

let snowStarted = false;
function startSnow() {
  if (snowStarted) return;
  snowStarted = true;
  const scene = $("scene");
  window.setInterval(() => {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > 0.82 ? "✧" : "•";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${5 + Math.random() * 10}px`;
    flake.style.animationDuration = `${6 + Math.random() * 7}s`;
    scene.appendChild(flake);
    window.setTimeout(() => flake.remove(), 14000);
  }, 240);
}

const giftSchedule = [
  { id: "memory", day: 22, date: "TUE · DEC 22", title: "The First Scare", label: "THE FIRST SCARE" },
  { id: "game", day: 23, date: "WED · DEC 23", title: "Player Two", label: "PLAYER TWO" },
  { id: "letter", day: 24, date: "THU · DEC 24", title: "A Note for You", label: "A NOTE FOR YOU" },
  { id: "reasons", day: 24, date: "THU · DEC 24", title: "Little Reasons", label: "LITTLE REASONS" },
  { id: "final", day: 25, date: "FRI · DEC 25", title: "The Last Present", label: "THE LAST PRESENT" }
];

// Private owner preview: add ?director=1 to the URL to inspect every delivery.
const directorMode = new URLSearchParams(window.location.search).get("director") === "1";
if (directorMode) {
  const directorButton = $("director-preview");
  directorButton.classList.remove("hidden");
  directorButton.addEventListener("click", openDirectorPanel);
}
function openDirectorPanel() {
  const panel = document.createElement("div");
  panel.className = "director-panel";
  panel.innerHTML = `<p class="director-eyebrow">PRIVATE OPERATOR CONSOLE</p><h3>Delivery preview</h3><p>Preview any present without changing its public release date.</p><div class="director-actions">${giftSchedule.map((item) => `<button type="button" data-preview-gift="${item.id}"><b>${item.title}</b><small>${item.date}</small></button>`).join("")}</div><button class="director-dialogue" type="button">REPLAY INTRO DIALOGUE</button>`;
  panel.querySelectorAll("[data-preview-gift]").forEach((button) => button.addEventListener("click", () => {
    closeModal();
    const id = button.dataset.previewGift;
    playUiSound("gift");
    launchGift(id, true);
  }));
  panel.querySelector(".director-dialogue").addEventListener("click", () => {
    closeModal(); dialogueIndex = 0; showScreen("intro"); renderDialogue();
  });
  openModal("OPERATOR ACCESS · PRIVATE", "All deliveries", panel, "CLOSE CONSOLE");
}

function holidayYear(now = new Date()) {
  return now.getFullYear();
}
function releaseAt(day, now = new Date()) {
  return new Date(holidayYear(now), 11, day, 0, 0, 0, 0);
}
function formatRelease(day) {
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(releaseAt(day));
}
function updateCountdown() {
  const now = new Date();
  const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;
  let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0, 0);
  if (now >= target && !isChristmasDay) target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0, 0);
  const diff = isChristmasDay ? 0 : Math.max(0, target - now);
  const units = [
    Math.floor(diff / 86400000),
    Math.floor(diff / 3600000) % 24,
    Math.floor(diff / 60000) % 60,
    Math.floor(diff / 1000) % 60
  ];
  ["days", "hours", "minutes", "seconds"].forEach((id, index) => {
    $(id).textContent = String(units[index]).padStart(2, "0");
  });
  $("countdown-label").textContent = isChristmasDay ? "MERRY CHRISTMAS" : "CHRISTMAS ARRIVES IN";
}
function updateGiftStates() {
  const now = new Date();
  giftSchedule.forEach((item) => {
    const button = document.querySelector(`[data-gift="${item.id}"]`);
    const isAvailable = now >= releaseAt(item.day, now);
    button.classList.toggle("is-locked", !isAvailable);
    button.classList.toggle("is-available", isAvailable);
    const status = button.querySelector(".gift-status");
    status.textContent = isAvailable ? "AVAILABLE" : `OPENS ${item.date}`;
    button.setAttribute("aria-label", isAvailable ? `Open ${item.title}` : `${item.title}, opens ${formatRelease(item.day)}`);
  });
  const final = document.querySelector('[data-gift="final"]');
  final.classList.toggle("unlocked", now >= releaseAt(25, now));
}
updateCountdown();
updateGiftStates();
window.setInterval(() => { updateCountdown(); updateGiftStates(); }, 1000);

const modal = $("modal");
const modalContent = $("modal-content");
let quizIndex = 0;
let quizScore = 0;
let selectedConstellation = -1;
function openModal(kicker, title, content, buttonText = "CLOSE ✦") {
  $("modal-kicker").textContent = kicker;
  $("modal-title").textContent = title;
  modalContent.innerHTML = "";
  if (typeof content === "string") modalContent.textContent = content;
  else modalContent.appendChild(content);
  $("modal-next").textContent = buttonText;
  $("modal-next").disabled = false;
  $("modal-next").onclick = closeModal;
  modal.classList.remove("hidden");
  modal.querySelector(".modal-card").animate(
    [{ opacity: 0, transform: "translateY(22px) scale(.94)" }, { opacity: 1, transform: "none" }],
    { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

const littleThings = [
  { name: "The calls", title: "Just hearing you", copy: "I miss being on call with you, even when I was doing most of the yapping. Hearing you talk every now and then still made me ridiculously happy. It was never about needing constant entertainment; I just liked having you there." },
  { name: "The little routines", title: "Good mornings & goodnights", copy: "I miss the everyday messages, the good mornings, the goodnights, and seeing an ‘I love you’ appear on my screen. They were small things, but they made the day feel warmer. I wish I'd treated those moments with the care they deserved." },
  { name: "Our games", title: "A world we made together", copy: "I miss playing games and finding another excuse to spend time together. I once tried to explain how different you felt to Austin: loving you was like being handed a map to a new island, with so much to discover, learn, and understand. That feeling was new to me, and it mattered." }
]
function showLittleThings() {
  const wrap = document.createElement("div");
  wrap.className = "constellation-panel";
  wrap.innerHTML = `<p class="constellation-intro">Some moments don't look important while they're happening. Tap a signal and see what stayed with me.</p><div class="memory-constellation">${littleThings.map((item, index) => `<button class="memory-node" data-node="${index}"><span>0${index + 1}</span><b>${item.name}</b></button>`).join("")}</div><div class="signal-detail" aria-live="polite"><span class="signal-overline">SELECT A SIGNAL</span><h3>A small thing worth keeping</h3><p>Three little moments are waiting here.</p></div>`;
  const detail = wrap.querySelector(".signal-detail");
  wrap.querySelectorAll(".memory-node").forEach((button) => button.addEventListener("click", () => {
    const item = littleThings[Number(button.dataset.node)];
    wrap.querySelectorAll(".memory-node").forEach((node) => node.classList.toggle("active", node === button));
    detail.innerHTML = `<span class="signal-overline">SIGNAL ${button.dataset.node.padStart(2, "0")}</span><h3>${item.title}</h3><p>${item.copy}</p>`;
    playUiSound("tap");
  }));
  openModal("PERSONAL ARCHIVE · 01", "Little Things", wrap, "THAT WAS NICE ✦");
}

const quizQuestions = [
  { question: "What did I miss most about our calls?", answers: ["Winning every game", "Hearing you talk, even when I did most of the yapping", "Having the loudest microphone"], correct: 1, response: "Exactly. I loved having you there, even in the quiet little moments." },
  { question: "Which little routine do I wish I'd appreciated more?", answers: ["Good mornings and goodnights", "Sending patch notes", "Arguing about game settings"], correct: 0, response: "Those everyday messages meant more to me than I showed." },
  { question: "How did I describe falling for you to Austin?", answers: ["Like finding a new game", "Like being handed a map to a new island", "Like getting a new phone"], correct: 1, response: "A whole new place to discover, and I was excited to learn every part of it." }
]
function showQuiz() {
  const question = quizQuestions[quizIndex];
  $("modal-kicker").textContent = `SIDE QUEST · ${quizIndex + 1} / ${quizQuestions.length}`;
  $("modal-title").textContent = "How well do you remember our side quests?";
  modalContent.innerHTML = `<div class="quiz-card"><p class="quiz-question">${question.question}</p><div class="quiz-answers">${question.answers.map((answer, index) => `<button class="quiz-answer" data-answer="${index}">${answer}</button>`).join("")}</div><p class="quiz-feedback" aria-live="polite"></p></div>`;
  $("modal-next").textContent = "CHOOSE AN ANSWER";
  $("modal-next").disabled = true;
  modalContent.querySelectorAll(".quiz-answer").forEach((button) => button.addEventListener("click", () => {
    if (modalContent.querySelector(".quiz-answer:disabled")) return;
    const chosen = Number(button.dataset.answer);
    const correct = chosen === question.correct;
    if (correct) quizScore += 1;
    modalContent.querySelectorAll(".quiz-answer").forEach((answer, index) => {
      answer.disabled = true;
      if (index === question.correct) answer.classList.add("is-correct");
      else if (index === chosen) answer.classList.add("is-wrong");
    });
    modalContent.querySelector(".quiz-feedback").textContent = `${correct ? "You got it. " : "Not quite — "}${question.response}`;
    $("modal-next").disabled = false;
    $("modal-next").textContent = quizIndex === quizQuestions.length - 1 ? "SEE YOUR RESULT ✦" : "NEXT QUESTION →";
    playUiSound(correct ? "success" : "tap");
  }));
  $("modal-next").onclick = () => {
    if (quizIndex < quizQuestions.length - 1) { quizIndex += 1; showQuiz(); }
    else showQuizResult();
  };
  modal.classList.remove("hidden");
}
function showQuizResult() {
  $("modal-kicker").textContent = "SIDE QUEST COMPLETE";
  $("modal-title").textContent = "You made it through ✦";
  modalContent.innerHTML = `<div class="quiz-result"><div class="result-stars">${"✦ ".repeat(quizScore || 1)}</div><p>You remembered <strong>${quizScore} of ${quizQuestions.length}</strong>.</p><p>The score was never the point. I just wanted you to revisit a few little moments and hopefully smile.</p></div>`;
  $("modal-next").disabled = false;
  $("modal-next").textContent = "PLAY AGAIN";
  $("modal-next").onclick = () => { quizIndex = 0; quizScore = 0; showQuiz(); };
}
function showLetter() {
  const paper = document.createElement("div");
  paper.className = "letter-paper";
  paper.innerHTML = `<div class="letter-rule">✦ &nbsp; A LITTLE NOTE &nbsp; ✦</div><p>I miss being on call with you, playing games, and hearing you talk even when I was doing most of the yapping. Somehow, those ordinary moments became some of the moments I looked forward to most.</p><p>I miss texting every day, trying to be the first to say good morning, wishing you a goodnight, and seeing an “I love you.” I wish I'd understood how much those small acts of effort mattered while I had the chance to give them to you.</p><p>I once described loving you to Austin as being handed a map to a new island. There was so much to explore, figure out, learn, and understand. That feeling was new to me. You made me curious in the best way, and I loved discovering all the little things that made you you.</p><p>I'm sorry I didn't always show up with the care and consistency you deserved. I can't ask a letter to fix that, but I can be honest about what you meant to me. I hope this little world makes you smile, Roz. You deserve to feel appreciated.</p><div class="letter-signoff">With care,<br><span>Leo ♡</span></div>`;
  openModal("SEALED WITH A LITTLE LOVE", "A note for you", paper, "FOLD THE NOTE ✦");
}
function showFinalGift() {
  const final = document.createElement("div");
  final.className = "christmas-reveal-note personal-finale";
  final.innerHTML = `<div class="final-star">✧</div>
    <p>I know I can’t unsay what I said in VC that upset you. A lot changed since then and I’m forced to realize how alone/lonely I really have been. I got so use to not really trying on any girl besides Leah that I forgot what genuine commitment was and it shows with you. I regret not giving you 100% and texting first, saying I loved you, every good morning, every goodnight, and every opportunity I could’ve spent with you.. I hate myself for it all, cause now I wait for you to text and even when you do I feel like there isn’t anything between us anymore and there won’t be. I miss being otp and playing games even if I did all the yapping, hearing you talk every now and then still made me so happy. Texting everyday or trying to and seeing an “I love you”, I miss it all. I once described loving you to Austin and I told him that everytime I fell for someone there was ONE thing I could tell apart from any other, that was different with you. I could say so many different amazing things about you, it was all so new to me. It was genuinely like a map to a new island was given to me and it was ALL mine to explore, figure out, learn more about, and eventually completely make mine. Then I lost it all and I haven’t felt as happy since. whether you still “love me” or care for me the same is up to you, but I do want you to know that I still stand by never having to want to use you for how very beautiful you are—I genuinely loved you for you and I still do. If you find it in your heart to want everything again, I’m always a text away and still a sucker for you.</p>
    <p>I miss the easy parts: telling you something silly because I wanted you to hear it, having a game open while we talked about everything and nothing, and knowing there was someone on the other end of the call who could make an ordinary night feel like somewhere I wanted to be. I wish I had made more of an effort to protect those moments instead of assuming they'd always be there.</p>
    <p>I don't expect this to erase what happened or ask you to decide anything because of a Christmas present. I just wanted to make something thoughtful and give you a little piece of the care I should have shown more consistently. If you ever want to rebuild something, I'd want to do it patiently, honestly, and with actions that match my words. If not, I still hope this reminds you that you are worthy of being loved properly, gently, and without having to ask for the basics.</p>
    <p>Thank you for the calls, the games, the yapping, the little routines, and the new island you let me discover. I still think there are so many lovely things about you, Roz. I hope you get a Christmas full of warmth, laughter, and moments that make you feel genuinely cherished.</p>

    <p>I'm thankful that you let me try — that you gave me room to fight for you, to show you that I cared, and to prove that I wanted something genuine with you. I wish I'd treated that chance with the consistency it deserved. I wanted you to feel wanted for your thoughts, your company, your personality and every little thing that makes you who you are, never like I was only interested in what I could get from you.</p>
    <p>Even the intimate moments we shared, which were new experiences for me in a lot of ways, felt meaningful because they were with you. I never wanted any of it to be about pressure or expectation. Your comfort mattered, and I wanted you to feel safe, respected and completely free to say what you did or didn't want. I realised that the closeness I wanted wasn't something I could separate from caring about you. I still miss that connection and still feel drawn to you, but I miss the trust, affection and feeling of being close to you just as much. It was never simply lust to me; it was the fact that I was sharing those moments with someone I genuinely loved.</p>
    <p>I don't want you to feel that you owe me another chance because I'm saying this. If we ever find our way toward each other again, I want it to be because it feels right for you too, and because I have shown — not just promised — that I can be more thoughtful, present and consistent. You deserve to feel cherished without having to wonder whether I mean it.</p>
    <div class="letter-signoff">Merry Christmas, Roz.<br><span>Still a sucker for you, Leo ♡</span></div>`;
  openModal("DECEMBER 25 · FINAL DELIVERY", "For you, Roz", final, "KEEP THIS ONE ✦");
}


function showLittleReasons() {
  const reasons = [
    ["Your voice", "Because hearing you talk, even for a little while, could make an ordinary night feel better."],
    ["Your company", "Because a random game and a long call felt like a place I wanted to be."],
    ["The little routines", "Because good mornings, goodnights, and little I-love-yous made a difference."],
    ["The new island", "Because getting to know you felt like discovering somewhere entirely new."],
    ["Just being you", "Because I cared about who you are, not just how beautiful you are."]
  ];
  const panel = document.createElement("div");
  panel.className = "reasons-panel";
  panel.innerHTML = `<p class="reasons-intro">A few little things I wish I had said more often. Open whichever star you like.</p><div class="reason-list">${reasons.map((item, index) => `<button class="reason-card" data-reason="${index}"><span>✦</span><b>${item[0]}</b><i>tap to reveal</i></button>`).join("")}</div><div class="reason-detail" aria-live="polite">Pick a star. There's no wrong order.</div>`;
  const detail = panel.querySelector(".reason-detail");
  panel.querySelectorAll(".reason-card").forEach((button) => button.addEventListener("click", () => {
    const [heading, copy] = reasons[Number(button.dataset.reason)];
    button.classList.add("revealed");
    button.querySelector("i").textContent = "FOUND";
    detail.innerHTML = `<strong>${heading}</strong><p>${copy}</p>`;
    playUiSound("success");
  }));
  openModal("BONUS DELIVERY · 04B", "Little Reasons", panel, "KEEP THESE ✦");
}

function closeModal() {
  modal.classList.add("hidden");
  $("modal-next").disabled = false;
  $("modal-next").onclick = null;
}
function showLockedGift(item) {
  const release = releaseAt(item.day);
  const date = formatRelease(item.day);
  const message = document.createElement("div");
  message.className = "locked-delivery";
  message.innerHTML = `<div class="locked-icon">◈</div><p>This delivery is still sealed.</p><p class="locked-date">SCHEDULED RELEASE · ${date.toUpperCase()}</p><p>Come back on the day. Some things are better opened at the right moment.</p>`;
  openModal("DELIVERY QUEUED", "Not quite yet", message, "I'LL COME BACK ✦");
  const remaining = Math.max(0, release - new Date());
  const wait = document.createElement("p");
  wait.className = "locked-countdown";
  wait.textContent = remaining < 86400000 ? "Opening soon." : `A little more waiting — ${Math.ceil(remaining / 86400000)} day${Math.ceil(remaining / 86400000) === 1 ? "" : "s"} to go.`;
  message.appendChild(wait);
}

function launchGift(id, preview = false) {
  const item = giftSchedule.find((entry) => entry.id === id);
  if (!item) return;
  if (!preview && new Date() < releaseAt(item.day)) { showLockedGift(item); return; }
  const gift = document.querySelector(`[data-gift="${id}"]`);
  const scene = $("scene");
  if (gift) {
    gift.classList.remove("opened", "opening");
    void gift.offsetWidth;
    gift.classList.add("opening");
  }
  scene.classList.remove("cinematic-opening");
  void scene.offsetWidth;
  scene.classList.add("cinematic-opening");
  const flash = $("gift-flash");
  flash.classList.remove("flash"); void flash.offsetWidth; flash.classList.add("flash");
  createGiftSparkles(scene);
  playUiSound("gift");
  window.setTimeout(() => {
    if (gift) { gift.classList.remove("opening"); gift.classList.add("opened"); }
    if (id === "memory") showLittleThings();
    else if (id === "game") { quizIndex = 0; quizScore = 0; showQuiz(); }
    else if (id === "letter") showLetter();
    else if (id === "reasons") showLittleReasons();
    else showFinalGift();
    scene.classList.remove("cinematic-opening");
  }, 1900);
}
function createGiftSparkles(scene) {
  const layer = document.createElement("div");
  layer.className = "gift-sparkle-layer";
  for (let i = 0; i < 34; i += 1) {
    const spark = document.createElement("i");
    spark.style.setProperty("--x", `${18 + Math.random() * 64}%`);
    spark.style.setProperty("--y", `${35 + Math.random() * 42}%`);
    spark.style.setProperty("--delay", `${Math.random() * 420}ms`);
    spark.style.setProperty("--drift", `${(Math.random() - .5) * 180}px`);
    layer.appendChild(spark);
  }
  scene.appendChild(layer);
  window.setTimeout(() => layer.remove(), 2100);
}
document.querySelectorAll(".gift").forEach((gift) => {
  gift.addEventListener("click", () => {
    startMusic();
    const item = giftSchedule.find((entry) => entry.id === gift.dataset.gift);
    if (!item) return;
    if (new Date() < releaseAt(item.day)) { showLockedGift(item); return; }
    launchGift(item.id);
  });
});

$("close-modal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });

const music = $("christmas-music");
let musicStarted = false;
let musicOn = true;
async function startMusic() {
  if (musicStarted && !music.paused) return;
  music.volume = 0.38;
  try {
    await music.play();
    musicStarted = true;
    musicOn = true;
    updateMusicButton();
  } catch (_) {
    musicStarted = false;
    musicOn = false;
    updateMusicButton();
  }
}
function updateMusicButton() {
  const button = $("music-toggle");
  button.textContent = musicOn ? "♫ SOUND ON" : "♫ SOUND OFF";
  button.setAttribute("aria-pressed", String(musicOn));
}
$("music-toggle").addEventListener("click", async () => {
  if (!musicStarted || music.paused) {
    await startMusic();
    return;
  }
  musicOn = !musicOn;
  if (musicOn) await startMusic();
  else music.pause();
  updateMusicButton();
});
window.addEventListener("load", () => {
  music.volume = 0.38;
  music.play().then(() => { musicStarted = true; musicOn = true; updateMusicButton(); }).catch(() => {
    musicOn = false;
    updateMusicButton();
  });
}, { once: true });

function playUiSound(kind) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const patterns = {
    tap: [659, 784],
    gift: [523, 659, 784, 1047],
    reveal: [392, 523, 659, 784, 1047],
    success: [523, 659, 784, 988]
  };
  (patterns[kind] || patterns.tap).forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, now + index * 0.075);
    gain.gain.setValueAtTime(0.0001, now + index * 0.075);
    gain.gain.exponentialRampToValueAtTime(kind === "reveal" ? 0.025 : 0.018, now + index * 0.075 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.075 + 0.28);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + index * 0.075); osc.stop(now + index * 0.075 + 0.3);
  });
}
