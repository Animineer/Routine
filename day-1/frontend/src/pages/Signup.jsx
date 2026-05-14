import { useState } from "react";
import API from "../Api";


function Signup(){

    const[formData, setFormdata]=useState(
        {
            name:"",
            email:"",
            password:"",
        }
    );

    function handleChange(e){
        setFormdata({...formData,[e.target.name]:e.target.value})
    }

    async function handleSubmit(e){
        e.preventDefault();

        try{
           const res=await API.post("/auth/signup",formData);

           localStorage.setItem(
            "token",
            res.data.token
           )

        }catch(err){
            console.log(err);
            alert("signup failed")

        }


    }



    return(
        <div>
            <h2>signup</h2>
            <form action="" onSubmit={handleSubmit}>
            <input type="text" name="name" placeholder="name" onChange={handleChange}/>
            <input type="email" name="email" placeholder="email" onChange={handleChange}/>
            <input type="password" name="password" placeholder="password" onChange={handleChange}/>

            <button type="submit">Signup</button>


            </form>
        </div>
    );
}
export default Signup;