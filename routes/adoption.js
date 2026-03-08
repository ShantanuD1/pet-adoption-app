const express = require("express");
const router = express.Router();
const Pet = require("../models/Pet");
const Application = require("../models/Application");

// Middleware: logged-in users only
function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  req.flash("error", "Please login to apply for adoption");
  res.redirect("/login");
}

// Adoption form page
router.get("/:petId", isLoggedIn, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.petId);
    if (!pet || pet.status !== "Available") {
      req.flash("error", "Pet not available for adoption");
      return res.redirect("/pets");
    }
    res.render("adopt_form", { pet });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error loading adoption form");
    res.redirect("/pets");
  }
});

// Handle adoption form
router.post("/:petId", isLoggedIn, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      housingType,
      existingPets,
      experience,
      reason,
    } = req.body;

    const existing = await Application.findOne({
      pet: req.params.petId,
      user: req.session.user.id,
      status: "Pending",
    });

    if (existing) {
      req.flash("info", "You already applied for this pet.");
      return res.redirect("/pets/" + req.params.petId);
    }

    const application = new Application({
      user: req.session.user.id,
      pet: req.params.petId,
      name,
      email,
      phone,
      address,
      housingType,
      existingPets,
      experience,
      reason,
    });

    await application.save();

    req.flash("success", "Adoption request submitted!");
    res.redirect("/pets/" + req.params.petId);
  } catch (err) {
    console.error(err);
    req.flash("error", "Error submitting request");
    res.redirect("/pets/" + req.params.petId);
  }
});

module.exports = router;
