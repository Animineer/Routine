import axios from "axios";
import { GoogleGenAI } from '@google/genai';
const API_KEY = process.env.GEMINI_API_KEY;

const MODELS = [
    "gemini-2.5-flash",
    "gemini-1.5-flash"
];

export const generateGeminiResponse =
    async (message) => {

        for (const model of MODELS) {

            try {

                const url =
                    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

                const response = await axios.post(
                    url,
                    {
                        // 'contents' = conversation/messages array
                        contents: [
                            {
                                // 'parts' = message parts
                                // Gemini supports text, images, files, etc.
                                parts: [
                                    {
                                        // actual user message text
                                        text: message
                                    }
                                ]
                            }
                        ]
                    },
                    //         ,
                    //   {
                    //     headers: {
                    //       "Content-Type": "application/json"
                    //     }
                    //   }

                )
                //response structure
                // response      -> Full Axios response object
                // data          -> Actual API response data from Gemini
                // candidates    -> Array of generated AI responses
                // [0]           -> Taking the first generated response
                // content       -> Contains generated content
                // parts         -> Response parts array (text, code, etc.)
                // [0]           -> Taking the first part
                // text          -> Final AI generated text response
                return response.data.candidates[0].content.parts[0].text;
            }
            catch (error) {
                console.log(error.response?.data || error.message);

                return "something went wrong"
            }
        }
    }