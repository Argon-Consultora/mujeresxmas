// Direcciones del sitio anterior (WordPress) que cambiaron en el sitio nuevo. Se redirigen de forma permanente para no
// perder lo que ya indexaron los buscadores ni los links compartidos. Las que existen igual en los dos
// sitios (/registro, /mi-cuenta, /blog y las páginas legales) no necesitan redirección.

// Notas del blog: en WordPress colgaban de la raíz (/nota/) y ahora van en /blog/nota
const BLOG_POSTS = [
  "mxm-y-womens-entrepreneurship-day",
  "violencia-de-genero-digital-no-es-virtual-es-real",
  "venta-directa-una-alternativa-frente-a-la-caida-del-empleo",
  "verdadero-o-falso-el-crecimiento-de-blockchain-es-igual-al-de-internet",
  "mujeresxmas-su-suma-como-socio-de-la-asociacion-de-emprendedores-de-argentina-asea",
  "tu-marca-eres-tu",
  "dia-internacional-de-lucha-contra-el-maltrato-infantil",
  "mujeres-superpoderosas",
  "emprendimiento-un-panorama-lleno-de-resiliencia",
  "fomentar-la-participacion-de-las-mujeres-y-ninas-en-la-ciencia",
  "innovacion-digital-en-que-consiste-y-como-aplica",
  "cerramos-el-ano-con-una-mega-propuesta-de-la-mano-de-un-lider",
  "mujeres-y-el-gaming-posibilidades",
  "como-iniciarnos-en-el-cuidado-de-la-piel",
  "transversalizacion-de-la-perspectiva-de-genero-y-diversidad-en-el-ambito-laboral",
  "administracion-huella-digital-en-internet",
  "impuesto-rosa-en-argentina",
  "significado-de-un-eneagrama-explicacion",
  "emprendimientos-online-venta-directa",
  "guia-de-genero-para-empresas-hacia-la-paridad",
  "inclusion-financiera-mujeres",
  "skillsbuild-mujeresxmas",
  "cancer-de-mama-como-podemos-prevenirlo",
  "seguridad-e-internet-como-proteger-tus-datos-personales",
  "consejos-parar-promover-el-bienestar-emocional-frente-al-covid-19-y-la-cuarentena",
  "coaching-ontologico-que-es-y-como-puede-ayudarte-a-potenciar-tus-actividades",
  "home-office-en-tiempos-de-covid-19",
  "igualdad-de-genero",
];

// Páginas del sitio anterior y a dónde van ahora
const PAGES: [string, string][] = [
  ["/quienes-somos-que-hacemos", "/"],
  ["/sumate-a-nuestra-comunidad", "/sumate"],
  ["/captaciones-online", "/sumate"],
  ["/actividades-gratis-y-cursos-online", "/pilares/desarrollo"],
  ["/actividades-gratis-y-cursos-online2", "/pilares/desarrollo"],
  ["/construye-tu-futuro-en-la-tecnologia", "/pilares/desarrollo"],
  ["/campus-virtual", "/pilares/desarrollo"],
  ["/courses/:path*", "/pilares/desarrollo"],
  ["/course-category/:path*", "/pilares/desarrollo"],
  ["/lesson/:path*", "/pilares/desarrollo"],
  ["/novedades-y-noticias-para-mujeres-emprendedoras", "/blog"],
  ["/categoria/:path*", "/blog"],
  ["/feed", "/blog"],
  ["/comments/feed", "/blog"],
  ["/personalizar-cookies", "/politica-de-cookies"],
  ["/login", "/ingresar"],
  ["/account", "/mi-cuenta"],
  ["/dashboard", "/mi-cuenta"],
  ["/profile", "/mi-cuenta"],
  ["/forgot", "/ingresar/recuperar"],
  ["/reset", "/ingresar/recuperar"],
  ["/change", "/ingresar/recuperar"],
  ["/student-registration", "/registro"],
  ["/instructor-registration", "/registro"],
  ["/tienda", "/membresia"],
  ["/cart", "/membresia"],
  ["/cart-2", "/membresia"],
  ["/carrito", "/membresia"],
  ["/checkout", "/membresia"],
  ["/finalizar-compra", "/membresia"],
  ["/ambito-publico", "/empresas"],
  ["/organismos-internacionales", "/empresas"],
];

export const LEGACY_REDIRECTS = [
  ...BLOG_POSTS.map((slug) => ({
    source: `/${slug}`,
    destination: `/blog/${slug}`,
    permanent: true,
  })),
  ...PAGES.map(([source, destination]) => ({
    source,
    destination,
    permanent: true,
  })),
];
