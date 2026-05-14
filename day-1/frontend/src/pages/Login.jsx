import { useState } from "react";
import API from "../Api";

function Login(){


    const[formdata,setFormdata]=useState(
        {
          email:"",
          password:""  
        }
    );

    function handleChange(e){
        setFormdata({...formdata, [e.target.name]:e.target.value})
    }

    async function handleSubmit(e)
    
    
        {e.preventDefault()
    try{
      const res= await API.post("/auth/login", formdata);
    

    localStorage.setItem(
        
            "token",
            res.data.token
        
    );

    }catch(error)
    {
        console.log(error)
        alert("signin failed")
    }
}
    

    return(
        <div>
            <h2>signin</h2>

            <form action="" onSubmit={handleSubmit}>
                <input type="email" name="email" placeholder="email" onChange={handleChange}/>
                <input type="password" name="password" placeholder="password" onChange={handleChange} />
                <button type="submit">Login</button>
            </form>
        </div>
    )

}
export default Login;