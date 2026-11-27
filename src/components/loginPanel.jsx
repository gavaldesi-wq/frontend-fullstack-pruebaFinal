import Aviso from "./Aviso";
import { iniciarSesionApi, guardarSesion } from "../api/cliente";
import { useState } from "react";
import { Link } from "react-router-dom";

import {  validarCorreo} from "../js/validaciones";



function LoginPanel({
  iniciarSesion,
  cerrarPanel
}) {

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
      cerrarPanel();
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setEnviando(false);
    }
  }


  return (

    <div className="panel-login">

      <form onSubmit={manejarLogin}>

        <div className="mb-3">

          <label className="form-label" htmlFor="panel-login-correo">
            Correo
          </label>

          <input
            id="panel-login-correo"
            onBlur={() => setCorreoRevisado(true)}
            onInvalid={() => setCorreoRevisado(true)}
            aria-invalid={correoRevisado ? !correoValido : undefined}
            data-valido={correoRevisado && correoValido ? "true" : undefined}
            autoComplete="username"
            type="email"
            className="form-control input-login-header"
            value={correo}
            onChange={(evento) =>
              setCorreo(
                evento.target.value
              )
            }
          />

        </div>


        <div className="mb-3">

          <label className="form-label" htmlFor="panel-login-password">
            Contraseña
          </label>

          <input
            id="panel-login-password"
            aria-invalid={correoRevisado && !password.trim() ? true : undefined}
            autoComplete="current-password"
            type="password"
            className="form-control input-login-header"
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


        <hr className="separador-login" />


        <p className="text-center texto-registro-header">
          ¿No estás registrado?
        </p>


        <Link
          to="/registro"
          className="btn boton-registro-header w-100"
          onClick={cerrarPanel}
        >
          REGISTRARME
        </Link>

      </form>

    </div>

  );
}


export default LoginPanel;