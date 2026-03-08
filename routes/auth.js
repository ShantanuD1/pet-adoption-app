const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');

// Simple register for users (not admin)
router.get('/register',(req,res)=>{
  res.render('auth/register');
});
router.post('/register', async (req,res)=>{
  try{
    const { name,email,password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed });
    await user.save();
    req.flash('success','Registered successfully! You can login.');
    res.redirect('/login');
  }catch(e){
    req.flash('error','Registration error. Email may already exist.');
    res.redirect('/register');
  }
});

// Login (users and admin)
router.get('/login',(req,res)=>{
  res.render('auth/login');
});
router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  // admin check via env (single admin)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@pets.com';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
  if(email === adminEmail && password === adminPass){
    // create session admin
    req.session.user = { email: adminEmail, role: 'admin', name: 'Administrator' };
    req.flash('success','Logged in as admin');
    return res.redirect('/admin/dashboard');
  }
  // normal user
  const user = await User.findOne({ email });
  if(!user){
    req.flash('error','No user found');
    return res.redirect('/login');
  }
  const ok = await bcrypt.compare(password, user.password);
  if(!ok){
    req.flash('error','Invalid credentials');
    return res.redirect('/login');
  }
  req.session.user = { id: user._id, email: user.email, role: user.role, name: user.name };
  req.flash('success','Logged in');
  res.redirect('/');
});

// Logout
router.post('/logout',(req,res)=>{
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
