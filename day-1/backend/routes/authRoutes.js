const express=require("express");
const bcrypt= require ("bcryptjs")
const jwt = require("jsonwebtoken")
const User=require("../models/User")


const router=express.Router();

router.post("/signup",async(req,res)=>{

    try{
        // get the name eamil from body
        const{name,email,password}=req.body;

        const userExists=await User.findOne({email});

        // check if the email is already there
        if(userExists)
        {
            return res.status(400).json({            // made spelling mistakes in status
                message:"user already exists"
            })
        }
        
        //hash the password
        const hashedPassword=await bcrypt.hash(password,10)
        
        //create the user
        const user=await User.create({
            name,
            email,
            password:hashedPassword,
        });

       // send the response with token

       // create token
       const token=jwt.sign(
        {id:user._id},
        process.env.JWT_SECRET,
        {expiresIn:"7d"}
       )

       res.status(201).json({
        token,
        user:{
            id:user._id,
            name:user.name,
            email:user.email,
        },
       })
    }



    catch(error){
        res.status(500).json({
            message:error.message,
        });
        
    }

});

router.post("/login",async(req,res)=>{
try{


    const {email,password}=req.body;

    const user=await User.findOne({email});

    if(!user)
    {
        return res.status(400).json(
            {
                message:"invalid credentials",
            });
    }

    const ismatch= await bcrypt.compare(
        password,user.password
    );

    if(!ismatch){
        return res.status(400).json({
            message:"invalid credentials",
        })
    }

    const token=jwt.sign(
        {id:user._id},
        process.env.JWT_SECRET,   // missed to include jwt, so login failed
        {expiresIn:"7d"}
    );

    res.json(
        {
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
            }
        }
    )


}catch(error){
    res.status(500).json({
        message:error.message,
    })
}
    
})

module.exports=router;