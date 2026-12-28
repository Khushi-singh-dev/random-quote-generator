const favoritesContainer = document.getElementById("favoritesContainer");
const favCountEl = document.getElementById("favCount");
const emptyState = document.getElementById("emptyState");

let currentUser = null;
let favorites = [];

function getCurrentUser() {
  const user = localStorage.getItem("currentUser");
  return user ? JSON.parse(user) : null;
}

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
  updateCount();
  render();
}

function updateCount() {
  if (favCountEl) {
    favCountEl.textContent = "Favorites: " + favorites.length;
  }
}

function render() {
  favoritesContainer.innerHTML = "";

  if (!currentUser) {
    favoritesContainer.innerHTML =
      '<div class="empty-state"><div class="empty-icon">🔐</div><h3>Please sign in to see your favorites</h3><p>Create an account or sign in to access your saved quotes.</p></div>';
    if (favCountEl) favCountEl.textContent = "Favorites: 0";
    return;
  }

  if (favorites.length === 0) {
    emptyState.style.display = "block";
    if (favCountEl) favCountEl.textContent = "Favorites: 0";
    return;
  }

  emptyState.style.display = "none";

  favorites.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "favorite-card";

    div.innerHTML = `
      <div class="favorite-content">
        <p class="favorite-quote">"${item.quote}"</p>
        <small class="favorite-author">- ${item.author}</small>
      </div>
      <button class="btn-remove" aria-label="Remove quote" onclick="removeFavorite(${index})">Remove</button>
    `;

    favoritesContainer.appendChild(div);
  });

  if (favCountEl) favCountEl.textContent = "Favorites: " + favorites.length;
}

window.removeFavorite = function (index) {
  favorites.splice(index, 1);
  saveFavorites(favorites);
};

// Auth functions
function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  favorites = [];
  updateCount();
  render();
  showToast("Signed out successfully");
}

function showToast(text) {
  const toast = document.createElement("div");
  toast.className = "toast show";
  toast.textContent = text;
  toast.style.cssText = `
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    padding: 1rem 2rem;
    border-radius: 14px;
    background: var(--theme-card-bg);
    color: var(--theme-text-primary);
    border: 1px solid var(--theme-border);
    box-shadow: var(--theme-shadow);
    font-weight: 600;
    font-size: 0.95rem;
    backdrop-filter: blur(10px);
    z-index: 1000;
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2500);
}

// Auth modal
const authModal = document.getElementById("authModal");
const authClose = document.getElementById("authClose");
const authBtn = document.getElementById("authBtn");
const authForm = document.getElementById("authForm");
const authSubmit = document.getElementById("authSubmit");
const authTitle = document.getElementById("authTitle");
const authUsername = document.getElementById("authUsername");
const authPassword = document.getElementById("authPassword");
const authToggle = document.getElementById("authToggle");
const authToggleText = document.getElementById("authToggleText");
const authError = document.getElementById("authError");
const userView = document.getElementById("userView");
const userUsername = document.getElementById("userUsername");
const signOutBtn = document.getElementById("signOutBtn");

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
  currentUser = { username: username, password: password };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  authError.style.display = "none";
  authModal.style.display = "none";
  authUsername.value = "";
  authPassword.value = "";
  favorites = getFavorites();
  render();
  updateCount();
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

  currentUser = { username: username, password: password };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  authError.style.display = "none";
  authModal.style.display = "none";
  authUsername.value = "";
  authPassword.value = "";
  favorites = getFavorites();
  render();
  updateCount();
  showToast("Welcome back!");
}

function updateAuthUI() {
  const user = getCurrentUser();
  const userView = document.getElementById("userView");
  const userUsername = document.getElementById("userUsername");
  const authForm = document.getElementById("authForm");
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

// Theme changer
const themeChanger = document.getElementById("themeChanger");
const themePalette = document.getElementById("themePalette");
let currentTheme = localStorage.getItem("theme") || "1";

function initTheme() {
  document.documentElement.setAttribute("data-theme", currentTheme);
  if (themePalette) {
    themePalette.querySelectorAll(".theme-option").forEach((opt) => {
      opt.classList.remove("active");
      if (opt.getAttribute("data-theme") === currentTheme) {
        opt.classList.add("active");
      }
    });
  }
}

initTheme();

if (themeChanger) {
  themeChanger.addEventListener("click", (e) => {
    e.stopPropagation();
    themePalette.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (!themeChanger.contains(e.target) && !themePalette.contains(e.target)) {
      themePalette.classList.remove("open");
    }
  });

  themePalette.addEventListener("click", (e) => {
    const option = e.target.closest(".theme-option");
    if (!option) return;

    currentTheme = option.getAttribute("data-theme");
    localStorage.setItem("theme", currentTheme);
    document.documentElement.setAttribute("data-theme", currentTheme);

    themePalette.querySelectorAll(".theme-option").forEach((opt) => {
      opt.classList.remove("active");
    });
    option.classList.add("active");

    themePalette.classList.remove("open");
  });
}

// Init
currentUser = getCurrentUser();
if (currentUser) {
  favorites = getFavorites();
}
updateAuthUI();
updateCount();
render();

authClose.addEventListener("click", () => {
  authModal.style.display = "none";
});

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
    authToggle.innerHTML =
      "Already have an account? <span id='authToggleText' style='cursor:pointer;color:var(--theme-accent);text-decoration:underline;'>Sign in</span>";
  } else {
    authTitle.textContent = "Welcome Back";
    authSubmit.textContent = "Sign In";
    authToggleText.textContent = "Sign up";
    authToggle.innerHTML =
      "Don't have an account? <span id='authToggleText' style='cursor:pointer;color:var(--theme-accent);text-decoration:underline;'>Sign up</span>";
  }
});