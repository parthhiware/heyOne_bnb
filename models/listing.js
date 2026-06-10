import mongoose from "mongoose";
import Review from "./review.js";
const { Schema } = mongoose;

const listingSchema = new Schema({
    title: {
        type: String,
    },
    description: {
        type: String
    },
    image: {
        url: String,
        filename: String
    },
    price: {
        type: Number
    },
    location: String,
    country: String,
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Review',
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    geometry: {
    type: {
      type: String, 
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }
});

listingSchema.post('findOneAndDelete', async (listing) => {  // this MIDDLEWARE always written above the model
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } }); // delete id form review which are present in listing reviews
    }
});

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;