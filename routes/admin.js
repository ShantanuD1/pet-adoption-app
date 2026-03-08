const express = require("express");
const router = express.Router();
const Pet = require("../models/Pet");
const Application = require("../models/Application"); // new model
const multer = require("multer");

const path = require("path");
const fs = require("fs");
const { Parser } = require("json2csv"); // for CSV export

// Middleware to protect single admin
function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === "admin") {
    return next();
  }
  req.flash("error", "Access denied");
  res.redirect("/login");
}

// Multer setup for image upload to public/uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, "..", "public", "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Dashboard with stats + filters
router.get("/dashboard", isAdmin, async (req, res) => {
  try {
    const { status = "All", type = "", breed = "" } = req.query;
    const query = {};

    if (status !== "All") query.status = status;
    if (type) query.type = type;
    if (breed) query.breed = breed;

    const pets = await Pet.find(query).sort({ createdAt: -1 });

    const stats = {
      total: await Pet.countDocuments(),
      available: await Pet.countDocuments({ status: "Available" }),
      pending: await Pet.countDocuments({ status: "Pending" }),
      adopted: await Pet.countDocuments({ status: "Adopted" }),
    };

    // Distinct values for dropdowns
    const types = await Pet.distinct("type");
    const breeds = await Pet.distinct("breed");

    res.render("admin/dashboard", {
      pets,
      stats,
      types,
      breeds,
      filters: { status, type, breed },
    });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error loading dashboard");
    res.redirect("/");
  }
});

// Add Pet
router.get("/add", isAdmin, (req, res) => {
  res.render("admin/add_pet");
});

router.post("/add", isAdmin, upload.array("images", 5), async (req, res) => {
  try {
    const { name, type, breed, age, gender, location, description, medical } =
      req.body;
    const images = (req.files || []).map((f) => "/uploads/" + f.filename);

    const pet = new Pet({
      name,
      type,
      breed,
      age,
      gender,
      location,
      description,
      medical,
      images,
      status: "Available",
    });

    await pet.save();
    req.flash("success", "Pet added successfully");
    res.redirect("/admin/dashboard");
  } catch (err) {
    console.error(err);
    req.flash("error", "Error adding pet");
    res.redirect("/admin/add");
  }
});

// Edit Pet Page (Form)
router.get("/pet/:id/edit", isAdmin, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      req.flash("error", "Pet not found");
      return res.redirect("/admin/dashboard");
    }

    // Keep filters so you can return to same dashboard view
    const { status = "All", type = "", breed = "" } = req.query;

    res.render("admin/edit_pet", {
      pet,
      filters: { status, type, breed },
    });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error loading edit page");
    res.redirect("/admin/dashboard");
  }
});

router.put("/pet/:id", isAdmin, upload.array("images", 5), async (req, res) => {
  try {
    const {
      name,
      type,
      breed,
      age,
      gender,
      location,
      description,
      medical,
      status,
    } = req.body;
    const images = (req.files || []).map((f) => "/uploads/" + f.filename);

    const {
      status: qStatus = "All",
      type: qType = "",
      breed: qBreed = "",
    } = req.query;

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      req.flash("error", "Pet not found");
      return res.redirect(
        `/admin/dashboard?status=${qStatus}&type=${qType}&breed=${qBreed}`
      );
    }

    // Update fields
    Object.assign(pet, {
      name,
      type,
      breed,
      age,
      gender,
      location,
      description,
      medical,
      status,
    });
    if (images.length) pet.images = images;

    await pet.save();
    req.flash("success", "Pet updated successfully");
    res.redirect(
      `/admin/dashboard?status=${qStatus}&type=${qType}&breed=${qBreed}`
    );
  } catch (err) {
    console.error(err);
    req.flash("error", "Error updating pet");
    res.redirect("/admin/dashboard");
  }
});

// Update Pet Status (quick action)
router.post("/pet/:id/status", isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const { status: qStatus = "All", type = "", breed = "" } = req.query;

    await Pet.findByIdAndUpdate(req.params.id, { status });
    req.flash("success", "Pet status updated");

    res.redirect(
      `/admin/dashboard?status=${qStatus}&type=${type}&breed=${breed}`
    );
  } catch (err) {
    console.error(err);
    req.flash("error", "Error updating status");
    res.redirect("/admin/dashboard");
  }
});

// Delete Pet
router.delete("/pet/:id", isAdmin, async (req, res) => {
  try {
    const { status = "All", type = "", breed = "" } = req.query;

    await Pet.findByIdAndDelete(req.params.id);
    req.flash("success", "Pet removed");

    res.redirect(
      `/admin/dashboard?status=${status}&type=${type}&breed=${breed}`
    );
  } catch (err) {
    console.error(err);
    req.flash("error", "Error removing pet");
    res.redirect("/admin/dashboard");
  }
});

// Approve/Reject Adoption Application
router.post("/application/:id/status", isAdmin, async (req, res) => {
  try {
    const { status } = req.body; // "Approved" or "Rejected"
    const application = await Application.findById(req.params.id);
    if (!application) {
      req.flash("error", "Application not found");
      return res.redirect("/admin/applications");
    }

    application.status = status;
    await application.save();

    if (status === "Approved") {
      await Pet.findByIdAndUpdate(application.pet, { status: "Adopted" });
    }

    req.flash("success", "Application updated");
    res.redirect("/admin/applications");
  } catch (err) {
    console.error(err);
    req.flash("error", "Error updating application");
    res.redirect("/admin/applications");
  }
});

// Export Pets Data as CSV
router.get("/export/pets", isAdmin, async (req, res) => {
  try {
    const pets = await Pet.find().lean();
    const fields = [
      "name",
      "type",
      "breed",
      "age",
      "gender",
      "location",
      "status",
    ];
    const parser = new Parser({ fields });
    const csv = parser.parse(pets);

    res.header("Content-Type", "text/csv");
    res.attachment("pets.csv");
    return res.send(csv);
  } catch (err) {
    console.error(err);
    req.flash("error", "Error exporting pets");
    res.redirect("/admin/dashboard");
  }
});
// View all adoption applications
router.get("/applications", isAdmin, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("user") // show user info
      .populate("pet") // show pet info
      .sort({ createdAt: -1 });

    res.render("admin/applications", { applications });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error loading applications");
    res.redirect("/admin/dashboard");
  }
});

module.exports = router;
