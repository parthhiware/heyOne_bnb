
// Set your API Key globally on the maptilersdk instance
maptilersdk.config.apiKey = mapToken;

// Initialize the Map instance
const map = new maptilersdk.Map({
    container: 'map', // ID of the div element
    style: maptilersdk.MapStyle.STREETS, // Pre-configured style schema
    center: locCoordinate, // [lng, lat]
    zoom: 9 // starting zoom
});

// use maptilersdk as it used in front end dont use maptiler only or maptilerclient

const marker = new maptilersdk.Marker({color:'red'})
  .setLngLat(locCoordinate) // [longitude, latitude]
  .setPopup(new maptilersdk.Popup().setHTML("<h6>Book a listing for more presice location</h6>"))
  .addTo(map);