import Listing from "../models/listing.js";
import Review from "../models/review.js";


export const create = async (req, res) => {

  let {id} = req.params;
  let review = new Review(req.body.review);
  let listing = await Listing.findById(id).populate('reviews');
  review.author = req.user._id;
  listing.reviews.push(review);
 
  await listing.save(); 
  await review.save();

  res.redirect(`/listings/${id}`);
}

export const destroy = async(req,res) =>{
  let {id, reviewId} = req.params;
  await Review.findByIdAndDelete(reviewId);
  await Listing.findByIdAndUpdate(id,
    {$pull: {reviews: reviewId}}
  );
  res.redirect(`/listings/${id}`);
}