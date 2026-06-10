import Listing from "./models/listing.js";
import Review from "./models/review.js";
import { listingSchema, reviewSchema } from "./schema.js";
import MyErrors from "./utils/myError.js";



export const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    const errMsg = error.details.map((el) => el.message).join(',');
    throw new MyErrors(400, errMsg);
  } else {
    next();
  }
}

export const validateReview = (req,res,next) => {
  let {error} = reviewSchema.validate(req.body);
  if( error){
    const errMsg = error.details.map((el) => el.message).join(','); // message is in list format 
    throw new MyErrors(400,errMsg);
  }else{
    next();
  }
}

export const isLogedin = (req,res,next)=>{
    if(!req.isAuthenticated()){
      let redirectUrl = req.originalUrl;
      if( redirectUrl.includes('/reviews')){
        redirectUrl = redirectUrl.split('reviews')[0];
      }
      req.session.redirectUrl = redirectUrl;
    req.flash('error',"You must be logedin first");
    res.redirect('/login');
  }else{
    next();
  }
}

// we can't store req.originalUrl in res.session because when we use this function in login function then passport automatically delete session so we can't get it 
// but we want to redirect 
// so we use locals, both funcationality are same to store and can access anywhere but due to cons of session we use locals

export const saveRedirectUrl = (req,res,next) => {
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
}

export const isOwner = async (req,res,next) =>{
  let { id } = req.params;
    let listing = await Listing.findById(id);
    if( !listing.owner.equals(res.locals.user._id )){
      req.flash('error','you are not the owner of this listing');
      return res.redirect(`/listings/${id}`);
    }
    next();
}


export const isReviewAuthor = async (req,res,next) =>{
  let { id,reviewId } = req.params;
    let review = await Review.findById(reviewId);
    if( !review.author._id.equals(res.locals.user._id)){
      req.flash('error','you are not the owner of this review');
      return res.redirect(`/listings/${id}`);
    }
    next();
}