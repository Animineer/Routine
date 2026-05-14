import Login from "./pages/Login";
import Signup from "./pages/Signup";
import {BrowserRouter, Routes, Route} from "react-router-dom"

function App(){

  return(
    <div>
     
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Login></Login>}/>
      <Route path="/signup" element={<Signup></Signup>}/>
    </Routes>
    </BrowserRouter>
    </div>
  );
}
export default App;