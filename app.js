const express=require("express");
const app=express();
const mongoose=require("mongoose");
const path=require("path");
const methodOverride=require("method-override");

const ejsMate=require("ejs-mate");
const ExpressError=require("./utils/ExpressError.js")
const session=require("express-session");
const listings=require("./routes/listing.js");
const reviews=require("./routes/review.js");
const flash=require("connect-flash");


app.use(express.json());                           
app.use(methodOverride("_method")); 
app.use(express.urlencoded({ extended: true }));//sara data jo request ke andr ara hai wo parse ho pae
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

app.use(session(sessionOptions));
app.use(flash());

const sessionOptions={
    secret:"mysupersecretcode",
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    },
};
app.use(session(sessionOptions));



main().then(()=>{
    console.log("connected to DB");
}).catch(err => console.log(err));

async function main() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
    console.log("DB CONNECTED SUCCESSFULLY");
  } catch (err) {
    console.log("DB CONNECTION FAILED", err);
  }
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));


app.get("/",(req,res)=>{
    res.send("Hi,I am root");
});

app.use("/listings",listings);
app.use("/listings/:id/reviews",reviews);


app.use((req,res,next)=>{
    next(new ExpressError(404,"Page not Found!"));
})

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { message,err });
});

app.listen(8080,()=>{
    console.log("server is listening to port 8080");

})