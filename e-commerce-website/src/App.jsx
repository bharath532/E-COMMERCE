import { useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { Route, Routes } from "react-router-dom";
import API from "./api";

import Login from "./Pages/LOGIN AND REGISTER/Login";
import Register from "./Pages/LOGIN AND REGISTER/Register";
import Mainpage from "./Pages/HOME/Mainpage";
import AllProducts from "./Pages/PRODUCT PAGES/AllProducts";
import Products from "./Pages/PRODUCT PAGES/Products";
import Cart from "./Pages/ADD TO CART/Cart";
import Success from "./Pages/PAYMENT/Success";
import Cancel from "./Pages/PAYMENT/Cancel";
import PrivateRoute from "./components/PrivateRoute"; // ✅ new import
import Header from "./components/layouts/Header";
import Footer from "./components/layouts/Footer";

function App() {
  useEffect(() => {
    API.get("/health").catch(() => {});
  }, []);

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route
          path="/main"
          element={
            <PrivateRoute>
              <Header/>
              <Mainpage />
              <Footer/>
            </PrivateRoute>
          }
        />
        
        <Route
          path="/products"
          element={
            <PrivateRoute>
              <AllProducts />
            </PrivateRoute>
          }
        />

        <Route
          path="/product/:id"
          element={
            <PrivateRoute>
              <Products />
            </PrivateRoute>
          }
        />

        <Route
          path="/cart"
          element={
            <PrivateRoute>
              <Cart />
            </PrivateRoute>
          }
        />

        <Route
          path="/success"
          element={
            <PrivateRoute>
              <Success />
            </PrivateRoute>
          }
        />

        <Route
          path="/cancel"
          element={
            <PrivateRoute>
              <Cancel />
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
