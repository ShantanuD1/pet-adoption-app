const express = require('express');
const router = express.Router();
const Pet = require('../models/Pet');
const Blog = require('../models/Blog'); 

// Homepage - show 6 featured pets
router.get('/', async (req, res) => {
  const pets = await Pet.find().sort({ createdAt: -1 }).limit(6); 
  res.render('index', { pets });
});

// Pets page with pagination (20 per page)
router.get('/pets', async (req, res) => {
  const perPage = 20;
  const page = parseInt(req.query.page) || 1;

  try {
    const totalPets = await Pet.countDocuments();
    const totalPages = Math.ceil(totalPets / perPage);

    const pets = await Pet.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage);

    res.render('pets', {
      pets,
      currentPage: page,
      totalPages
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

// Single pet detail
router.get('/pets/:id', async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return res.redirect('/pets');
  res.render('pet_detail', { pet });
});

// Adoption Process page
router.get('/adoption-process', (req, res) => {
  res.render('adoption_process');
});



// Blog listing
router.get('/blog', async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.render('blog', { blogs });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

// Blog detail
router.get('/blog/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) return res.redirect('/blog');
    res.render('blog_detail', { blog });
  } catch (err) {
    console.error(err);
    res.redirect('/blog');
  }
});



// Contact page (GET)
router.get('/contact', (req, res) => {
  res.render('contact', { success: null, error: null });
});

// Contact page (POST)
router.post('/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.render('contact', {
      success: null,
      error: 'All fields are required. Please try again.'
    });
  }

  // ✅ For now just simulate saving/sending
  console.log("📩 New Contact Form Submission:", { name, email, message });

  // Later: save to DB or send email here

  res.render('contact', {
    success: 'Thank you for your message! We will get back to you soon 🐾',
    error: null
  });
});

module.exports = router;
