import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { calcularGiro } from "../js/ruleta";
import "./RuletaDescuentos.css";

const premios = [
  { nombre: "5% OFF", lineas: ["5% OFF"], color: "#12647d" },
  { nombre: "10% OFF", lineas: ["10% OFF"], color: "#204b85" },
  { nombre: "15% OFF", lineas: ["15% OFF"], color: "#087175" },
  { nombre: "20% OFF", lineas: ["20% OFF"], color: "#30467c" },
  { nombre: "Envío gratis", lineas: ["Envío", "gratis"], color: "#16647c" },
  { nombre: "Cupón gamer", lineas: ["Cupón", "gamer"], color: "#315185" },
];
const gradosSegmento = 360 / premios.length;
const duracionGiro = 3400;

function punto(grado, radio) {
  const angulo = (grado - 90) * Math.PI / 180;
  return [200 + radio * Math.cos(angulo), 200 + radio * Math.sin(angulo)];
}

export default function RuletaDescuentos() {
  const id = useId();
  const giro = useRef(null);
  const rueda = useRef(null);
  const animacion = useRef(null);
  const anguloActual = useRef(0);
  const [rotacion, setRotacion] = useState(0);
  const [girando, setGirando] = useState(false);
  const [resultado, setResultado] = useState(null);

  useEffect(() => () => animacion.current?.kill(), []);

  function terminarGiro() {
    if (giro.current === null) return;

    animacion.current = null;
    setResultado(premios[giro.current].nombre);
    giro.current = null;
    setGirando(false);
  }

  function girarRuleta() {
    if (giro.current !== null) return;

    const indice = Math.floor(Math.random() * premios.length);
    giro.current = indice;
    setResultado(null);

    // El puntero está arriba, donde el SVG empieza a medir los segmentos.
    const anterior = anguloActual.current;
    const siguiente = calcularGiro(anterior, indice, premios.length);
    setGirando(true);
    // El giro es una acción explícita del usuario. GSAP controla la animación y el resultado.
    const estado = { angulo: anterior };
    animacion.current = gsap.to(estado, {
      angulo: siguiente,
      duration: duracionGiro / 1000,
      ease: "power3.out",
      onUpdate: () => {
        if (rueda.current) rueda.current.style.transform = `rotate(${estado.angulo}deg)`;
        anguloActual.current = estado.angulo;
      },
      onComplete: () => {
        setRotacion(siguiente);
        terminarGiro();
      },
    });
  }

  return (
    <div className="container rewards-contenedor">
      <section className="rewards" aria-labelledby={`${id}-titulo`}>
        <div className="rewards-texto">
          <p className="rewards-marca">PC-SHOP Rewards</p>
          <h2 id={`${id}-titulo`}>Gira la ruleta de descuentos</h2>
          <p id={`${id}-demo`}>Demostración visual. Los premios son simulados y no se aplican al carrito.</p>
          <button
            className="btn rewards-boton"
            type="button"
            onClick={girarRuleta}
            disabled={girando}
            aria-disabled={girando}
            aria-describedby={`${id}-demo`}
          >
            {girando ? "Girando…" : "Girar ruleta"}
          </button>
          <p className="rewards-resultado" role="status" aria-atomic="true">
            {resultado && <span><i className="bi bi-stars" aria-hidden="true" /> Resultado simulado: <strong>{resultado}</strong></span>}
          </p>
        </div>

        <div className="rewards-marco">
          <span className="rewards-puntero" aria-hidden="true" />
          <svg
            ref={rueda}
            className="rewards-rueda"
            viewBox="0 0 400 400"
            role="img"
            aria-label={`Premios simulados: ${premios.map(({ nombre }) => nombre).join(", ")}`}

          >
            <defs>
              <radialGradient id={`${id}-profundidad`}>
                <stop offset="30%" stopColor="#081321" stopOpacity=".45" />
                <stop offset="75%" stopColor="#90edff" stopOpacity=".1" />
                <stop offset="100%" stopColor="#061929" stopOpacity=".32" />
              </radialGradient>
            </defs>
            {premios.map(({ nombre, lineas, color }, indice) => {
              const inicio = indice * gradosSegmento;
              const centro = inicio + gradosSegmento / 2;
              const [x, y] = punto(centro, 124);
              const orientacionFinal = (centro + rotacion) % 360;
              const giroTexto = centro + (orientacionFinal > 90 && orientacionFinal < 270 ? 180 : 0);

              return (
                <g key={nombre}>
                  <path d={`M 200 200 L ${punto(inicio, 195).join(" ")} A 195 195 0 0 1 ${punto(inicio + gradosSegmento, 195).join(" ")} Z`}
                    fill={color} stroke="#091c2a" strokeWidth="3" />
                  <text x={x} y={y} transform={`rotate(${giroTexto}, ${x}, ${y})`}>
                    {lineas.map((linea, index) => <tspan key={linea} x={x} dy={index === 0 && lineas.length > 1 ? "-.48em" : index > 0 ? "1em" : 0}>{linea}</tspan>)}
                  </text>
                </g>
              );
            })}
            <circle cx="200" cy="200" r="195" fill={`url(#${id}-profundidad)`} />
          </svg>
          <span className="rewards-centro" aria-hidden="true"><i className="bi bi-lightning-charge-fill" /></span>
        </div>
      </section>
    </div>
  );
}
