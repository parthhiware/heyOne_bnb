import Listing from "../models/listing.js";
import * as maptilerClient from '@maptiler/client'; // for backend maptilerClient and frontend maptilersdk as it used in script.js

export const index = async (req, res) => {
  let allListings = await Listing.find({});
  res.render('listings/index.ejs', { allListings });
}

export const create = (req, res) => {
  res.render('listings/new.ejs');
}

export const search = async (req, res) => {
  let { searchQuery } = req.query;

  if (searchQuery) {
    let searchedListings = await Listing.aggregate([
      {
        $search: {
          index: "listingSearch",
          text: {
            query: `${searchQuery}`,
            path: ["location"], // you can add more path in which we want to search
            fuzzy: {
              maxEdits: 2,
            },
          },
        },
      },
    ]);
    res.render("searchResult.ejs", { searchedListings });
  } else {
    res.redirect('/listings');
  }
}

export const store = async (req, res) => {
  let { path: url, filename } = req.file;
  let place = req.body.listing.location;
  maptilerClient.config.apiKey = process.env.MAP_TOKEN;
  let geoResponse = await maptilerClient.geocoding.forward(
    `${place}`,
     { limit: 1 }
    );
  let newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = geoResponse.features[0].geometry;
  await newListing.save();
  req.flash('success', 'New listing created');
  res.redirect('/listings');
}

export const show = async (req, res) => {
  let { id } = req.params;
  let getListing = await Listing.findById(id)
    .populate({
      path: 'reviews',
      populate: {
        path: 'author' // This drills down into each review and populates its author
      }
    })
    .populate('owner');
  
  const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather'
  const WEATHER_API_KEY = process.env.WEATHER_API_KEY
  let [lon, lat] = getListing.geometry.coordinates;
  
  let responce = await fetch(
        `${WEATHER_API_URL}?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`,
  );
  let weatherData = await responce.json();
 
  if (!getListing) {
    req.flash('error', 'The listing you are searching for does not exist');
    res.redirect('/listings')
  } else {
    res.render('listings/show.ejs', { getListing, weatherData });
  }

}

export const edit = async (req, res) => {
  let { id } = req.params;
  let getListing = await Listing.findById(id);
  
  if (!getListing) {
    req.flash('error', 'The listing you are searching for does not exist');
    res.redirect('/listings')
  } else {
    let copyImage = getListing.image.url; // image preview will work only on internet connection
    copyImage = copyImage.replace('/upload','/upload/h_300');
    res.render('listings/edit.ejs', { getListing, copyImage });
  }

}

export const update = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(id,
    { ...req.body.listing },
    { returnDocument: 'after' }
  );

  // for geocoding
  let place = req.body.listing.location;
  maptilerClient.config.apiKey = process.env.MAP_TOKEN;
  let geoResponse = await maptilerClient.geocoding.forward(
    `${place}`,
     { limit: 1 }
    );
  listing.geometry = geoResponse.features[0].geometry;
  await listing.save();

  // for image file
  if (req.file) {
    let { path: url, filename } = req.file;
    listing.image = { url, filename };
    await listing.save();
  }
  res.redirect(`/listings/${id}`);

}

export const destroy = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  res.redirect('/listings');
}

