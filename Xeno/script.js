// ---------- GLOBAL ----------
let user = null;
let posts = [];
let lastPosts = "";
let selectedFile = null;

// ---------- INIT ----------
document.addEventListener("DOMContentLoaded", () => {
  init();
});

function init() {
  user = JSON.parse(localStorage.getItem("user"));

  if (user) {
    startApp();
  } else {
    document.getElementById("loginBox").style.display = "block";
  }
}

// ---------- SIGNUP ----------
function setUsername() {
  const input = document.getElementById("usernameInput");

  if (!input || input.value.trim() === "") return;

  user = {
    name: input.value.trim(),
    avatar: input.value.charAt(0).toUpperCase()
  };

  localStorage.setItem("user", JSON.stringify(user));
  startApp();
}

// ---------- START ----------
function startApp() {
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("app").style.display = "block";

  renderProfile();
  setupMediaUpload();
  loadPosts();
}

// ---------- PROFILE ----------
function renderProfile() {
  const profile = document.getElementById("profile");

  profile.innerHTML = `
    <div class="avatar">${user.avatar}</div>
    <div>@${user.name}</div>
    <button onclick="editProfile()">Edit</button>
  `;
}

// ---------- EDIT PROFILE ----------
function editProfile() {
  const newName = prompt("Enter new username:");
  if (!newName) return;

  user.name = newName;
  user.avatar = newName.charAt(0).toUpperCase();

  localStorage.setItem("user", JSON.stringify(user));
  renderProfile();
}

// ---------- MEDIA SETUP ----------
function setupMediaUpload() {
  const fileInput = document.getElementById("fileInput");
  const preview = document.getElementById("preview");
  const postBox = document.querySelector(".post-box");

  if (!fileInput || !postBox) return;

  fileInput.addEventListener("change", handleFile);

  postBox.addEventListener("dragover", (e) => {
    e.preventDefault();
    postBox.classList.add("dragover");
  });

  postBox.addEventListener("dragleave", () => {
    postBox.classList.remove("dragover");
  });

  postBox.addEventListener("drop", (e) => {
    e.preventDefault();
    postBox.classList.remove("dragover");

    const file = e.dataTransfer.files[0];
    handleFile({ target: { files: [file] } });
  });
}

// ---------- FILE HANDLER ----------
function handleFile(e) {
  const file = e.target.files[0];
  if (!file) return;

  const preview = document.getElementById("preview");

  const reader = new FileReader();

  reader.onload = function (event) {
    const url = event.target.result;

    if (file.type.startsWith("video")) {
      preview.innerHTML = `<video src="${url}" controls></video>`;
    } else {
      preview.innerHTML = `<img src="${url}">`;
    }

    selectedFile = url;
  };

  reader.readAsDataURL(file);
}

// ---------- POST ----------
const postBtn = document.getElementById("postBtn");
const postInput = document.getElementById("postInput");

if (postBtn) {
  postBtn.addEventListener("click", async () => {
    const text = postInput.value;

    if (!text.trim() && !selectedFile) return;

    await fetch("http://localhost:3000/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        user: user.name,
        avatar: user.avatar,
        content: text,
        media: selectedFile
      })
    });

    postInput.value = "";
    document.getElementById("preview").innerHTML = "";
    selectedFile = null;

    loadPosts();
  });
}

// ---------- LOAD ----------
async function loadPosts() {
  const res = await fetch("http://localhost:3000/posts");
  const data = await res.json();

  const newData = JSON.stringify(data);

  if (newData !== lastPosts) {
    posts = data;
    renderPosts();
    lastPosts = newData;
  }
}

// ---------- AUTO REFRESH ----------
setInterval(() => {
  loadPosts();
}, 3000);

// ---------- RENDER ----------
function renderPosts() {
  const feed = document.getElementById("feed");
  feed.innerHTML = "";

  posts.forEach(post => {
    const div = document.createElement("div");
    div.className = "post";

    div.innerHTML = `
      <div class="avatar">${post.avatar}</div>
      <div class="post-content">
        <div class="username">@${post.user}</div>
        <div>${post.content}</div>

        ${renderMedia(post.media)}

        <button onclick="likePost(${post.id})">❤️ ${post.likes}</button>
      </div>
    `;

    feed.appendChild(div);
  });
}

// ---------- MEDIA ----------
function renderMedia(url) {
  if (!url) return "";

  if (url.startsWith("data:image")) {
    return `<img src="${url}" style="width:100%; margin-top:8px; border-radius:10px;">`;
  }

  if (url.startsWith("data:video")) {
    return `<video src="${url}" controls style="width:100%; margin-top:8px; border-radius:10px;"></video>`;
  }

  return "";
}

// ---------- LIKE ----------
async function likePost(id) {
  const post = posts.find(p => p.id === id);

  if (!post.likedBy) post.likedBy = [];

  if (post.likedBy.includes(user.name)) {
    alert("Already liked!");
    return;
  }

  post.likes++;
  post.likedBy.push(user.name);

  await fetch(`http://localhost:3000/posts/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(post)
  });

  loadPosts();
}