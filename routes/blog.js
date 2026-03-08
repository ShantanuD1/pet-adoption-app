const express = require("express");
const router = express.Router();
const Blog = require("../models/Blog");

// Blog list page
router.get("/", async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  res.render("blog", { blogs });
});

// Single blog detail
router.get("/:slug", async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug });
  if (!blog) return res.redirect("/blog");
  res.render("blog_detail", { blog });
});

module.exports = router;
