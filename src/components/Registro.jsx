import Aviso from "./Aviso";
import { registrarUsuario } from "../api/cliente";
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  validarNombre,
  validarCorreo,
  validarTelefono,
  validarRut,
  validarPassword,
  validarTexto
} from "../js/validaciones";



function Registro() {

  const [formulario, setFormulario] = useState({
    nombre: "",
    apellidos: "",
    rut: "",
    correo: "",
    telefono: "",
    region: "",
    ciudad: "",
    direccion: "",
    contrasena: "",
    confirmarContrasena: ""
  });

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const [revisados, setRevisados] = useState({});
  const [intento, setIntento] = useState(false);
  const reglasPassword = [
    ["Mínimo 6 caracteres", formulario.contrasena.length >= 6],
    ["Una mayúscula", /[A-Z]/.test(formulario.contrasena)],
    ["Un número", /\d/.test(formulario.contrasena)],
    ["Un carácter especial", /[^\p{L}\p{N}\s]/u.test(formulario.contrasena)],
    ["Máximo 72 caracteres", formulario.contrasena.length <= 72],
  ];
  const validez = {
    nombre: validarNombre(formulario.nombre) && (formulario.nombre.trim().length <= 50),
    apellidos: validarNombre(formulario.apellidos) && formulario.apellidos.trim().length <= 100,
    rut: validarRut(formulario.rut),
    correo: validarCorreo(formulario.correo) && (formulario.correo.length <= 100),
    telefono: validarTelefono(formulario.telefono),
    region: validarTexto(formulario.region, 2),
    ciudad: validarTexto(formulario.ciudad, 2),
    direccion: validarTexto(formulario.direccion, 5),
    contrasena: validarPassword(formulario.contrasena) && (formulario.contrasena.length <= 72),
    confirmarContrasena: Boolean(formulario.confirmarContrasena) && formulario.confirmarContrasena === formulario.contrasena,
  };

  function estadoCampo(campo) {
    const mostrar = intento || (revisados[campo] && Boolean(formulario[campo]));
    return {
      onBlur: () => setRevisados((actual) => ({ ...actual, [campo]: true })),
      "aria-invalid": mostrar ? !validez[campo] : undefined,
      "data-valido": mostrar && validez[campo] ? "true" : undefined,
    };
  }

  function limpiarIndicadores() {
    setRevisados({});
    setIntento(false);
  }

  function manejarCambio(evento) {
    const { name, value } = evento.target;

    setFormulario({
      ...formulario,
      [name]: value
    });
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();

    if (enviando) return;
    setIntento(true);
    setError("");
    setExito("");

    if (
      formulario.nombre.trim() === "" ||
      formulario.apellidos.trim() === "" ||
      formulario.rut.trim() === "" ||
      formulario.correo.trim() === "" ||
      formulario.telefono.trim() === "" ||
      formulario.region.trim() === "" ||
      formulario.ciudad.trim() === "" ||
      formulario.direccion.trim() === "" ||
      formulario.contrasena.trim() === "" ||
      formulario.confirmarContrasena.trim() === ""
    ) {
      setError("Debes completar todos los campos.");
      return;
    }

    if (!validarNombre(formulario.apellidos)) { setError("Los apellidos no son válidos."); return; }
    if (!validarNombre(formulario.nombre)) {
      setError("El nombre ingresado no es válido.");
      return;
    }

    if ((formulario.nombre.trim().length > 50 ||
      formulario.apellidos.trim().length < 3 || formulario.apellidos.trim().length > 100 ||
      formulario.correo.length > 100 || formulario.contrasena.length > 72)) {
      setError("Revisa los apellidos (3 a 100 caracteres), nombre (máximo 50), correo (máximo 100) y contraseña (máximo 72).");
      return;
    }

    if (!validarRut(formulario.rut)) {
      setError("El RUT ingresado no es válido.");
      return;
    }

    if (!validarCorreo(formulario.correo)) {
      setError("El correo ingresado no es válido.");
      return;
    }

    if (!validarTelefono(formulario.telefono)) {
      setError("El teléfono ingresado no es válido.");
      return;
    }

    if (!validarTexto(formulario.region, 2)) {
      setError("La región ingresada no es válida.");
      return;
    }

    if (!validarTexto(formulario.ciudad, 2)) {
      setError("La ciudad ingresada no es válida.");
      return;
    }

    if (!validarTexto(formulario.direccion, 5)) {
      setError("La dirección ingresada no es válida.");
      return;
    }

    if (!validarPassword(formulario.contrasena)) {
      setError("La contraseña debe tener al menos 6 caracteres, una mayúscula, un número y un carácter especial.");
      return;
    }

    if (formulario.contrasena !== formulario.confirmarContrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setEnviando(true);
    try {
      await registrarUsuario({
        run: formulario.rut, nombre: formulario.nombre.trim(),
        apellidos: formulario.apellidos.trim(), correo: formulario.correo.trim().toLowerCase(),
        telefono: formulario.telefono, region: formulario.region,
        comuna: formulario.ciudad, direccion: formulario.direccion,
        password: formulario.contrasena
      });
      limpiarIndicadores();
      setExito("Cuenta creada correctamente. Ya puedes iniciar sesión.");
      setFormulario(actual => Object.fromEntries(Object.keys(actual).map(c => [c, ""])));
    } catch (error) { setError(error.message); }
    finally { setEnviando(false); }
  }

  return (
    <main className="pagina-registro">
      <div className="container">

        <div className="registro-contenedor">

          <div className="registro-info">

            <div>
              <h1>Crea tu cuenta</h1>
              <p>
                Únete a PC-SHOP y disfruta de una mejor experiencia.
              </p>
            </div>

            <div className="registro-beneficios">

              <div className="registro-beneficio">
                <div className="registro-icono">
                  <i className="bi bi-shield-check"></i>
                </div>

                <div>
                  <h3>Compra de forma segura</h3>
                  <p>Tus datos están protegidos.</p>
                </div>
              </div>

              <div className="registro-beneficio">
                <div className="registro-icono">
                  <i className="bi bi-truck"></i>
                </div>

                <div>
                  <h3>Seguimiento de tus pedidos</h3>
                  <p>Revisa el estado de tus compras.</p>
                </div>
              </div>

              <div className="registro-beneficio">
                <div className="registro-icono">
                  <i className="bi bi-gear"></i>
                </div>

                <div>
                  <h3>Una mejor experiencia</h3>
                  <p>Compra más rápido y fácil.</p>
                </div>
              </div>

            </div>

          </div>

          <div className="registro-formulario">

            <h2>Crear cuenta</h2>

            <p className="registro-subtitulo">
              Completa tus datos para registrarte.
            </p>

            <form onSubmit={manejarEnvio}>

              <div className="registro-grid">

                <div className="campo-registro">
                  <label htmlFor="registro-nombre">Nombre</label>

                  <input
                    type="text"
                    name="nombre"
                    id="registro-nombre"
                    autoComplete="given-name"
                    {...estadoCampo("nombre")}
                    placeholder="Tu nombre"
                    value={formulario.nombre}
                    onChange={manejarCambio}
                  />
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-apellidos">Apellidos</label>
                  <input id="registro-apellidos" name="apellidos" autoComplete="family-name" {...estadoCampo("apellidos")} type="text" value={formulario.apellidos} onChange={manejarCambio} maxLength={100} />
                </div>
                <div className="campo-registro">
                  <label htmlFor="registro-rut">RUT</label>

                  <input
                    type="text"
                    name="rut"
                    id="registro-rut"
                    autoComplete="off"
                    {...estadoCampo("rut")}
                    placeholder="12.345.678-9"
                    value={formulario.rut}
                    onChange={manejarCambio}
                  />
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-correo">Correo electrónico</label>

                  <input
                    type="email"
                    name="correo"
                    id="registro-correo"
                    autoComplete="email"
                    {...estadoCampo("correo")}
                    placeholder="tu@email.com"
                    value={formulario.correo}
                    onChange={manejarCambio}
                  />
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-telefono">Teléfono</label>

                  <input
                    type="tel"
                    name="telefono"
                    id="registro-telefono"
                    autoComplete="tel"
                    {...estadoCampo("telefono")}
                    placeholder="912345678"
                    value={formulario.telefono}
                    onChange={manejarCambio}
                  />
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-region">Región</label>
                  <select
                    name="region"
                    id="registro-region"
                    autoComplete="address-level1"
                    {...estadoCampo("region")}
                    className="form-select input-registro"
                    value={formulario.region}
                    onChange={manejarCambio}
                  >
                    <option value="">Selecciona una región</option>
                    <option value="Arica y Parinacota">Arica y Parinacota</option>
                    <option value="Tarapacá">Tarapacá</option>
                    <option value="Antofagasta">Antofagasta</option>
                    <option value="Atacama">Atacama</option>
                    <option value="Coquimbo">Coquimbo</option>
                    <option value="Valparaíso">Valparaíso</option>
                    <option value="Región Metropolitana">Región Metropolitana</option>
                    <option value="O'Higgins">O'Higgins</option>
                    <option value="Maule">Maule</option>
                    <option value="Ñuble">Ñuble</option>
                    <option value="Biobío">Biobío</option>
                    <option value="La Araucanía">La Araucanía</option>
                    <option value="Los Ríos">Los Ríos</option>
                    <option value="Los Lagos">Los Lagos</option>
                    <option value="Aysén">Aysén</option>
                    <option value="Magallanes">Magallanes</option>
                  </select>
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-ciudad">Ciudad</label>

                  <input
                    type="text"
                    name="ciudad"
                    id="registro-ciudad"
                    autoComplete="address-level2"
                    {...estadoCampo("ciudad")}
                    placeholder="Santiago"
                    value={formulario.ciudad}
                    onChange={manejarCambio}
                  />
                </div>

                <div className="campo-registro campo-registro-completo">
                  <label htmlFor="registro-direccion">Dirección</label>

                  <input
                    type="text"
                    name="direccion"
                    id="registro-direccion"
                    autoComplete="street-address"
                    {...estadoCampo("direccion")}
                    placeholder="Tu dirección"
                    value={formulario.direccion}
                    onChange={manejarCambio}
                  />
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-contrasena">Contraseña</label>

                  <input
                    type="password"
                    name="contrasena"
                    id="registro-contrasena"
                    aria-describedby="registro-reglas-password"
                    autoComplete="new-password"
                    {...estadoCampo("contrasena")}
                    placeholder="Mínimo 6 caracteres"
                    value={formulario.contrasena}
                    onChange={manejarCambio}
                  />
                  <ul className="registro-reglas-password" id="registro-reglas-password" aria-label="Requisitos de contraseña">
                    {reglasPassword.map(([regla, cumple]) => (
                      <li key={regla} data-cumple={cumple}>
                        <i className={`bi bi-${cumple ? "check-circle-fill" : "circle"}`} aria-hidden="true" />
                        <span className="visually-hidden">{cumple ? "Cumplido: " : "Pendiente: "}</span>{regla}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="campo-registro">
                  <label htmlFor="registro-confirmarContrasena">Confirmar contraseña</label>

                  <input
                    type="password"
                    name="confirmarContrasena"
                    id="registro-confirmarContrasena"
                    autoComplete="new-password"
                    {...estadoCampo("confirmarContrasena")}
                    placeholder="Repite tu contraseña"
                    value={formulario.confirmarContrasena}
                    onChange={manejarCambio}
                  />
                </div>

              </div>

              <Aviso tipo="error">{error}</Aviso>
              <Aviso>{exito}</Aviso>

              <button
                disabled={enviando}
                type="submit"
                className="boton-crear-cuenta"
              >
                {enviando ? "CREANDO CUENTA…" : "CREAR CUENTA"}
                <i className="bi bi-arrow-right"></i>
              </button>

            </form>

            <div className="registro-login">
              <span>¿Ya tienes una cuenta?</span>
              <Link to="/login">
                Iniciar sesión
              </Link>
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}

export default Registro;