import Aviso from "./Aviso";
import { iniciarSesionApi, guardarSesion } from "../api/cliente";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  validarCorreo
} from "../js/validaciones";



function Login({ iniciarSesion }) {

  const navigate =
    useNavigate();


  const [correo, setCorreo] =
    useState("");


  const [password, setPassword] =
    useState("");


  const [enviando, setEnviando] = useState(false);

  const [mensaje, setMensaje] =
    useState("");


  const [correoRevisado, setCorreoRevisado] = useState(false);
  const correoValido = validarCorreo(correo);

  async function manejarLogin(evento) {

    evento.preventDefault();
    setCorreoRevisado(true);

    setMensaje("");


    if (
      correo.trim() === "" ||
      password === ""
    ) {

      setMensaje(
        "Debes completar todos los campos."
      );

      return;
    }


    if (!validarCorreo(correo)) {

      setMensaje(
        "El correo no tiene un formato válido."
      );

      return;
    }


    if (enviando) return;
    setEnviando(true);
    try {
      const usuarioEncontrado = guardarSesion(await iniciarSesionApi(correo.trim(), password));
      if (!usuarioEncontrado) {
        setMensaje("Correo o contraseña incorrectos.");
        return;
      }
      iniciarSesion(usuarioEncontrado);
      setPassword("");
      navigate("/");
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setEnviando(false);
    }
  }


  return (

    <main className="container py-4 py-lg-5 pagina-login">

      <div className="row justify-content-center">

        <div className="col-12 col-md-8 col-lg-5 login-superficie">

          <h1 className="titulo-seccion text-center">
            Iniciar Sesión
          </h1>


          <form
            className="mt-4"
            onSubmit={manejarLogin}
          >


            <div className="mb-3">

              <label className="form-label" htmlFor="pagina-login-correo">
                Correo electrónico
              </label>

              <input
                id="pagina-login-correo"
                onBlur={() => setCorreoRevisado(true)}
                onInvalid={() => setCorreoRevisado(true)}
                aria-invalid={correoRevisado ? !correoValido : undefined}
                data-valido={correoRevisado && correoValido ? "true" : undefined}
                autoComplete="username"
                type="email"
                className="form-control"
                value={correo}
                onChange={(evento) =>
                  setCorreo(
                    evento.target.value
                  )
                }
              />

            </div>


            <div className="mb-3">

              <label className="form-label" htmlFor="pagina-login-password">
                Contraseña
              </label>

              <input
                id="pagina-login-password"
                aria-invalid={correoRevisado && !password.trim() ? true : undefined}
                autoComplete="current-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(evento) =>
                  setPassword(
                    evento.target.value
                  )
                }
              />

            </div>


            <Aviso tipo="error">{mensaje}</Aviso>


            <button
              disabled={enviando}
              type="submit"
              className="btn boton-cyan w-100"
            >
              {enviando ? "INGRESANDO…" : "INICIAR SESIÓN"}
            </button>


          </form>

        </div>

      </div>

    </main>

  );
}


export default Login;