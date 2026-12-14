import { ROUTES } from "@/config/navigation";

// Páginas legales, con el texto tal cual estaba en el sitio anterior (WordPress, última edición
// indicada en `updated`). Se mantienen las mismas direcciones para no perder lo que ya indexaron
// los buscadores. Para cambiar un texto se edita acá.

// Texto con formato: texto suelto, negrita o link
export type LegalInline = string | { b: string } | { a: string; href: string };
export type LegalBlock =
  { h: string } | { p: LegalInline[] } | { ul: LegalInline[][] };

export type LegalPage = {
  slug:
    | "aviso-legal"
    | "politica-de-privacidad"
    | "politica-de-cookies"
    | "proteccion-de-datos-personales";
  href: string;
  title: string;
  description: string;
  updated: string;
  blocks: LegalBlock[];
};

export const LEGAL_PAGES = {
  "aviso-legal": {
    slug: "aviso-legal",
    href: ROUTES.avisoLegal,
    title: "Aviso Legal",
    description:
      "Datos del titular, condiciones de uso y responsabilidades del sitio de Mujeres x Más.",
    updated: "2022-08-16",
    blocks: [
      { h: "Identificación y Titularidad" },
      { p: ["A continuación el Titular expone sus datos identificativos:"] },
      {
        ul: [
          [{ b: "Titular:" }, " Mujeresxmas."],
          [
            { b: "Domicilio:" },
            " Maipú 971. Piso: 8, Dpto.: B, Ciudad Autónoma de Buenos Aires - Argentina.",
          ],
          [{ b: "Correo electrónico:" }, " kggiusti@hotmail.com"],
          [
            { b: "Sitio Web:" },
            " ",
            { a: "https://mujeresxmas.com", href: "https://mujeresxmas.com" },
          ],
        ],
      },
      { h: "Finalidad" },
      {
        p: [
          "La finalidad del Sitio Web es: Formamos un equipo multidisciplinario que trabaja hace más de diez años en el desarrollo de iniciativas de impacto social, valor agregado y estrategias que permiten el desarrollo de habilidades con el objetivo de mejorar la calidad de vida de las personas..",
        ],
      },
      { h: "Condiciones de Uso" },
      {
        p: [
          "La utilización del Sitio Web le otorga la condición de Usuario, e implica la aceptación completa de todas las cláusulas y condiciones de uso incluidas en las páginas:",
        ],
      },
      {
        ul: [
          [{ a: "Aviso Legal", href: "/aviso-legal" }],
          [{ a: "Política de Privacidad", href: "/politica-de-privacidad" }],
          [{ a: "Política de Cookies", href: "/politica-de-cookies" }],
        ],
      },
      {
        p: [
          "Si no estuviera conforme con todas y cada una de estas cláusulas y condiciones absténgase de utilizar el Sitio Web.",
        ],
      },
      {
        p: [
          "El acceso al Sitio Web no supone, en modo alguno, el inicio de una relación comercial con el Titular.",
        ],
      },
      {
        p: [
          "A través del Sitio Web, el Titular le facilita el acceso y la utilización de diversos contenidos que el Titular y/o sus colaboradores han publicado por medio de Internet.",
        ],
      },
      {
        p: [
          "A tal efecto, está obligado y comprometido a NO utilizar cualquiera de los contenidos del Sitio Web con fines o efectos ilícitos, prohibidos en este Aviso Legal o por la legislación vigente, lesivos de los derechos e intereses de terceros, o que de cualquier forma puedan dañar, inutilizar, sobrecargar, deteriorar o impedir la normal utilización de los contenidos, los equipos informáticos o los documentos, archivos y toda clase de contenidos almacenados en cualquier equipo informático propios o contratados por el Titular, de otros usuarios o de cualquier usuario de Internet.",
        ],
      },
      { h: "Medidas de seguridad" },
      {
        p: [
          "Los datos personales que facilite al Titular pueden ser almacenados en bases de datos automatizadas o no, cuya titularidad corresponde en exclusiva al Titular, que asume todas las medidas de índole técnica, organizativa y de seguridad que garantizan la confidencialidad, integridad y calidad de la información contenida en las mismas de acuerdo con lo establecido en la normativa vigente en protección de datos.",
        ],
      },
      {
        p: [
          "No obstante, debe ser consciente de que las medidas de seguridad de los sistemas informáticos en Internet no son enteramente fiables y que, por tanto el Titular no puede garantizar la inexistencia de virus u otros elementos que puedan producir alteraciones en los sistemas informáticos (software y hardware) del Usuario o en sus documentos electrónicos y ficheros contenidos en los mismos aunque el Titular pone todos los medios necesarios y toma las medidas de seguridad oportunas para evitar la presencia de estos elementos dañinos.",
        ],
      },
      { h: "Tratamiento de Datos Personales" },
      {
        p: [
          "Puede consultar toda la información relativa al tratamiento de datos personales que recoge el Titular en la página de ",
          { a: "Política de Privacidad", href: "/politica-de-privacidad" },
          ".",
        ],
      },
      { h: "Contenidos" },
      {
        p: [
          "El Titular ha obtenido la información, el contenido multimedia y los materiales incluidos en el Sitio Web de fuentes que considera fiables, pero, si bien ha tomado todas las medidas razonables para asegurar que la información contenida es correcta, el Titular no garantiza que sea exacta, completa o actualizada. El Titular declina expresamente cualquier responsabilidad por error u omisión en la información contenida en las páginas del Sitio Web.",
        ],
      },
      {
        p: [
          "Queda prohibido transmitir o enviar a través del Sitio Web cualquier contenido ilegal o ilícito, virus informáticos, o mensajes que, en general, afecten o violen derechos del Titular o de terceros.",
        ],
      },
      {
        p: [
          "Los contenidos del Sitio Web tienen únicamente una finalidad informativa y bajo ninguna circunstancia deben usarse ni considerarse como oferta de venta, solicitud de una oferta de compra ni recomendación para realizar cualquier otra operación, salvo que así se indique expresamente.",
        ],
      },
      {
        p: [
          "El Titular se reserva el derecho a modificar, suspender, cancelar o restringir el contenido del Sitio Web, los vínculos o la información obtenida a través del Sitio Web, sin necesidad de previo aviso.",
        ],
      },
      {
        p: [
          "El Titular no es responsable de los daños y perjuicios que pudieran derivarse de la utilización de la información del Sitio Web o de la contenida en las redes sociales del Titular.",
        ],
      },
      { h: "Política de cookies" },
      {
        p: [
          "Puede consultar toda la información relativa a la política de recogida y tratamiento de las cookies en la página de ",
          { a: "Política de Cookies", href: "/politica-de-cookies" },
          ".",
        ],
      },
      { h: "Enlaces a otros sitios Web" },
      {
        p: [
          "El Titular puede proporcionarle acceso a sitios Web de terceros mediante enlaces con la finalidad exclusiva de informar sobre la existencia de otras fuentes de información en Internet en las que podrá ampliar los datos ofrecidos en el Sitio Web.",
        ],
      },
      {
        p: [
          "Estos enlaces a otros sitios Web no suponen en ningún caso una sugerencia o recomendación para que usted visite las páginas web de destino, que están fuera del control del Titular, por lo que el Titular no es responsable del contenido de los sitios web vinculados ni del resultado que obtenga al seguir los enlaces. Asimismo, el Titular no responde de los links o enlaces ubicados en los sitios web vinculados a los que le proporciona acceso.",
        ],
      },
      {
        p: [
          "El establecimiento del enlace no implica en ningún caso la existencia de relaciones entre el Titular y el propietario del sitio en el que se establezca el enlace, ni la aceptación o aprobación por parte del Titular de sus contenidos o servicios.",
        ],
      },
      {
        p: [
          "Si accede a un sitio web externo desde un enlace que encuentre en el Sitio Web usted deberá leer la propia política de privacidad del otro sitio web que puede ser diferente de la de este sitio Web.",
        ],
      },
      { h: "Propiedad intelectual e industrial" },
      { p: ["Todos los derechos están reservados."] },
      {
        p: [
          "Todo acceso a este Sitio Web está sujeto a las siguientes condiciones: la reproducción, almacenaje permanente y la difusión de los contenidos o cualquier otro uso que tenga finalidad pública o comercial queda expresamente prohibida sin el consentimiento previo expreso y por escrito del Titular.",
        ],
      },
      { h: "Limitación de responsabilidad" },
      {
        p: [
          "El Titular declina cualquier responsabilidad en caso de que existan interrupciones o un mal funcionamiento de los Servicios o contenidos ofrecidos en Internet, cualquiera que sea su causa. Asimismo, el Titular no se hace responsable por caídas de la red, pérdidas de negocio a consecuencia de dichas caídas, suspensiones temporales de fluido eléctrico o cualquier otro tipo de daño indirecto que te pueda ser causado por causas ajenas a el Titular.",
        ],
      },
      {
        p: [
          "Antes de tomar decisiones y/o acciones con base a la información incluida en el Sitio Web, el Titular le recomienda comprobar y contrastar la información recibida con otras fuentes.",
        ],
      },
      { h: "Contacto" },
      {
        p: [
          "En caso de que usted tenga cualquier duda acerca de este Aviso Legal o quiera realizar cualquier comentario sobre el Sitio Web, puede enviar un mensaje de correo electrónico a la dirección: kggiusti@hotmail.com",
        ],
      },
    ],
  },
  "politica-de-privacidad": {
    slug: "politica-de-privacidad",
    href: ROUTES.privacidad,
    title: "Política de Privacidad",
    description:
      "Cómo trata Mujeres x Más los datos personales de quienes usan el sitio y cómo ejercer tus derechos.",
    updated: "2022-08-16",
    blocks: [
      {
        p: [
          "El Titular le informa sobre su Política de Privacidad respecto del tratamiento y protección de los datos de carácter personal de los usuarios que puedan ser recabados durante la navegación a través del Sitio Web: ",
          { a: "https://mujeresxmas.com", href: "https://mujeresxmas.com" },
        ],
      },
      {
        p: [
          "En este sentido, el Titular cumple con el Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo de 27 de abril de 2016 relativo a la protección de las personas físicas (RGPD).",
        ],
      },
      {
        p: [
          "El uso de sitio Web implica la aceptación de esta Política de Privacidad así como las condiciones incluidas en el ",
          { a: "Aviso Legal", href: "/aviso-legal" },
          ".",
        ],
      },
      { h: "Identidad del Responsable" },
      {
        ul: [
          [{ b: "Responsable:" }, " Mujeresxmas."],
          [
            { b: "Domicilio:" },
            " Maipú 971. Piso: 8, Dpto.: B, Ciudad Autónoma de Buenos Aires - Argentina.",
          ],
          [{ b: "Correo electrónico:" }, " kggiusti@hotmail.com"],
          [
            { b: "Sitio Web:" },
            " ",
            { a: "https://mujeresxmas.com", href: "https://mujeresxmas.com" },
          ],
        ],
      },
      { h: "Principios aplicados en el tratamiento de datos" },
      {
        p: [
          "En el tratamiento de sus datos personales, el Titular aplicará los siguientes principios que se ajustan a las exigencias del nuevo reglamento europeo de protección de datos (RGPD):",
        ],
      },
      {
        ul: [
          [
            "Principio de licitud, lealtad y transparencia: El Titular siempre requerirá el consentimiento para el tratamiento de los datos personales que puede ser para uno o varios fines específicos sobre los que el Titular informará al Usuario previamente con absoluta transparencia.",
          ],
          [
            "Principio de minimización de datos: El Titular solicitará solo los datos estrictamente necesarios para el fin o los fines que los solicita.",
          ],
          [
            "Principio de limitación del plazo de conservación: El Titular mantendrá los datos personales recabados durante el tiempo estrictamente necesario para el fin o los fines del tratamiento. El Titular informará al Usuario del plazo de conservación correspondiente según la finalidad.  En el caso de suscripciones, el Titular revisará periódicamente las listas y eliminará aquellos registros inactivos durante un tiempo considerable.",
          ],
          [
            "Principio de integridad y confidencialidad: Los datos personales recabados serán tratados de tal manera que su seguridad, confidencialidad e integridad está garantizada.  El Titular toma las precauciones necesarias para evitar el acceso no autorizado o uso indebido de los datos de sus usuarios por parte de terceros.",
          ],
        ],
      },
      { h: "Obtención de datos personales" },
      {
        p: [
          "Para navegar por el sitio Web no es necesario que facilite ningún dato personal.",
        ],
      },
      {
        p: [
          "Los casos en los que usted sí proporciona sus datos personales son los siguientes:",
        ],
      },
      {
        ul: [
          [
            "Al inscribirse en un formulario de suscripción o un boletín que el Titular gestiona con MailChimp.",
          ],
        ],
      },
      { h: "Derechos" },
      {
        p: [
          "El Titular le informa que sobre sus datos personales tiene derecho a:",
        ],
      },
      {
        ul: [
          ["Solicitar el acceso a los datos almacenados."],
          ["Solicitar una rectificación o la supresión."],
          ["Solicitar la limitación de su tratamiento."],
          ["Oponerse al tratamiento."],
        ],
      },
      { p: ["No puede ejercitar el derecho a la portabilidad de los datos."] },
      {
        p: [
          "El ejercicio de estos derechos es personal y por tanto debe ser ejercido directamente por el interesado, solicitándolo directamente al Titular, lo que significa que cualquier cliente, suscriptor o colaborador que haya facilitado sus datos en algún momento, puede dirigirse al Titular y pedir información sobre los datos que tiene almacenados y cómo los ha obtenido, solicitar la rectificación de los mismos, oponerse al tratamiento, limitar su uso o solicitar la supresión de esos datos en los ficheros del Titular.",
        ],
      },
      {
        p: [
          "Para ejercitar sus derechos tiene que enviar su petición junto con una fotocopia del Documento Nacional de Identidad o equivalente a la dirección de correo electrónico:&nbspkggiusti@hotmail.com",
        ],
      },
      {
        p: [
          "El ejercicio de estos derechos no incluye ningún dato que el Titular esté obligado a conservar con fines administrativos, legales o de seguridad.",
        ],
      },
      {
        p: [
          "Tiene derecho a la tutela judicial efectiva y a presentar una reclamación ante la autoridad de control, en este caso, la Agencia Española de Protección de Datos, si considera que el tratamiento de datos personales que le conciernen infringe el Reglamento.",
        ],
      },
      { h: "Finalidad del tratamiento de datos personales" },
      {
        p: [
          "Cuando usted se conecta al Sitio Web para mandar un correo al Titular, se suscribe a su boletín está facilitando información de carácter personal de la que el responsable es el Titular. Esta información puede incluir datos de carácter personal como pueden ser su dirección IP, nombre y apellidos, dirección física, dirección de correo electrónico, número de teléfono, y otra información. Al facilitar esta información, da su consentimiento para que su información sea recopilada, utilizada, gestionada y almacenada por &mdash; https://wolfesun.com/ &mdash; sólo como se describe en las páginas:",
        ],
      },
      {
        ul: [
          [{ a: "Aviso Legal", href: "/aviso-legal" }],
          [{ a: "Política de Privacidad", href: "/politica-de-privacidad" }],
        ],
      },
      {
        p: [
          "Los datos personales y la finalidad del tratamiento por parte del Titular es diferente según el sistema de captura de información:",
        ],
      },
      {
        ul: [
          [
            "Formularios de suscripción a contenidos: El Titular solicita los siguientes datos personales: nombre y apellidos, dirección de correo electrónico, número de teléfono y dirección de un sitio web para gestionar la lista de suscripciones, enviar boletines, promociones y ofertas especiales. Los datos personales facilitados al Titular estarán ubicados en los servidores de The Rocket Science Group LLC d/b/a, con domicilio en EEUU. (Mailchimp).",
          ],
        ],
      },
      {
        p: [
          "Existen otras finalidades por las que el Titular trata datos personales:",
        ],
      },
      {
        ul: [
          [
            "Para garantizar el cumplimiento de las condiciones recogidas en la página de Aviso Legal y de la ley aplicable. Esto puede incluir el desarrollo de herramientas y algoritmos que ayuden al Sitio Web a garantizar la confidencialidad de los datos personales que recoge.",
          ],
          ["Para apoyar y mejorar los servicios que ofrece este Sitio Web."],
          [
            "Para analizar la navegación de los usuarios. El Titular recoge otros datos no identificativos que se obtienen mediante el uso de cookies que se descargan en el ordenador del Usuario cuando navega por el Sitio Web cuyas características y finalidad están detalladas en la página de ",
            { a: "Política de Cookies", href: "/politica-de-cookies" },
            ".",
          ],
          [
            "Para gestionar las redes sociales. El Titular tiene presencia en redes sociales. Si usted se hace seguidor en las redes sociales del Titular el tratamiento de los datos personales se regirá por este apartado, así como por aquellas condiciones de uso, políticas de privacidad y normativas de acceso que pertenezcan a la red social que proceda en cada caso y que ha aceptado previamente.   Puede consultar las políticas de privacidad de las principales redes sociales en estos enlaces:    ",
            { a: "Facebook", href: "https://www.facebook.com/help/cookies" },
            " ",
            { a: "Twitter", href: "https://twitter.com/privacy" },
            " ",
            {
              a: "Linkedin",
              href: "https://www.linkedin.com/legal/cookie-policy",
            },
            " ",
            { a: "YouTube", href: "https://www.youtube.com/privacy" },
            " ",
            {
              a: "Instagram",
              href: "https://www.instagram.com/legal/privacy/",
            },
            "    El Titular tratará sus datos personales con la finalidad de administrar correctamente su presencia en la red social, informarle de sus actividades, así como para cualquier otra finalidad que las normativas de las redes sociales permiten.   En ningún caso el Titular utilizará los perfiles de seguidores en redes sociales para enviar publicidad de manera individual.",
          ],
        ],
      },
      { h: "Seguridad de los datos personales" },
      {
        p: [
          "Para proteger sus datos personales, el Titular toma todas las precauciones razonables y sigue las mejores prácticas de la industria para evitar su pérdida, mal uso, acceso indebido, divulgación, alteración o destrucción de los mismos.",
        ],
      },
      {
        p: [
          "El sitio Web está alojado en: https://wolfesun.com/. La seguridad de los datos está garantizada, ya que toman todas las medidas de seguridad necesarias para ello. Puede consultar su política de privacidad para tener más información.",
        ],
      },
      {
        p: [
          "El Titular informa al Usuario de que sus datos personales no serán cedidos a terceras organizaciones, con la salvedad de que dicha cesión de datos esté amparada en una obligación legal o cuando la prestación de un servicio implique la necesidad de una relación contractual con un encargado de tratamiento. En este último caso, solo se llevará a cabo la cesión de datos al tercero cuando el Titular disponga del consentimiento expreso del Usuario.",
        ],
      },
      {
        p: [
          "Sin embargo, en algunos casos se pueden realizar colaboraciones con otros profesionales, en esos casos, se requerirá consentimiento al Usuario informando sobre la identidad del colaborador y la finalidad de la colaboración. Siempre se realizará con los más estrictos estándares de seguridad.",
        ],
      },
      { h: "Contenido de otros sitios web" },
      {
        p: [
          "Las páginas de este sitio Web pueden incluir contenido incrustado (por ejemplo, vídeos, imágenes, artículos, etc.). El contenido incrustado de otras web se comporta exactamente de la misma manera que si hubiera visitado la otra web.",
        ],
      },
      {
        p: [
          "Estos sitios Web pueden recopilar datos sobre usted, utilizar cookies, incrustar un código de seguimiento adicional de terceros, y supervisar su interacción usando este código.",
        ],
      },
      { h: "Política de Cookies" },
      {
        p: [
          "Para que este sitio Web funcione correctamente necesita utilizar cookies, que es una información que se almacena en su navegador web.",
        ],
      },
      {
        p: [
          "Puede consultar toda la información relativa a la política de recogida y tratamiento de las cookies en la página de ",
          { a: "Política de Cookies", href: "/politica-de-cookies" },
          ".",
        ],
      },
      { h: "Legitimación para el tratamiento de datos" },
      { p: ["La base legal para el tratamiento de sus datos es:"] },
      { ul: [["El consentimiento del interesado."]] },
      { h: "Categorías de datos personales" },
      { p: ["Las categorías de datos personales que trata el Titular son:"] },
      {
        ul: [
          ["Datos identificativos."],
          ["No se tratan categorías de datos especialmente protegidos."],
        ],
      },
      { h: "Conservación de datos personales" },
      {
        p: [
          "Los datos personales proporcionados al Titular se conservarán hasta que solicite su supresión.",
        ],
      },
      { h: "Destinatarios de datos personales" },
      {
        ul: [
          [
            { b: "Mailchimp" },
            " The Rocket Science Group LLC d/b/a , con domicilio en EEUU.  Más información en: ",
            {
              a: "https://mailchimp.com",
              href: "https://mailchimp.com/legal/privacy/",
            },
            "  The Rocket Science Group LLC d/b/a trata los datos con la finalidad de prestar sus servicios de email marketing al Titular.",
          ],
          [
            { b: "Google Analytics" },
            ' es un servicio de analítica web prestado por Google, Inc., una compañía de Delaware cuya oficina principal está en 1600 Amphitheatre Parkway, Mountain View (California), CA 94043, Estados Unidos ("Google").  Google Analytics utiliza "cookies", que son archivos de texto ubicados en tu ordenador, para ayudar al Titular a analizar el uso que hacen los Usuarios del sitio Web. La información que genera la cookie acerca del uso del sitio Web (incluyendo la dirección IP) será directamente transmitida y archivada por Google en los servidores de Estados Unidos.  Más información en: ',
            {
              a: "https://analytics.google.com",
              href: "https://policies.google.com/privacy?hl=es-ES",
            },
          ],
        ],
      },
      {
        p: [
          "Puede consultar como Google gestiona la privacidad en lo que respecta al uso de las cookies y otra información en la página de Política de privacidad de Google: ",
          {
            a: "https://policies.google.com/privacy?hl=es",
            href: "https://policies.google.com/privacy?hl=es",
          },
        ],
      },
      {
        p: [
          "También puede ver una lista de los tipos de cookies que utiliza Google y sus colaboradores y toda la información relativa al uso que hacen de las cookies publicitarias en:",
        ],
      },
      {
        ul: [
          [
            {
              a: "Tipos de cookies que utiliza Google",
              href: "https://policies.google.com/technologies/types?hl=es",
            },
          ],
          [
            {
              a: "Cómo utiliza Google las cookies en publicidad",
              href: "https://policies.google.com/technologies/ads?hl=es",
            },
            ".",
          ],
        ],
      },
      { h: "Navegación Web" },
      {
        p: [
          "Al navegar por el Sitio Web se pueden recoger datos no identificativos, que pueden incluir, la dirección IP, geolocalización, un registro de cómo se utilizan los servicios y sitios, hábitos de navegación y otros datos que no pueden ser utilizados para identificarle.",
        ],
      },
      {
        p: [
          "El sitio Web utiliza los siguientes servicios de análisis de terceros:",
        ],
      },
      { ul: [["Google Analytics."]] },
      {
        p: [
          "El Titular utiliza la información obtenida para obtener datos estadísticos, analizar tendencias, administrar el sitio, estudiar patrones de navegación y para recopilar información demográfica.",
        ],
      },
      {
        p: [
          "El Titular no se hace responsable del tratamiento de los datos personales que realicen las páginas web a las que pueda acceder a través de los distintos enlaces que contiene el Sitio Web.",
        ],
      },
      { h: "Exactitud y veracidad de los datos personales" },
      {
        p: [
          "Usted se compromete a que los datos facilitados al Titular sean correctos, completos, exactos y vigentes, así como a mantenerlos debidamente actualizados.",
        ],
      },
      {
        p: [
          "Como Usuario del Sitio Web es el único responsable de la veracidad y corrección de los datos remitidos al Sitio Web exonerando al Titular de cualquier responsabilidad al respecto.",
        ],
      },
      { h: "Aceptación y consentimiento" },
      {
        p: [
          "Como Usuario del Sitio Web declara haber sido informado de las condiciones sobre protección de datos de carácter personal, acepta y consiente el tratamiento de los mismos por parte del Titular en la forma y para las finalidades indicadas en esta Política de Privacidad.",
        ],
      },
      {
        p: [
          "Para contactar con el Titular, suscribirse a un boletín o realizar comentarios en este sitio Web tiene que aceptar la presente Política de Privacidad.",
        ],
      },
      { h: "Cambios en la Política de Privacidad" },
      {
        p: [
          "El Titular se reserva el derecho a modificar la presente Política de Privacidad para adaptarla a novedades legislativas o jurisprudenciales, así como a prácticas de la industria.",
        ],
      },
      {
        p: [
          "Estas políticas estarán vigentes hasta que sean modificadas por otras debidamente publicadas.",
        ],
      },
    ],
  },
  "politica-de-cookies": {
    slug: "politica-de-cookies",
    href: ROUTES.cookies,
    title: "Política de Cookies",
    description:
      "Qué cookies usa el sitio de Mujeres x Más, para qué sirven y cómo configurarlas en tu navegador.",
    updated: "2022-08-16",
    blocks: [
      { h: "¿Qué son las cookies?" },
      {
        p: [
          'En inglés, el término "cookie" significa galleta, pero en el ámbito de la navegación web, una "cookie" es algo completamente distinto. Cuando accede a nuestro Sitio Web, en el navegador de su dispositivo se almacena una pequeña cantidad de texto que se denomina "cookie". Este texto contiene información variada sobre su navegación, hábitos, preferencias, personalizaciones de contenidos, etc...',
        ],
      },
      {
        p: [
          'Existen otras tecnologías que funcionan de manera similar y que también se usan para recopilar datos sobre tu actividad de navegación. Llamaremos "cookies" a todas estas tecnologías en su conjunto.',
        ],
      },
      {
        p: [
          "Los usos concretos que hacemos de estas tecnologías se describen en el presente documento.",
        ],
      },
      { h: "¿Para qué se utilizan las cookies en esta web?" },
      {
        p: [
          "Las cookies son una parte esencial de cómo funciona el Sitio Web. El objetivo principal de nuestras cookies es mejorar su experiencia en la navegación. Por ejemplo, para recordar sus preferencias (idioma, país, etc.) durante la navegación y en futuras visitas. La información recogida en las cookies nos permite además mejorar la web, adaptarla a sus intereses como usuario, acelerar las búsquedas que realice, etc..",
        ],
      },
      {
        p: [
          "En determinados casos, si hemos obtenido su previo consentimiento informado, podremos utilizar cookies para otros usos, como por ejemplo para obtener información que nos permita mostrarle publicidad basada en el análisis de sus hábitos de navegación.",
        ],
      },
      { h: "¿Para qué NO se utilizan las cookies en esta web?" },
      {
        p: [
          "En las cookies que utilizamos no se almacena información sensible de identificación personal como su nombre, dirección, tu contraseña, etc...",
        ],
      },
      { h: "¿Quién utiliza la información almacenada en las cookies?" },
      {
        p: [
          'La información almacenada en las cookies de nuestro Sitio Web es utilizada exclusivamente por nosotros, a excepción de aquellas identificadas más adelante como "cookie de terceros", que son utilizadas y gestionadas por entidades externas que nos proporcionan servicios que mejoran la experiencia del usuario. Por ejemplo las estadísticas que se recogen sobre el número de visitas, el contenido que más gusta, etc... lo suele gestionar Google Analytics.',
        ],
      },
      { h: "¿Cómo puede evitar el uso de cookies en este Sitio Web?" },
      {
        p: [
          "Si prefiere evitar el uso de las cookies, puede RECHAZAR su uso o puede CONFIGURAR las que quiere evitar y las que permite utilizar (en este documento le damos información ampliada al respecto de cada tipo de cookie, su finalidad, destinatario, temporalidad, etc... ).",
        ],
      },
      {
        p: [
          "Si las ha aceptado, no volveremos a preguntarle a menos que borre las cookies en su dispositivo según se indica en el apartado siguiente. Si quiere revocar el consentimiento tendrá que eliminar las cookies y volver a configurarlas.",
        ],
      },
      { h: "¿Cómo deshabilito y elimino la utilización de cookies?" },
      {
        p: [
          "Para restringir, bloquear o borrar las cookies de este Sitio Web (y las usada por terceros) puede hacerlo, en cualquier momento, modificando la configuración de su navegador. Tenga en cuenta que esta configuración es diferente en cada navegador.",
        ],
      },
      {
        p: [
          "En los siguientes enlaces encontrará instrucciones para habilitar o deshabilitar las cookies en los navegadores más comunes.",
        ],
      },
      {
        ul: [
          [
            {
              a: "Firefox",
              href: "http://support.mozilla.org/es/kb/habilitar-y-deshabilitar-cookies-que-los-sitios-we",
            },
          ],
          [
            {
              a: "Google Chrome",
              href: "https://support.google.com/chrome/answer/95647?hl=es",
            },
          ],
          [
            {
              a: "Internet Explorer",
              href: 'https://support.microsoft.com/es-es/help/17442/windows-internet-explorer-delete-manage-cookies#ie="ie-10',
            },
          ],
          [
            {
              a: "Microsoft Edge",
              href: "https://support.microsoft.com/es-es/help/4468242/microsoft-edge-browsing-data-and-privacy",
            },
          ],
          [
            {
              a: "Safari",
              href: "http://support.apple.com/kb/HT1677?viewlocale=es_ES",
            },
          ],
        ],
      },
      { h: "¿Qué tipos de cookies se utilizan en esta página web?" },
      {
        p: [
          "Cada página web utiliza sus propias cookies. En nuestra web utilizamos las que se indican a continuación:",
        ],
      },
      { p: [{ b: "SEGÚN LA ENTIDAD QUE LO GESTIONA" }] },
      { p: [{ b: "Cookies propias:" }] },
      {
        p: [
          "Son aquellas que se envían al equipo terminal del Usuario desde un equipo o dominio gestionado por el propio editor y desde el que se presta el servicio solicitado por el Usuario.",
        ],
      },
      { p: [{ b: "Cookies de terceros:" }] },
      {
        p: [
          "Son aquellas que se envían al equipo terminal del Usuario desde un equipo o dominio que no es gestionado por el editor, sino por otra entidad que trata los datos obtenidos través de las cookies.",
        ],
      },
      {
        p: [
          "En el caso de que las cookies sean servidas desde un equipo o dominio gestionado por el propio editor, pero la información que se recoja mediante estas sea gestionada por un tercero, no pueden ser consideradas como cookies propias si el tercero las utiliza para sus propias finalidades (por ejemplo, la mejora de los servicios que presta o la prestación de servicios de carácter publicitario a favor de otras entidades).",
        ],
      },
      { p: [{ b: "SEGÚN SU FINALIDAD" }] },
      { p: [{ b: "Cookies técnicas:" }] },
      {
        p: [
          "Son aquellas necesarias para la navegación y el buen funcionamiento de nuestro Sitio Web, como por ejemplo, controlar el tráfico y la comunicación de datos, identificar la sesión, acceder a partes de acceso restringido, realizar la solicitud de inscripción o participación en un evento, contar visitas a efectos de la facturación de licencias del software con el que funciona el servicio del Sitio Web, utilizar elementos de seguridad durante la navegación, almacenar contenidos para la difusión de vídeos o sonido, habilitar contenidos dinámicos (por ejemplo, animación de carga de un texto o imagen) o compartir contenidos a través de redes sociales.",
        ],
      },
      { p: [{ b: "Cookies de análisis:" }] },
      {
        p: [
          "Permiten cuantificar el número de usuarios y así realizar la medición y análisis estadístico de la utilización que hacen los usuarios del Sitio Web.",
        ],
      },
      { p: [{ b: "Cookies de preferencias o personalización:" }] },
      {
        p: [
          "Son aquellas que permiten recordar información para que el Usuario acceda al servicio con determinadas características que pueden diferenciar su experiencia de la de otros usuarios, como, por ejemplo, el idioma, el número de resultados a mostrar cuando el Usuario realiza una búsqueda, el aspecto o contenido del servicio en función del tipo de navegador a través del cual el Usuario accede al servicio o de la región desde la que accede al servicio, etc.",
        ],
      },
      { p: [{ b: "SEGÚN EL PLAZO DE TIEMPO QUE PERMANECEN ACTIVADAS" }] },
      { p: [{ b: "Cookies de sesión:" }] },
      {
        p: [
          "Son aquellas diseñadas para recabar y almacenar datos mientras el Usuario accede a una página web.",
        ],
      },
      {
        p: [
          "Se suelen emplear para almacenar información que solo interesa conservar para la prestación del servicio solicitado por el Usuario en una sola ocasión (por ejemplo, una lista de productos adquiridos) y desaparecen al terminar la sesión.",
        ],
      },
      { p: [{ b: "Cookies persistentes:" }] },
      {
        p: [
          "Son aquellas en las que los datos siguen almacenados en el terminal y pueden ser accedidos y tratados durante un periodo definido por el responsable de la cookie, y que puede ir de unos minutos a varios años. A este respecto debe valorarse específicamente si es necesaria la utilización de cookies persistentes, puesto que los riesgos para la privacidad podrían reducirse mediante la utilización de cookies de sesión. En todo caso, cuando se instalen cookies persistentes, se recomienda reducir al mínimo necesario su duración temporal atendiendo a la finalidad de su uso. A estos efectos, el Dictamen 4/2012 del GT29 indicó que para que una cookie pueda estar exenta del deber de consentimiento informado, su caducidad debe estar relacionada con su finalidad. Debido a ello, es mucho más probable que se consideren como exceptuadas las cookies de sesión que las persistentes.",
        ],
      },
      { p: [{ b: "Detalle de cookies utilizadas en esta web:" }] },
    ],
  },
  "proteccion-de-datos-personales": {
    slug: "proteccion-de-datos-personales",
    href: ROUTES.datosPersonales,
    title: "Protección de datos personales",
    description:
      "Tus derechos sobre tus datos personales según la Ley 25.326 de Protección de Datos Personales.",
    updated: "2020-05-06",
    blocks: [
      {
        p: [
          "El/la titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley Nº 25.326.",
        ],
      },
      {
        p: [
          "La DIRECCION NACIONAL DE PROTECCION DE DATOS PERSONALES, Órgano de Control de la Ley Nº 25.326, tiene la atribución de atender las denuncias y reclamos que se interpongan con relación al incumplimiento de las normas sobre protección de datos personales.",
        ],
      },
    ],
  },
} satisfies Record<LegalPage["slug"], LegalPage>;

// Orden en el footer y en los links entre páginas legales
export const LEGAL_LINKS = [
  LEGAL_PAGES["aviso-legal"],
  LEGAL_PAGES["politica-de-privacidad"],
  LEGAL_PAGES["politica-de-cookies"],
  LEGAL_PAGES["proteccion-de-datos-personales"],
];
