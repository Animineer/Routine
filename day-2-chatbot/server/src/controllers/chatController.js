import Chat from "../models/chat.js"
import { generateGeminiResponse } from "../services/geminiService.js"

export const sendMessage =async(req, res)=>{
  
  //request body
  //use try and catch
  //check if user given input or not - false -400- "message is required"
  //if , then create user (using role:"user" and content:message)
  //then generate response (pass the message in that generateGemini function)
  //save ai response (using role:"assistant" and content:reply)


  const {message} =req.body;
  //use try and catch
  try{
  //check if user given input or not - false -400- "message is required"
  
  if(!message)
  {
    res.status(400).json({
        success:false,
        message:"message is require"
    })
  }
  //if , then create user (using role:"user" and content:message)

  await Chat.create({
    role:"user",
    content:message
  })

  //then generate response (pass the message in that generateGemini function)
  
  const reply =await generateGeminiResponse(message)

 
  
  //save ai response (using role:"assistant" and content:reply)

   await Chat.create({
    role:"assistant",
    content:reply
  })

    res.status(200).json({
        success:true,
        reply
    })

  }catch(error)
  {
    console.log(error);
    res.status(500).json({
        success:false,
        message:"server error"
    })
  }
  

}