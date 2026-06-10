import mongoose from "mongoose";
import data from "./data.js";
import Listing from "../models/listing.js";

main().then(()=>{"connected successfully to db"}).catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/bnb');
}

let insertData = async (data)=>{
    data = data.map((obj)=>({...obj, owner: '6a1fb953f0efe9ba3d220425'}))
    await Listing.deleteMany({}); // first it delete all data and the insert
    await Listing.insertMany(data);
}

await insertData(data);
console.log("data inserted successfully");
