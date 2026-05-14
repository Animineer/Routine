import mongoose from "mongoose";


const connectDB=async()=>{

try{
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MONGODB IS CONNECTED");

}
catch (error){
    console.log(error);
    // to exit immidiatedly as most function wont work
    process.exit(1);
}
}

export default connectDB;
