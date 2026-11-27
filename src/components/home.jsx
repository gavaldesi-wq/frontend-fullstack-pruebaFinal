import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCatalogo } from "../catalogo/contexto";
import EstadoCatalogo from "../catalogo/EstadoCatalogo";
import ProductoCard from "./ProductoCard";
import RuletaDescuentos from "./RuletaDescuentos";
import "./home.css";

import banner1 from "../assets/banner1.png";
import banner2 from "../assets/banner2.png";
import banner3 from "../assets/banner3.png";
import bannerNotebooks from "../assets/banner-notebooks.png";


const banners = [
  {
    id: 1,
    imagen: banner1,
    destino: "/productos?buscar=RTX",
    alt: "GeForce RTX 50 Series"
  },
  {
    id: 2,
    imagen: banner2,
    destino: "/armador",
    alt: "Armamos tu PC ideal"
  },
  {
    id: 3,
    imagen: banner3,
    destino: "/productos?buscar=Procesadores",
    alt: "CPUs de alto rendimiento"
  }
];


function Home({ agregarAlCarrito }) {

  const { productos, cargando, error } = useCatalogo();
  const inicio = useRef(null);

  useEffect(() => {
    const movimientoReducido = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (movimientoReducido?.matches || !("IntersectionObserver" in window)) return;

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("inicio-entrada");
        observador.unobserve(target);
      });
    }, { threshold: 0.12 });

    inicio.current.querySelectorAll("[data-entrada]").forEach((seccion) => observador.observe(seccion));
    return () => observador.disconnect();
  }, []);

  const productosDestacados = productos
    .filter((producto) => producto.destacado)
    .slice(0, 8);

  const notebooks = productos
    .filter((producto) => producto.categoria === "Notebooks")
    .slice(0, 4);


  return (

    <main className="inicio-tienda" ref={inicio}>
      <h1 className="visually-hidden">PC-SHOP · Componentes computacionales</h1>
      <section className="seccion-carrusel" aria-label="Banners de la tienda">

        <div className="container">

          <div
            id="carouselHome"
            className="carousel slide carrusel-home"
            data-bs-interval="false"
          >


            <div className="carousel-indicators">

              {banners.map((banner, index) => (

                <button
                  key={banner.id}
                  type="button"
                  data-bs-target="#carouselHome"
                  data-bs-slide-to={index}
                  className={index === 0 ? "active" : ""}
                  aria-current={index === 0 ? "true" : undefined}
                  aria-label={banner.alt}
                />

              ))}

            </div>


            <div className="carousel-inner">

              {banners.map((banner, index) => (

                <div
                  key={banner.id}
                  className={
                    index === 0
                      ? "carousel-item active"
                      : "carousel-item"
                  }
                >

                  <Link
                    to={banner.destino}
                    className="d-block"
                  >

                    <img
                      src={banner.imagen}
                      alt={banner.alt}
                      className="banner-carrusel"
                    />

                  </Link>

                </div>

              ))}

            </div>


            <button
              className="carousel-control-prev"
              type="button"
              data-bs-target="#carouselHome"
              data-bs-slide="prev"
            >

              <span
                className="carousel-control-prev-icon"
                aria-hidden="true"
              ></span>

              <span className="visually-hidden">
                Anterior
              </span>

            </button>


            <button
              className="carousel-control-next"
              type="button"
              data-bs-target="#carouselHome"
              data-bs-slide="next"
            >

              <span
                className="carousel-control-next-icon"
                aria-hidden="true"
              ></span>

              <span className="visually-hidden">
                Siguiente
              </span>

            </button>


          </div>

        </div>

      </section>


      <nav className="container inicio-accesos" aria-label="Explora PC-SHOP">
        <Link className="inicio-acceso inicio-acceso-principal" to="/productos">
          <i className="bi bi-grid" aria-hidden="true" /> Explorar catálogo
        </Link>
        <Link className="inicio-acceso" to="/armador">
          <i className="bi bi-pc-display" aria-hidden="true" /> Arma tu PC
        </Link>
      </nav>

      <RuletaDescuentos />

      <section className="container my-5" aria-label="Beneficios de la tienda" data-entrada>

        <div className="row g-4 text-center">


          <div className="col-12 col-md-6 col-lg-3">

            <div className="beneficio">

              <i className="bi bi-truck"></i>

              <p className="titulo-beneficio">
                Envío a Todo Chile
              </p>

              <p className="texto-pagina mb-0">
                Elige despacho a domicilio al comprar.
              </p>

            </div>

          </div>


          <div className="col-12 col-md-6 col-lg-3">

            <div className="beneficio">

              <i className="bi bi-shop"></i>

              <p className="titulo-beneficio">
                Retiro en tienda
              </p>

              <p className="texto-pagina mb-0">
                Retira tu pedido sin costo de envío.
              </p>

            </div>

          </div>


          <div className="col-12 col-md-6 col-lg-3">

            <div className="beneficio">

              <i className="bi bi-receipt"></i>

              <p className="titulo-beneficio">
                Compra con tu cuenta
              </p>

              <p className="texto-pagina mb-0">
                Consulta tus boletas en Mis compras.
              </p>

            </div>

          </div>


          <div className="col-12 col-md-6 col-lg-3">

            <div className="beneficio">

              <i className="bi bi-headset"></i>

              <p className="titulo-beneficio">
                Soporte Técnico Experto
              </p>

              <p className="texto-pagina mb-0">
                Te ayudamos a elegir tus componentes.
              </p>

            </div>

          </div>


        </div>

      </section>


      <EstadoCatalogo />

      {/* PRODUCTOS DESTACADOS */}
      <section className="container mb-5">

        <div className="encabezado-destacados">

          <h2 className="titulo-productos-destacados titulo-secundario">
            Productos Destacados
          </h2>

          <Link
            to="/productos"
            className="boton-ver-productos"
          >
            Ver todos

            <i className="bi bi-arrow-right"></i>
          </Link>

        </div>


        <div className="row g-4">

          {!cargando && !error && productosDestacados.map((producto) => (

            <ProductoCard
              key={producto.id}
              producto={producto}
              agregarAlCarrito={agregarAlCarrito}
            />

          ))}

        </div>

      </section>


      {/* BANNER NOTEBOOKS */}

      <section className="container seccion-banner-notebooks">

        <Link
          to="/productos?categoria=Notebooks"
          className="enlace-banner-notebooks"
        >

          <img
            src={bannerNotebooks}
            alt="Notebooks para gaming y productividad"
            className="banner-notebooks"
          />

        </Link>

      </section>


      {/* NOTEBOOKS */}

      <section className="container mb-5">

        <div className="encabezado-destacados">

          <h2 className="titulo-productos-destacados titulo-secundario">
            Notebooks Destacados
          </h2>


          <Link
            to="/productos?categoria=Notebooks"
            className="boton-ver-productos"
          >
            Ver notebooks

            <i className="bi bi-arrow-right"></i>
          </Link>

        </div>


        <div className="row g-4">

          {!cargando && !error && notebooks.map((producto) => (

            <ProductoCard
              key={producto.id}
              producto={producto}
              agregarAlCarrito={agregarAlCarrito}
            />

          ))}

        </div>

      </section>


    </main>

  );
}


export default Home;