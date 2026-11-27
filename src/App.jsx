import { useState, useEffect, useRef } from "react";
import { Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./components/home";
import Productos from "./components/Productos";

import DetalleProducto from "./components/DetalleProducto";

import Nosotros from "./components/Nosotros";
import Blog from "./components/Blog";
import Contacto from "./components/Contacto";

import Login from "./components/Login";
import Registro from "./components/Registro";

import Carrito from "./components/Carrito";
import Checkout from "./components/Checkout";
import CompraExitosa from "./components/CompraExitosa";
import PagoFallido from "./components/PagoFallido";
import AdminProductos from "./components/AdminProductos";
import AdminUsuarios from "./components/AdminUsuarios";
import RutaProtegida from "./components/RutaProtegida";

import { sesionActual, cerrarSesionApi, usuarioActual, normalizarUsuario } from "./api/cliente";
import Armador from "./components/Armador";
import MisCompras from "./components/MisCompras";
import AdminBoletas from "./components/AdminBoletas";

import "./App.css";
import "./interacciones.css";
import CatalogoProvider from "./catalogo/CatalogoProvider";
import VistaPagina from "./components/VistaPagina";
import { agregarLineas, recuperarCarrito } from "./js/carrito";


function App() {

  // Revalidate persisted session against the backend, never trust a forged local role.
  useEffect(() => {
    if (!sesionActual()?.token) return;
    usuarioActual().then(u => setUsuarioActivo(normalizarUsuario(u))).catch(() => {
      cerrarSesionApi(); setUsuarioActivo(null);
    });
  }, []);


  /* =========================
     CARRITO
  ========================= */

  const [carrito, setCarrito] = useState(() => recuperarCarrito(localStorage.getItem("carrito")));
  const carritoRef = useRef(carrito);
  function actualizarCarrito(siguiente) {
    carritoRef.current = siguiente;
    setCarrito(siguiente);
    return true;
  }

  useEffect(() => {

    localStorage.setItem(
      "carrito",
      JSON.stringify(carrito)
    );

  }, [carrito]);



  /* =========================
     USUARIO
  ========================= */

  const [usuarioActivo, setUsuarioActivo] = useState(() => sesionActual()?.usuario ?? null);

  function iniciarSesion(usuario) {
    const perfil = normalizarUsuario(usuario);
    setUsuarioActivo(perfil);
  }

  function cerrarSesion() {
    cerrarSesionApi();
    setUsuarioActivo(null);
  }

  /* =========================
     AGREGAR AL CARRITO
  ========================= */

  function agregarEquipoAlCarrito(lineas) {
    const siguiente = agregarLineas(carritoRef.current, lineas);
    return siguiente ? actualizarCarrito(siguiente) : false;
  }
  function agregarAlCarrito(producto, cantidad = 1) {
    return agregarEquipoAlCarrito([{ producto, cantidad }]);
  }
  function eliminarDelCarrito(id) {
    return actualizarCarrito(carritoRef.current.filter(p => p.id !== id));
  }
  function aumentarCantidad(id) {
    const producto = carritoRef.current.find(p => p.id === id);
    return producto ? agregarAlCarrito(producto) : false;
  }
  function disminuirCantidad(id) {
    const producto = carritoRef.current.find(p => p.id === id);
    if (!producto || producto.cantidad <= 1) return false;
    return actualizarCarrito(carritoRef.current.map(p => p.id === id ? { ...p, cantidad: p.cantidad - 1 } : p));
  }
  function vaciarCarrito() { actualizarCarrito([]); }

  /* =========================
     TOTAL CARRITO
  ========================= */

  const cantidadCarrito =
    carrito.reduce(

      (total, producto) =>
        total +
        (Number(producto.cantidad) || 0),

      0

    );



  /* =========================
     INTERFAZ
  ========================= */

  return (

    <CatalogoProvider>
      <div id="inicio-pagina" tabIndex={-1}>
      <Header
        cantidadCarrito={cantidadCarrito}
        usuarioActivo={usuarioActivo}
        iniciarSesion={iniciarSesion}
        cerrarSesion={cerrarSesion}
      />


      </div>
      <VistaPagina>
      <Routes>


        <Route
          path="/"
          element={
            <Home
              agregarAlCarrito={
                agregarAlCarrito
              }
            />
          }
        />




        <Route
          path="/productos"
          element={
            <Productos
              agregarAlCarrito={
                agregarAlCarrito
              }
            />
          }
        />


        <Route
          path="/producto/:id"
          element={
            <DetalleProducto
              agregarAlCarrito={
                agregarAlCarrito
              }
            />
          }
        />





        <Route path="/mis-compras" element={<RutaProtegida usuario={usuarioActivo} rolesPermitidos={["admin","vendedor","cliente"]}><MisCompras /></RutaProtegida>} />
        <Route path="/admin/boletas" element={<RutaProtegida usuario={usuarioActivo} rolesPermitidos={["admin","vendedor"]}><AdminBoletas /></RutaProtegida>} />
        <Route path="/armador" element={<Armador agregarEquipoAlCarrito={agregarEquipoAlCarrito} carrito={carrito} />} />
        <Route
          path="/nosotros"
          element={
            <Nosotros />
          }
        />



        <Route
          path="/blog"
          element={
            <Blog />
          }
        />


        <Route
          path="/contacto"
          element={
            <Contacto />
          }
        />


        <Route
          path="/login"
          element={
            <Login
              iniciarSesion={
                iniciarSesion
              }
            />
          }
        />


        <Route
          path="/registro"
          element={
            <Registro />
          }
        />



        <Route
          path="/carrito"
          element={

            <Carrito
              carrito={carrito}
              eliminarDelCarrito={
                eliminarDelCarrito
              }
              aumentarCantidad={
                aumentarCantidad
              }
              disminuirCantidad={
                disminuirCantidad
              }
            />

          }
        />


        <Route
          path="/checkout"
          element={

            <Checkout
              carrito={carrito}
              usuarioActivo={
                usuarioActivo
              }
              vaciarCarrito={
                vaciarCarrito
              }
            />

          }
        />



        <Route
          path="/compra-exitosa"
          element={
            <CompraExitosa />
          }
        />


        <Route
          path="/pago-fallido"
          element={
            <PagoFallido />
          }
        />


        <Route
          path="/admin"
          element={
            <RutaProtegida
              usuario={usuarioActivo}
              rolesPermitidos={["admin"]}
            >
              <AdminProductos />
            </RutaProtegida>
          }
        />


        <Route
          path="/admin/usuarios"
          element={
            <RutaProtegida
              usuario={usuarioActivo}
              rolesPermitidos={["admin"]}
            >
              <AdminUsuarios />
            </RutaProtegida>
          }
        />


      </Routes>
      </VistaPagina>


      <Footer />

    </CatalogoProvider>

  );

}


export default App;