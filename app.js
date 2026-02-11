// ---- Sample Sales Profiles ----
const profiles = [
  {
    name: "Alex Rivera",
    title: "Enterprise Account Executive",
    company: "Cloudify Inc.",
    emoji: "\u{1F525}",
    stats: ["$2.4M ARR", "142% quota", "SaaS"],
  },
  {
    name: "Jordan Lee",
    title: "Senior SDR Manager",
    company: "DataStack.io",
    emoji: "\u{1F4A1}",
    stats: ["40 meetings/mo", "Team of 8", "B2B"],
  },
  {
    name: "Morgan Chen",
    title: "VP of Sales",
    company: "Fintex Solutions",
    emoji: "\u{1F680}",
    stats: ["$12M pipeline", "28 reps", "FinTech"],
  },
  {
    name: "Taylor Brooks",
    title: "Mid-Market AE",
    company: "SecureOps",
    emoji: "\u{1F3AF}",
    stats: ["$1.1M closed", "38 deals", "Cyber"],
  },
  {
    name: "Casey Kim",
    title: "Sales Engineer",
    company: "APIHub",
    emoji: "\u{1F916}",
    stats: ["96% win rate", "Demo expert", "DevTools"],
  },
  {
    name: "Drew Patel",
    title: "BDR Team Lead",
    company: "GrowthLoop",
    emoji: "\u{26A1}",
    stats: ["60 calls/day", "Top 1%", "MarTech"],
  },
  {
    name: "Sam Ortiz",
    title: "Strategic Accounts Director",
    company: "NexGen AI",
    emoji: "\u{1F30E}",
    stats: ["$8M book", "Fortune 500", "AI/ML"],
  },
  {
    name: "Riley Nakamura",
    title: "Channel Sales Manager",
    company: "InfraCore",
    emoji: "\u{1F91D}",
    stats: ["50 partners", "3x growth", "Cloud"],
  },
];

// ---- State ----
let currentIndex = 0;
let dragStartX = 0;
let dragCurrentX = 0;
let isDragging = false;
let pendingLikeProfile = null;

// ---- DOM refs ----
const cardContainer = document.getElementById("cardContainer");
const emptyState = document.getElementById("emptyState");
const btnPass = document.getElementById("btnPass");
const btnLike = document.getElementById("btnLike");
const modalOverlay = document.getElementById("modalOverlay");
const modalProfileName = document.getElementById("modalProfileName");
const emailForm = document.getElementById("emailForm");
const emailInput = document.getElementById("emailInput");
const btnCancel = document.getElementById("btnCancel");
const toast = document.getElementById("toast");

// ---- Render Cards ----
function renderCards() {
  cardContainer.innerHTML = "";

  if (currentIndex >= profiles.length) {
    cardContainer.classList.add("hidden");
    document.querySelector(".buttons").classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }

  // Show up to 3 stacked cards
  const visibleCount = Math.min(3, profiles.length - currentIndex);
  for (let i = visibleCount - 1; i >= 0; i--) {
    const profile = profiles[currentIndex + i];
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="stamp stamp-like">LIKE</div>
      <div class="stamp stamp-pass">NOPE</div>
      <div class="avatar">${profile.emoji}</div>
      <div class="info">
        <div class="name">${profile.name}</div>
        <div class="title">${profile.title}</div>
        <div class="company">${profile.company}</div>
        <div class="stats">
          ${profile.stats.map((s) => `<span>${s}</span>`).join("")}
        </div>
      </div>
    `;

    // Only the top card is interactive
    if (i === 0) {
      card.addEventListener("pointerdown", onDragStart);
    }

    cardContainer.appendChild(card);
  }
}

// ---- Drag / Swipe Handling ----
function onDragStart(e) {
  isDragging = true;
  dragStartX = e.clientX;
  dragCurrentX = 0;
  const card = cardContainer.lastElementChild;
  card.style.transition = "none";
  document.addEventListener("pointermove", onDragMove);
  document.addEventListener("pointerup", onDragEnd);
}

function onDragMove(e) {
  if (!isDragging) return;
  dragCurrentX = e.clientX - dragStartX;
  const card = cardContainer.lastElementChild;
  if (!card) return;

  const rotation = dragCurrentX * 0.08;
  card.style.transform = `translateX(${dragCurrentX}px) rotate(${rotation}deg)`;

  // Show stamps based on direction
  const likeStamp = card.querySelector(".stamp-like");
  const passStamp = card.querySelector(".stamp-pass");
  const threshold = 60;

  if (dragCurrentX > threshold) {
    likeStamp.style.opacity = Math.min((dragCurrentX - threshold) / 80, 1);
    passStamp.style.opacity = 0;
  } else if (dragCurrentX < -threshold) {
    passStamp.style.opacity = Math.min((-dragCurrentX - threshold) / 80, 1);
    likeStamp.style.opacity = 0;
  } else {
    likeStamp.style.opacity = 0;
    passStamp.style.opacity = 0;
  }
}

function onDragEnd() {
  if (!isDragging) return;
  isDragging = false;
  document.removeEventListener("pointermove", onDragMove);
  document.removeEventListener("pointerup", onDragEnd);

  const card = cardContainer.lastElementChild;
  if (!card) return;

  const swipeThreshold = 100;

  if (dragCurrentX > swipeThreshold) {
    animateSwipe(card, "right");
  } else if (dragCurrentX < -swipeThreshold) {
    animateSwipe(card, "left");
  } else {
    // Snap back
    card.style.transition = "transform 0.3s ease";
    card.style.transform = "";
    card.querySelector(".stamp-like").style.opacity = 0;
    card.querySelector(".stamp-pass").style.opacity = 0;
  }
}

// ---- Animate Swipe ----
function animateSwipe(card, direction) {
  card.style.transition = "";
  card.classList.add(direction === "right" ? "swiping-right" : "swiping-left");

  card.addEventListener("animationend", () => {
    if (direction === "right") {
      showEmailModal(profiles[currentIndex]);
    } else {
      currentIndex++;
      renderCards();
    }
  });
}

// ---- Button Handlers ----
btnPass.addEventListener("click", () => {
  const card = cardContainer.lastElementChild;
  if (!card || currentIndex >= profiles.length) return;
  animateSwipe(card, "left");
});

btnLike.addEventListener("click", () => {
  const card = cardContainer.lastElementChild;
  if (!card || currentIndex >= profiles.length) return;
  animateSwipe(card, "right");
});

// ---- Email Modal ----
function showEmailModal(profile) {
  pendingLikeProfile = profile;
  modalProfileName.textContent = `Leave your email to connect with ${profile.name}`;
  emailInput.value = "";
  modalOverlay.classList.remove("hidden");
  emailInput.focus();
}

function hideEmailModal() {
  modalOverlay.classList.add("hidden");
  pendingLikeProfile = null;
  currentIndex++;
  renderCards();
}

btnCancel.addEventListener("click", hideEmailModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) hideEmailModal();
});

emailForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = emailInput.value.trim();
  if (!email) return;

  console.log(
    `Interest submitted: ${email} -> ${pendingLikeProfile.name} (${pendingLikeProfile.company})`
  );

  showToast(`Thanks! We'll connect you with ${pendingLikeProfile.name}.`);
  hideEmailModal();
});

// ---- Toast ----
function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3000);
}

// ---- Keyboard support ----
document.addEventListener("keydown", (e) => {
  if (!modalOverlay.classList.contains("hidden")) {
    if (e.key === "Escape") hideEmailModal();
    return;
  }
  if (e.key === "ArrowLeft") btnPass.click();
  if (e.key === "ArrowRight") btnLike.click();
});

// ---- Init ----
renderCards();
