const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");
require("dotenv").config();
const authRoutes= require("./routes/authRoutes")




const app=express();


app.use(
  cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

const PORT=process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(()=> console.log("mongodb is connected"))
    .catch((err)=>console.log(err));



app.listen(PORT,()=>
{console.log(`server is running on port ${PORT}`)});