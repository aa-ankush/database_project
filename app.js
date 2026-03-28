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
const seedData = require("./init/data.js");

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
  res.locals.navCountries = [...new Set(seedData.data.map((listing) => listing.country).filter(Boolean))].sort();
  console.log(res.locals.success);
  
  next();
});

app.get("/about", (req, res) => {
  res.render("about.ejs");
});

app.get("/blog", (req, res) => {
  const trendingBlogs = [
    {
      date: "26 Mar, 2026",
      title: "20 Coastal Escapes That Still Feel Undiscovered",
      summary: "A sharp roundup of beach destinations, island stays, and slow-travel routes for travelers who want scenery without the crowds.",
      category: "Trending",
    },
    {
      date: "22 Mar, 2026",
      title: "How To Plan A Country-Hopping Trip Without Burning Out",
      summary: "A practical guide to pacing, budgeting, and choosing a route that feels exciting instead of exhausting.",
      category: "Planning",
    },
    {
      date: "18 Mar, 2026",
      title: "Best Mountain Stays For Quiet Mornings And Big Views",
      summary: "Cabins, alpine lodges, and hillside retreats that balance strong atmosphere with memorable landscapes.",
      category: "Escapes",
    },
  ];

  const allBlogs = [
    {
      date: "17 Mar, 2026",
      title: "Tokyo For First-Time Travelers: Where To Stay, Eat, And Wander",
      summary: "A clear guide to neighborhoods, food stops, transport basics, and how to shape a smooth first trip through Tokyo.",
      category: "City Guides",
    },
    {
      date: "16 Mar, 2026",
      title: "The Smart Traveler’s Guide To Japan In Cherry Blossom Season",
      summary: "Where to go, when to book, and how to balance iconic sakura spots with quieter alternatives.",
      category: "Seasonal",
    },
    {
      date: "14 Mar, 2026",
      title: "Vietnam Beyond The Checklist: Routes That Actually Flow Well",
      summary: "An itinerary-first look at Vietnam that helps travelers connect cities, coastlines, and culture with less friction.",
      category: "International",
    },
    {
      date: "12 Mar, 2026",
      title: "Weekend Trips That Feel Bigger Than Two Days",
      summary: "Fast, design-forward escapes for travelers who want maximum reset with minimal planning time.",
      category: "Weekend",
    },
    {
      date: "10 Mar, 2026",
      title: "How To Choose The Right Stay For Your Travel Mood",
      summary: "A practical framework for matching destination, budget, and atmosphere before you book.",
      category: "Tips",
    },
    {
      date: "08 Mar, 2026",
      title: "Bali After The Basics: The Calm Corners Worth Slowing Down For",
      summary: "A softer, more thoughtful Bali guide focused on pace, texture, and places that reward longer stays.",
      category: "International",
    },
  ];

  const tripCollections = {
    domestic: ["Jaipur Escapes", "Goa Weekends", "Kerala Backwaters", "Ladakh Drives", "Rishikesh Retreats", "Coorg Hideaways"],
    international: ["Japan Journeys", "Vietnam Routes", "Bali Getaways", "Thailand Islands", "Swiss Alps", "Maldives Moments"],
  };

  res.render("blog.ejs", { trendingBlogs, allBlogs, tripCollections });
});

app.get("/contact", (req, res) => {
  const contactTopics = [
    "Upcoming group trips",
    "Custom private tours",
    "International travel planning",
    "Corporate travel experiences",
    "Travel partnerships",
  ];

  const contactDetails = {
    intro: "Have questions about our trips or planning your next getaway? Reach out for sample inquiries, assistance, or general travel inspiration.",
    officeLabel: "Sample Corporate Office",
    officeAddress: [
      "Suite 402, Horizon Plaza,",
      "Maple Avenue, Sector 18,",
      "Noida, Uttar Pradesh - 201301",
    ],
    registeredLabel: "Sample Registered Office",
    registeredAddress: [
      "221 Lakeview Residency,",
      "Palm Street Extension,",
      "Jaipur, Rajasthan - 302012",
    ],
    emails: ["hello@traviso-demo.com", "support@traviso-demo.com"],
    phone: "+91 90000 12345",
    hours: "Mon - Sat: 10:00 AM - 6:00 PM",
  };

  res.render("contact.ejs", { contactTopics, contactDetails });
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
app.use("/",listingRouter)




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
