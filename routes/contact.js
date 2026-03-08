const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");

// GET Contact page
router.get("/", (req, res) => {
  res.render("contact", { success: null, error: null });
});

// POST form submission
router.post("/", async (req, res) => {
  const { name, email, message } = req.body;

  try {
    await Contact.create({ name, email, message });
    res.render("contact", { success: "Your message has been sent! ✅", error: null });
  } catch (err) {
    console.error(err);
    res.render("contact", { success: null, error: "Something went wrong. Please try again." });
  }
});

module.exports = router;
