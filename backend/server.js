const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" })); // important for images

let posts = [];

// GET posts
app.get("/posts", (req, res) => {
  res.json(posts);
});

// CREATE post
app.post("/posts", (req, res) => {
  const newPost = {
    id: Date.now(),
    user: req.body.user,
    avatar: req.body.avatar,
    content: req.body.content,
    media: req.body.media || null, // ✅ FIXED
    likes: 0,
    likedBy: []
  };

  posts.unshift(newPost);
  res.json(newPost);
});

// UPDATE (likes)
app.put("/posts/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const index = posts.findIndex(p => p.id === id);

  if (index !== -1) {
    posts[index] = req.body;
  }

  res.json({ success: true });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});