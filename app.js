const express = require('express');
require('dotenv').config(); // This must be at the very top  
const app = express();
const mongoose = require('mongoose');
const path = require("path");
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const{listingSchema, reviewSchema} = require("./schema.js");
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

const listingRouter = require("./routes/listing.js")
const reviewRouter = require("./routes/reviews.js")
const userRouter = require('./routes/user.js');

// const Review = require('./models/review.js');      **
// const wrapAsyc = require('./utils/wrapAsyc.js'); **
// const wrapAsync = require("./utils/wrapAsyc.js");  **
// const Listing = require("./models/listing.js"); **now there is no needs to use this because we have created a new router file**




const port = process.env.PORT || 8080;
const mongo_Link = process.env.ATLASDB_URL
main()
.then(() => {
    console.log("connected to DB");

})
.catch((err) => {
    console.log(err);

});

async function main() {
  await mongoose.connect(mongo_Link);
}

app.set("view engine","ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

const sessionOptions = {
  secret: process.env.SECRET,
  resave:false,
  saveUninitialized: true,
  cookie: {
    expires:Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly:true,
  },
};

// app.get("/", (req,res) => {
//   res.send("hii i am root");
// });

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next) => {
  res.locals.success = req.flash("success");  
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  console.log(res.locals.success);
  
  next();
});

 app.get("/demouser", async(req,res) => {
  let fakeUser = new User({
    email: "student@gmail.com",
    username: "delta-student",
  });

  let registeredUser = await User.register(fakeUser, "helloworld");
  console.log(registeredUser);
 });

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);


// app.get("/testListing",async (req, res) => {
//   let sampleListing = new Listing({
//     title:"my New Villa",
//     description:"By the beach",
//     price:1200,
//     location:"calangute, Goa",
//     country:"india",
//   });

//   await sampleListing.save();
//   console.log("sample was saved");
//   res.send("succesfull testing");

// });


// app.all("*", (req, res,next) => {
//   next(new ExpressError(404,"page not found"));
// } );


app.use((err,req,res,next) => {
  let {statusCode=500, message="something went wrong!"} = err;
  // res.status(statusCode).send(message);
  res.status(statusCode).render("error.ejs", {err})
})

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);

})


 


/* note - install joy for schema validation {npm i joy} */