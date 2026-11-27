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




const COMUNAS_POR_REGION = {
  "Arica y Parinacota": "Arica|Camarones|General Lagos|Putre".split("|"),
  "Tarapacá": "Alto Hospicio|Camiña|Colchane|Huara|Iquique|Pica|Pozo Almonte".split("|"),
  "Antofagasta": "Antofagasta|Calama|María Elena|Mejillones|Ollagüe|San Pedro de Atacama|Sierra Gorda|Taltal|Tocopilla".split("|"),
  "Atacama": "Alto del Carmen|Caldera|Chañaral|Copiapó|Diego de Almagro|Freirina|Huasco|Tierra Amarilla|Vallenar".split("|"),
  "Coquimbo": "Andacollo|Canela|Combarbalá|Coquimbo|Illapel|La Higuera|La Serena|Los Vilos|Monte Patria|Ovalle|Paihuano|Punitaqui|Río Hurtado|Salamanca|Vicuña".split("|"),
  "Valparaíso": "Algarrobo|Cabildo|Calle Larga|Cartagena|Casablanca|Catemu|Concón|El Quisco|El Tabo|Hijuelas|Isla de Pascua|Juan Fernández|La Calera|La Cruz|La Ligua|Limache|Llaillay|Los Andes|Nogales|Olmué|Panquehue|Papudo|Petorca|Puchuncaví|Putaendo|Quillota|Quilpué|Quintero|Rinconada|San Antonio|San Esteban|San Felipe|Santa María|Santo Domingo|Valparaíso|Villa Alemana|Viña del Mar|Zapallar".split("|"),
  "Región Metropolitana": "Alhué|Buin|Calera de Tango|Cerrillos|Cerro Navia|Colina|Conchalí|Curacaví|El Bosque|El Monte|Estación Central|Huechuraba|Independencia|Isla de Maipo|La Cisterna|La Florida|La Granja|La Pintana|La Reina|Lampa|Las Condes|Lo Barnechea|Lo Espejo|Lo Prado|Macul|Maipú|María Pinto|Melipilla|Ñuñoa|Padre Hurtado|Paine|Pedro Aguirre Cerda|Peñaflor|Peñalolén|Pirque|Providencia|Pudahuel|Puente Alto|Quilicura|Quinta Normal|Recoleta|Renca|San Bernardo|San Joaquín|San José de Maipo|San Miguel|San Pedro|San Ramón|Santiago|Talagante|Tiltil|Vitacura".split("|"),
  "O'Higgins": "Chépica|Chimbarongo|Codegua|Coinco|Coltauco|Doñihue|Graneros|La Estrella|Las Cabras|Litueche|Lolol|Machalí|Malloa|Marchihue|Mostazal|Nancagua|Navidad|Olivar|Palmilla|Paredones|Peralillo|Peumo|Pichidegua|Pichilemu|Placilla|Pumanque|Quinta de Tilcoco|Rancagua|Rengo|Requínoa|San Fernando|Santa Cruz|San Vicente".split("|"),
  "Maule": "Cauquenes|Chanco|Colbún|Constitución|Curepto|Curicó|Empedrado|Hualañé|Licantén|Linares|Longaví|Maule|Molina|Parral|Pelarco|Pelluhue|Pencahue|Rauco|Retiro|Río Claro|Romeral|Sagrada Familia|San Clemente|San Javier|San Rafael|Talca|Teno|Vichuquén|Villa Alegre|Yerbas Buenas".split("|"),
  "Ñuble": "Bulnes|Chillán|Chillán Viejo|Cobquecura|Coelemu|Coihueco|El Carmen|Ninhue|Ñiquén|Pemuco|Pinto|Portezuelo|Quillón|Quirihue|Ránquil|San Carlos|San Fabián|San Ignacio|San Nicolás|Treguaco|Yungay".split("|"),
  "Biobío": "Alto Biobío|Antuco|Arauco|Cabrero|Cañete|Chiguayante|Concepción|Contulmo|Coronel|Curanilahue|Florida|Hualpén|Hualqui|Laja|Lebu|Los Álamos|Los Ángeles|Lota|Mulchén|Nacimiento|Negrete|Penco|Quilaco|Quilleco|San Pedro de la Paz|San Rosendo|Santa Bárbara|Santa Juana|Talcahuano|Tirúa|Tomé|Tucapel|Yumbel".split("|"),
  "La Araucanía": "Angol|Carahue|Cholchol|Collipulli|Cunco|Curacautín|Curarrehue|Ercilla|Freire|Galvarino|Gorbea|Lautaro|Loncoche|Lonquimay|Los Sauces|Lumaco|Melipeuco|Nueva Imperial|Padre Las Casas|Perquenco|Pitrufquén|Pucón|Purén|Renaico|Saavedra|Temuco|Teodoro Schmidt|Toltén|Traiguén|Victoria|Vilcún|Villarrica".split("|"),
  "Los Ríos": "Corral|Futrono|Lago Ranco|Lanco|La Unión|Los Lagos|Máfil|Mariquina|Paillaco|Panguipulli|Río Bueno|Valdivia".split("|"),
  "Los Lagos": "Ancud|Calbuco|Castro|Chaitén|Chonchi|Cochamó|Curaco de Vélez|Dalcahue|Fresia|Frutillar|Futaleufú|Hualaihué|Llanquihue|Los Muermos|Maullín|Osorno|Palena|Puerto Montt|Puerto Octay|Puerto Varas|Puqueldón|Purranque|Puyehue|Queilén|Quellón|Quemchi|Quinchao|Río Negro|San Juan de la Costa|San Pablo".split("|"),
  "Aysén": "Aysén|Chile Chico|Cisnes|Cochrane|Coyhaique|Guaitecas|Lago Verde|O'Higgins|Río Ibáñez|Tortel".split("|"),
  "Magallanes": "Antártica|Cabo de Hornos|Laguna Blanca|Natales|Porvenir|Primavera|Punta Arenas|Río Verde|San Gregorio|Timaukel|Torres del Paine".split("|"),
};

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
  const comunasDisponibles = COMUNAS_POR_REGION[formulario.region] || [];
  const validez = {
    nombre: validarNombre(formulario.nombre) && (formulario.nombre.trim().length <= 50),
    apellidos: validarNombre(formulario.apellidos) && formulario.apellidos.trim().length <= 100,
    rut: validarRut(formulario.rut),
    correo: validarCorreo(formulario.correo) && (formulario.correo.length <= 100),
    telefono: validarTelefono(formulario.telefono),
    region: comunasDisponibles.length > 0,
    ciudad: comunasDisponibles.includes(formulario.ciudad),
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

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
      ...(name === "region" && value !== actual.region ? { ciudad: "" } : {})
    }));
    if (name === "region") {
      setRevisados((actual) => ({ ...actual, ciudad: false }));
    }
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

    if (!validez.region) {
      setError("La región ingresada no es válida.");
      return;
    }

    if (!validez.ciudad) {
      setError("Selecciona una comuna de la región elegida.");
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
                  <label htmlFor="registro-ciudad">Comuna / ciudad</label>
                  <select
                    name="ciudad"
                    id="registro-ciudad"
                    autoComplete="address-level2"
                    {...estadoCampo("ciudad")}
                    className="form-select input-registro"
                    value={formulario.ciudad}
                    onChange={manejarCambio}
                    disabled={!formulario.region}
                  >
                    <option value="">{formulario.region ? "Selecciona una comuna" : "Primero selecciona una región"}</option>
                    {comunasDisponibles.map((comuna) => (
                      <option key={comuna} value={comuna}>{comuna}</option>
                    ))}
                  </select>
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
