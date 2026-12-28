const colors = [
  "linear-gradient(to right, #ff5733, #ff7151, #ffb593)",
  "linear-gradient(to right, #10be00, #44ce37, #baffac)",
  "linear-gradient(to right, #0059ff, #3795ff, #9cd9ff)",
  "linear-gradient(to right, #ff0090, #ff4bb1, #ff8fcd)",
  "linear-gradient(to right, #9000ff, #b14aff, #e881ff)",
  "linear-gradient(to right, #ff0000, #ff4b4b, #ff9e9e)",
  "linear-gradient(to right, #ffbf00, #ffd145, #ffe696)",
];

const quotePara = document.getElementById("quoteText");
const authorPara = document.getElementById("quoteAuthor");
const quoteBtn = document.getElementById("quoteBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const category = document.getElementById("category");
const Msg = document.getElementById("msg");
const favCountEl = document.getElementById("favCount");
const qotdText = document.getElementById("qotdText");
const qotdAuthor = document.getElementById("qotdAuthor");
const themeToggle = document.getElementById("themeToggle");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearSearch = document.getElementById("clearSearch");
const searchResults = document.getElementById("searchResults");
const authBtn = document.getElementById("authBtn");
const authModal = document.getElementById("authModal");
const authClose = document.getElementById("authClose");
const authTitle = document.getElementById("authTitle");
const authForm = document.getElementById("authForm");
const authUsername = document.getElementById("authUsername");
const authPassword = document.getElementById("authPassword");
const authSubmit = document.getElementById("authSubmit");
const authToggle = document.getElementById("authToggle");
const authToggleText = document.getElementById("authToggleText");
const authError = document.getElementById("authError");
const shareTwitter = document.getElementById("shareTwitter");
const shareWhatsApp = document.getElementById("shareWhatsApp");
const shareFacebook = document.getElementById("shareFacebook");
const shareCopy = document.getElementById("shareCopy");
const downloadImage = document.getElementById("downloadImage");
const themeChanger = document.getElementById("themeChanger");
const themePalette = document.getElementById("themePalette");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentQuote = "";
let currentAuthor = "";
let currentUser = null;
let currentTheme = localStorage.getItem("theme") || "1";
let isDarkMode = localStorage.getItem("darkMode") === "true";

// Initialize theme
function initTheme() {
  document.documentElement.setAttribute("data-theme", currentTheme);
  // Set active state on theme palette
  if (themePalette) {
    themePalette.querySelectorAll(".theme-option").forEach((opt) => {
      opt.classList.remove("active");
      if (opt.getAttribute("data-theme") === currentTheme) {
        opt.classList.add("active");
      }
    });
  }
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️";
  } else {
    themeToggle.textContent = "🌙";
  }
}

initTheme();

// Theme changer click
themeChanger.addEventListener("click", () => {
  themePalette.classList.toggle("open");
});

// Close palette when clicking outside
document.addEventListener("click", (e) => {
  if (!themeChanger.contains(e.target) && !themePalette.contains(e.target)) {
    themePalette.classList.remove("open");
  }
});

// Theme option click
themePalette.addEventListener("click", (e) => {
  const option = e.target.closest(".theme-option");
  if (!option) return;

  const theme = option.getAttribute("data-theme");
  currentTheme = theme;
  localStorage.setItem("theme", theme);
  document.documentElement.setAttribute("data-theme", theme);

  themePalette.querySelectorAll(".theme-option").forEach((opt) => {
    opt.classList.remove("active");
  });
  option.classList.add("active");

  themePalette.classList.remove("open");
});

// Dark mode toggle
const savedTheme = localStorage.getItem("theme");
const savedDark = localStorage.getItem("darkMode");
if (savedTheme) {
  currentTheme = savedTheme;
  document.documentElement.setAttribute("data-theme", savedTheme);
}
if (savedDark === "true") {
  isDarkMode = true;
  document.body.classList.add("dark-mode");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle("dark-mode");
  themeToggle.textContent = isDarkMode ? "☀️" : "🌙";
  localStorage.setItem("darkMode", isDarkMode);
});

// ========================================
// Helper Functions
// ======================================== */

function getFavorites() {
  if (!currentUser) return [];
  const allFavs = JSON.parse(localStorage.getItem("allFavorites")) || {};
  return allFavs[currentUser.username] || [];
}

function saveFavorites(list) {
  if (!currentUser) return;
  const allFavs = JSON.parse(localStorage.getItem("allFavorites")) || {};
  allFavs[currentUser.username] = list;
  favorites = list;
  localStorage.setItem("allFavorites", JSON.stringify(allFavs));
  updateFavoritesCount();
}

function updateFavoritesCount() {
  if (favCountEl) {
    favCountEl.textContent = "Favorites: " + favorites.length;
  }
}

function showToast(text, type = "success") {
  Msg.textContent = text;
  Msg.style.color = type === "error" ? "#ef4444" : "#10b981";
  Msg.classList.add("show");
  setTimeout(() => {
    Msg.classList.remove("show");
  }, 2500);
}

// ========================================
// Quote of the Day
// ======================================== */

async function loadQuoteOfTheDay() {
  const today = new Date().toDateString();
  const stored = localStorage.getItem("qotd");
  const qotdData = stored ? JSON.parse(stored) : null;

  if (qotdData && qotdData.date === today) {
    qotdText.textContent = qotdData.quote;
    qotdAuthor.textContent = "- " + qotdData.author;
    return;
  }

  try {
    qotdText.textContent = "Fetching today's quote...";
    qotdAuthor.textContent = "";

    const response = await fetch("https://dummyjson.com/quotes/random");
    const data = await response.json();

    qotdText.textContent = data.quote;
    qotdAuthor.textContent = "- " + data.author;

    localStorage.setItem(
      "qotd",
      JSON.stringify({ date: today, quote: data.quote, author: data.author })
    );
  } catch (error) {
    qotdText.textContent = "Failed to load today's quote.";
    qotdAuthor.textContent = "";
    console.log("qotd error:", error);
  }
}

// ========================================
// Search Quotes
// ======================================== */

async function searchQuotes() {
  const query = searchInput.value.trim();
  if (!query) {
    searchResults.innerHTML = "";
    clearSearch.style.display = "none";
    return;
  }

  try {
    searchResults.innerHTML = '<div class="search-result"><p>Searching...</p></div>';

    const response = await fetch(
      "https://dummyjson.com/quotes/search?q=" + encodeURIComponent(query)
    );
    const data = await response.json();

    searchResults.innerHTML = "";

    if (!data.quotes || data.quotes.length === 0) {
      searchResults.innerHTML = '<div class="search-result"><p>No quotes found.</p></div>';
      clearSearch.style.display = "inline-block";
      return;
    }

    data.quotes.forEach((quote) => {
      const div = document.createElement("div");
      div.classList.add("search-result");
      div.innerHTML = '<p>"' + quote.quote + '"</p><small>- ' + quote.author + "</small>";
      div.style.cursor = "pointer";
      div.addEventListener("click", () => {
        quotePara.textContent = quote.quote;
        authorPara.textContent = "- " + quote.author;
        currentQuote = quote.quote;
        currentAuthor = quote.author;
        favBtn.innerText = "🤍";

        const favList = getFavorites();
        const exists = favList.some((item) => item.quote === currentQuote);
        favBtn.innerText = exists ? "❤️" : "🤍";

        searchResults.innerHTML = "";
        searchInput.value = "";
        clearSearch.style.display = "none";
      });
      searchResults.appendChild(div);
    });

    clearSearch.style.display = "inline-block";
  } catch (error) {
    searchResults.innerHTML = '<div class="search-result"><p>Search failed. Try again.</p></div>';
    console.log("search error:", error);
  }
}

function clearSearchResults() {
  searchInput.value = "";
  searchResults.innerHTML = "";
  clearSearch.style.display = "none";
}

// ========================================
// Get Random Quote
// ======================================== */

const categoryKeywords = {
  motivational: "motivat",
  success: "success",
  life: "life",
  wisdom: "wisdom",
  love: "love",
  happiness: "happiness",
  technology: "technolog",
  education: "educat",
  sports: "sport",
};

async function fetchRandomQuote() {
  const response = await fetch("https://dummyjson.com/quotes/random");
  return response.json();
}

async function fetchQuoteBatch(skip, limit) {
  const response = await fetch(
    "https://dummyjson.com/quotes?limit=" + limit + "&skip=" + skip
  );
  const data = await response.json();
  return data.quotes || [];
}

async function getQuote() {
  try {
    quotePara.textContent = "Loading...";
    authorPara.textContent = "";
    Msg.textContent = "";

    const selectedCategory = category.value;

    let quoteData = null;

    if (!selectedCategory) {
      quoteData = await fetchRandomQuote();
    } else {
      const keyword = categoryKeywords[selectedCategory] || selectedCategory;
      let filtered = [];
      // Try a few random batches to find matching quotes
      for (let attempt = 0; attempt < 3 && filtered.length === 0; attempt++) {
        const skip = Math.floor(Math.random() * 1400);
        const batch = await fetchQuoteBatch(skip, 50);
        filtered = batch.filter((q) =>
          (q.quote + " " + q.author).toLowerCase().includes(keyword)
        );
      }
      // Fallback to first 100 quotes if still empty
      if (filtered.length === 0) {
        const batch = await fetchQuoteBatch(0, 100);
        filtered = batch.filter((q) =>
          (q.quote + " " + q.author).toLowerCase().includes(keyword)
        );
      }
      if (filtered.length > 0) {
        quoteData = filtered[Math.floor(Math.random() * filtered.length)];
      } else {
        quoteData = await fetchRandomQuote();
      }
    }

    quotePara.textContent = quoteData.quote;
    authorPara.textContent = "- " + quoteData.author;
    currentQuote = quoteData.quote;
    currentAuthor = quoteData.author;
    favBtn.innerText = "🤍";

    const favList = getFavorites();
    const exists = favList.some((item) => item.quote === currentQuote);
    favBtn.innerText = exists ? "❤️" : "🤍";
  } catch (error) {
    quotePara.textContent = "Failed to load quote.";
    authorPara.textContent = "";
    console.log("error:", error);
    Msg.textContent = "";
  }
}

// ========================================
// Favorites
// ======================================== */

favBtn.addEventListener("click", () => {
  if (!currentUser) {
    authTitle.textContent = "Sign In to Save Favorites";
    authSubmit.textContent = "Sign In";
    authToggleText.textContent = "Sign up";
    authToggle.innerHTML = "Don't have an account? <span id='authToggleText' style='cursor:pointer;color:var(--theme-accent);text-decoration:underline;'>Sign up</span>";
    authModal.style.display = "flex";
    return;
  }

  const favList = getFavorites();
  const quoteData = { quote: currentQuote, author: currentAuthor };

  const alreadyExists = favList.some((item) => item.quote === quoteData.quote);

  if (alreadyExists) {
    showToast("Quote already added!", "error");
    return;
  }

  favList.push(quoteData);
  saveFavorites(favList);
  favBtn.innerText = "❤️";
  showToast("Added to favorites!");
});

function copyQuote() {
  const fullPara = quotePara.textContent + " " + authorPara.textContent;
  navigator.clipboard.writeText(fullPara).then(() => {
    showToast("Quote copied to clipboard!");
  });
}

// ========================================
// Authentication
// ======================================== */

function getCurrentUser() {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
  currentUser = user;
  localStorage.setItem("currentUser", JSON.stringify(user));
  updateAuthUI();
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  favorites = [];
  updateAuthUI();
  updateFavoritesCount();
  favBtn.innerText = "🤍";
  if (typeof showFavorites === "function") {
    showFavorites();
  }
  showToast("Signed out successfully");
}

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || {};
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function signup(e) {
  e.preventDefault();
  const users = getUsers();
  const username = authUsername.value.trim();
  const password = authPassword.value.trim();

  if (!username || !password) {
    authError.textContent = "Please enter username and password.";
    authError.style.display = "block";
    return;
  }

  if (users[username]) {
    authError.textContent = "Username already exists. Sign in instead.";
    authError.style.display = "block";
    return;
  }

  users[username] = { username: username, password: password };
  saveUsers(users);
  setCurrentUser({ username: username, password: password });
  authError.style.display = "none";
  authModal.style.display = "none";
  authUsername.value = "";
  authPassword.value = "";
  showToast("Account created successfully!");
}

function login(e) {
  e.preventDefault();
  const users = getUsers();
  const username = authUsername.value.trim();
  const password = authPassword.value.trim();

  if (!username || !password) {
    authError.textContent = "Please enter username and password.";
    authError.style.display = "block";
    return;
  }

  if (!users[username] || users[username].password !== password) {
    authError.textContent = "Invalid username or password.";
    authError.style.display = "block";
    return;
  }

  setCurrentUser({ username: username, password: password });
  authError.style.display = "none";
  authModal.style.display = "none";
  authUsername.value = "";
  authPassword.value = "";

  const userFavs = getFavorites();
  favorites = userFavs;
  updateFavoritesCount();
  showToast("Welcome back!");
}

function updateAuthUI() {
  const user = getCurrentUser();
  const userView = document.getElementById("userView");
  const userUsername = document.getElementById("userUsername");
  if (user) {
    authBtn.classList.add("auth-logged-in");
    authBtn.innerHTML =
      '<svg class="icon-user" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> <span class="welcome-text">Welcome</span> <span class="username-text">' +
      user.username +
      "</span>";
    authBtn.onclick = () => {
      authTitle.textContent = "";
      if (userView) {
        userView.style.display = "block";
      }
      if (userUsername) {
        userUsername.textContent = user.username;
      }
      if (authForm) {
        authForm.style.display = "none";
      }
      authModal.style.display = "flex";
    };
  } else {
    authBtn.classList.remove("auth-logged-in");
    authBtn.textContent = "Sign In";
    authBtn.onclick = () => {
      authTitle.textContent = "Welcome Back";
      authSubmit.textContent = "Sign In";
      authToggleText.textContent = "Sign up";
      authToggle.innerHTML =
        "Don't have an account? <span id='authToggleText' style='cursor:pointer;color:var(--theme-accent);text-decoration:underline;'>Sign up</span>";
      if (authForm) {
        authForm.style.display = "block";
      }
      if (userView) {
        userView.style.display = "none";
      }
      authModal.style.display = "flex";
    };
  }
}

// ========================================
// Social Sharing
// ======================================== */

const shareUrl = window.location.origin + window.location.pathname;

shareTwitter.addEventListener("click", () => {
  const quoteText = currentQuote + " — " + currentAuthor;
  const twitterUrl = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(quoteText) + "&url=" + encodeURIComponent(shareUrl);
  window.open(twitterUrl, "_blank", "width=550,height=420");
});

shareWhatsApp.addEventListener("click", () => {
  const quoteText = currentQuote + " — " + currentAuthor;
  const shareText = quoteText + "\n\n" + shareUrl;
  const whatsappUrl = "https://wa.me/?text=" + encodeURIComponent(shareText);
  window.open(whatsappUrl, "_blank");
});

shareFacebook.addEventListener("click", () => {
  const quoteText = currentQuote + " — " + currentAuthor;
  const facebookUrl = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(shareUrl) + "&quote=" + encodeURIComponent(quoteText);
  window.open(facebookUrl, "_blank", "width=550,height=420");
});

shareCopy.addEventListener("click", () => {
  const quoteText = currentQuote + " — " + currentAuthor;
  const shareText = quoteText + "\n\n" + shareUrl;
  navigator.clipboard.writeText(shareText).then(() => {
    showToast("Quote link copied!");
  });
});

// Download quote as image
downloadImage.addEventListener("click", () => {
  if (!currentQuote) {
    showToast("No quote to download yet!", "error");
    return;
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const width = 800;
  const height = 800;
  canvas.width = width;
  canvas.height = height;

  const isDark = document.body.classList.contains("dark-mode");
  const themeGradient = getComputedStyle(document.documentElement).getPropertyValue("--theme-gradient").trim();
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  const cssColors = themeGradient.match(/#[0-9a-fA-F]{6}/g) || ["#3b82f6", "#0ea5e9", "#1e3a8a"];
  const stops = Math.min(3, cssColors.length);
  for (let i = 0; i < stops; i++) {
    gradient.addColorStop(i / (stops - 1 || 1), cssColors[i]);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxWidth = width - 120;
  const words = currentQuote.split(" ");
  let line = "";
  let lines = [];
  const lineHeight = 45;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      lines.push(line);
      line = words[n] + " ";
    } else {
      line = testLine;
    }
  }
  lines.push(line);

  const textHeight = lines.length * lineHeight;
  const startY = height / 2 - textHeight / 2 - 20;

  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 4;

  lines.forEach((line, index) => {
    ctx.fillText(line.trim(), width / 2, startY + index * lineHeight);
  });

  ctx.shadowBlur = 0;
  ctx.font = "20px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fillText("— " + currentAuthor, width / 2, startY + textHeight + 40);

  ctx.font = "14px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
  ctx.fillText("Generated with Random Quote Generator", width / 2, height - 40);

  const link = document.createElement("a");
  link.download = "quote-" + Date.now() + ".png";
  link.href = canvas.toDataURL("image/png");
  link.click();

  showToast("Quote image downloaded!");
});

// ========================================
// Event Listeners & Init
// ======================================== */

quoteBtn.addEventListener("click", getQuote);
copyBtn.addEventListener("click", copyQuote);
searchBtn.addEventListener("click", searchQuotes);
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchQuotes();
  }
});
clearSearch.addEventListener("click", clearSearchResults);

// Auth modal
authClose.addEventListener("click", () => {
  authModal.style.display = "none";
});

const signOutBtn = document.getElementById("signOutBtn");
if (signOutBtn) {
  signOutBtn.addEventListener("click", () => {
    logout();
    authModal.style.display = "none";
  });
}

window.addEventListener("click", (e) => {
  if (e.target === authModal) {
    authModal.style.display = "none";
  }
});

authForm.addEventListener("submit", (e) => {
  if (authSubmit.textContent === "Sign Up") {
    signup(e);
  } else {
    login(e);
  }
});

authToggle.addEventListener("click", (e) => {
  e.preventDefault();
  if (authToggleText.textContent === "Sign up") {
    authTitle.textContent = "Create Account";
    authSubmit.textContent = "Sign Up";
    authToggleText.textContent = "Sign in";
    authToggle.innerHTML = "Already have an account? <span id='authToggleText' style='cursor:pointer;color:var(--theme-accent);text-decoration:underline;'>Sign in</span>";
  } else {
    authTitle.textContent = "Welcome Back";
    authSubmit.textContent = "Sign In";
    authToggleText.textContent = "Sign up";
    authToggle.innerHTML = "Don't have an account? <span id='authToggleText' style='cursor:pointer;color:var(--theme-accent);text-decoration:underline;'>Sign up</span>";
  }
});

// Initialize auth
const savedUser = getCurrentUser();
if (savedUser) {
  setCurrentUser(savedUser);
  favorites = getFavorites();
}
updateAuthUI();

updateFavoritesCount();
loadQuoteOfTheDay();

