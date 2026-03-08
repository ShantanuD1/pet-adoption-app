const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
app.use(express.static("public"));

const methodOverride = require("method-override");
const dotenv = require("dotenv");
const expressLayouts = require("express-ejs-layouts");
dotenv.config();

// Routes
const indexRoutes = require("./routes/index");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const adoptionRoutes = require("./routes/adoption");

// Connect DB
const DB = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/petAdoption";
mongoose
  .connect(DB, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// App settings
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret-demo-key",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: DB }),
  })
);
app.use(flash());

// Flash + locals
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.user = req.session.user || null;
  next();
});

// Use routes
app.use("/", indexRoutes);
app.use("/", authRoutes);
app.use("/admin", adminRoutes);
app.use("/adopt", adoptionRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
