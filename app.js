// air --> heven --> heyOne + bnb

import "dotenv/config";

import express from "express";
import mongoose from "mongoose";
import path from "path";
import methodOverride from "method-override";
import ejsMate from "ejs-mate";
import MyErrors from "./utils/myError.js";
import listingsRouter from "./routes/listings.js";
import reviewsRouter from "./routes/reviews.js";
import usersRouter from "./routes/users.js";
import session from "express-session";
import MongoStore from "connect-mongo";
import flash from "connect-flash";
import passport from "passport";
import User from "./models/user.js";
import LocalStrategy from "passport-local";
import dns from "dns";

const app = express();
const port = 3000;
dns.setServers(["1.1.1.1", "8.8.8.8"]); // By adding those lines, you are telling your Node.js application to bypass your local router or Internet Service Provider's (ISP) default DNS servers and use Cloudflare (1.1.1.1) and Google (8.8.8.8) instead.

const dbUrl = process.env.ATLASDB_URL;
main()
  .then(() => {
    console.log("connected successfully to db");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));
app.engine("ejs", ejsMate);

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(import.meta.dirname, "public")));

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600, // time period in seconds
});

const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
  },
};
app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.user = req.user; // currently logedin user stored in req
  next();
});

app.use("/", usersRouter);

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);

app.all("*any", (req, res, next) => {
  // specifically use to handle error due to not existing page search by user
  next(new MyErrors(404, "page not found"));
});

app.use((err, req, res, next) => {
  // important cause it catch all other type of erros eg. due to schema validation,etc
  // console.error("DEBUG ERROR LOG:", err);
  let { status = 500, message = "something went wrong" } = err;
  res.status(status).render("error.ejs", { message });
});

app.listen(port, () => {
  console.log(`app listening on port`);
});
