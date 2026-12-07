const $ = (id) => document.getElementById(id);
const date = new Date(`${INVITATION.date}T${to24Hour(INVITATION.time)}:00`);

function to24Hour(value) {
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return "17:00";
  let h = Number(match[1]), m = match[2], ap = match[3].toUpperCase();
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${m}`;
}
function formatDate(d) {
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
function weekday(d) { return d.toLocaleDateString("en-IN", { weekday: "long" }); }

$("welcomeMessage").textContent = INVITATION.welcomeMessage;
$("venueName").textContent = INVITATION.venueName;
$("venueAddress").textContent = INVITATION.address;
$("eventDate").textContent = formatDate(date);
$("weekday").textContent = weekday(date);
$("eventTime").textContent = INVITATION.time;
$("eventVenue").textContent = INVITATION.venueName;
$("eventAddress").textContent = INVITATION.address;
$("familyNames").innerHTML = `${escapeHtml(INVITATION.familyNames)}<br><span class="family-children">${escapeHtml(INVITATION.childrenNames)}</span>`;
$("countdownCaption").textContent = `${weekday(date)}, ${formatDate(date)} • ${INVITATION.time}`;
const mapQuery = encodeURIComponent(INVITATION.mapQuery || INVITATION.address);

$("mapFrame").src = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
$("directionsLink").href = INVITATION.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function updateCountdown() {
  let diff = date.getTime() - Date.now();
  if (diff < 0) diff = 0;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff % 86400000 / 3600000);
  const mins = Math.floor(diff % 3600000 / 60000);
  const secs = Math.floor(diff % 60000 / 1000);
  $("days").textContent = String(days).padStart(2, "0");
  $("hours").textContent = String(hours).padStart(2, "0");
  $("minutes").textContent = String(mins).padStart(2, "0");
  $("seconds").textContent = String(secs).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2200);
}
$("copyAddress").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(INVITATION.address); toast("Address copied!"); }
  catch { toast("Please copy: " + INVITATION.address); }
});
$("shareButton").addEventListener("click", async () => {
  const shareData = { title: "Housewarming Invitation", text: `You are invited to ${INVITATION.venueName}, ${INVITATION.address} on ${formatDate(date)} at ${INVITATION.time}.`, url: location.href };
  try { if (navigator.share) await navigator.share(shareData); else { await navigator.clipboard.writeText(shareData.text + " " + shareData.url); toast("Invitation details copied!"); } }
  catch (e) { if (e.name !== "AbortError") toast("Sharing is not available on this browser."); }
});
// Decorative falling petals
const petals = document.querySelector(".petals");
for (let i = 0; i < 18; i++) {
  const p = document.createElement("i"); p.className = "petal";
  p.style.left = Math.random() * 100 + "%";
  p.style.animationDuration = (9 + Math.random() * 13) + "s";
  p.style.animationDelay = (-Math.random() * 18) + "s";
  p.style.opacity = (.25 + Math.random() * .45);
  petals.appendChild(p);
}

// CUSTOM BACKGROUND MUSIC
const music = document.getElementById("backgroundMusic");
const musicButton = document.getElementById("musicToggle");

music.volume = 0.8;

musicButton.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicButton.innerHTML = "♫";
      musicButton.title = "Pause Music";
      console.log("Music is playing!");
    } else {
      music.pause();
      musicButton.innerHTML = "▶";
      musicButton.title = "Play Music";
    }
  } catch (error) {
    console.error("Music error:", error);
    alert("Unable to play music. Check your MP3 file.");
  }
});


// Scroll reveal: sections and text gently move into view as the visitor scrolls.
const revealTargets = [
  ...document.querySelectorAll(
    ".welcome-card, .dua-panel, .countdown-panel, .venue-panel, .schedule-panel, .closing, .third-invitation-page"
  ),
  ...document.querySelectorAll(
    ".welcome-card h2, .welcome-card .body-copy, .welcome-card .family-blessing, " +
    ".dua-panel h2, .dua-panel .sub-title, .dua-panel .body-copy, " +
    ".countdown-panel .eyebrow, .countdown-panel .date-caption, " +
    ".venue-panel h2, .venue-panel .address, .map-frame, " +
    ".schedule-panel h2, .event-row, .closing .body-copy, .closing .signature, " +
    ".third-invitation-page .eyebrow, .third-invitation-page .invitation-heading, " +
    ".third-invitation-page .invitation-message, .third-invitation-page .ornament, " +
    ".third-invitation-page .family-name-box, .third-invitation-page .invitation-info, " +
    ".third-invitation-page .detail-card, .third-invitation-page .details-footer, " +
    ".third-invitation-page .muted"
  )
];
revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  if (element.classList.contains("event-row")) {
    element.style.transitionDelay = `${(index % 3) * 100}ms`;
  }
});
document.querySelectorAll(".countdown").forEach(el => {
  el.classList.add("reveal", "reveal-stagger");
});
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-visible");
        observer.unobserve(entry.target); // reveal once, then keep it visible
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach(el => revealObserver.observe(el));
  document.querySelectorAll(".countdown").forEach(el => revealObserver.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add("reveal-visible"));
  document.querySelectorAll(".countdown").forEach(el => el.classList.add("reveal-visible"));
}
