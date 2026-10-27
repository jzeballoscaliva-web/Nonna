export interface TermsSection {
  number: number;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  subsection?: {
    title: string;
    bullets: string[];
  };
}

export const TERMS_AND_CONDITIONS_SECTIONS: TermsSection[] = [
  {
    number: 1,
    title: '1. Aceptación de los términos',
    paragraphs: [
      'Al crear una cuenta o usar NONA, aceptás estos Términos y Condiciones y la Política de Privacidad. Si no estás de acuerdo, no uses la app.',
    ],
  },
  {
    number: 2,
    title: '2. Qué es NONA',
    paragraphs: [
      'NONA te ayuda a llevar el control de lo que tenés en la heladera. Podés cargar alimentos de forma manual, por foto, por audio o con un sensor compatible. A cambio, la app te avisa cuando algo está por vencerse o descomponerse, te sugiere recetas con lo que tenés y te muestra estadísticas personales (alimentos salvados, ahorro estimado, impacto ambiental). Podemos agregar, cambiar o quitar funciones en cualquier momento.',
    ],
  },
  {
    number: 3,
    title: '3. Cuenta y elegibilidad',
    bullets: [
      'Tenés que ser mayor de 14 años. Si sos menor de 18, necesitás la autorización de tu madre, padre o tutor.',
      'Los datos que cargues al registrarte tienen que ser verdaderos y estar actualizados.',
      'Sos responsable de tu contraseña y de lo que pase en tu cuenta. Avisanos si sospechás un uso no autorizado.',
      'Cada persona puede tener una sola cuenta.',
    ],
  },
  {
    number: 4,
    title: '4. Uso permitido',
    paragraphs: ['Podés usar NONA para fines personales y no comerciales. No está permitido:'],
    bullets: [
      'usarla para actividades ilegales o fraudulentas;',
      'intentar acceder sin autorización a cuentas, sistemas o datos de otras personas;',
      'copiar, descompilar o hacer ingeniería inversa de la app;',
      'extraer datos de forma automatizada (scraping);',
      'subir contenido ilegal, ofensivo o que infrinja derechos de terceros;',
      'interferir con el funcionamiento de la app, del bot o del sensor.',
    ],
  },
  {
    number: 5,
    title: '5. Recetas, vencimientos y alertas',
    paragraphs: ['NONA es una ayuda para organizarte, no una autoridad en seguridad alimentaria.'],
    bullets: [
      'Las alertas se calculan con fechas que cargás vos, con estimaciones y, si usás el sensor, con lecturas que pueden ser imprecisas. El sensor es un accesorio complementario, no un instrumento de medición certificado.',
      'Que NONA no te avise no significa que un alimento esté en buen estado, y que te avise no significa que esté en mal estado. Antes de consumirlo, revisá su aspecto, olor y envase, y seguí las indicaciones del fabricante.',
      'Las recetas son orientativas. Verificá ingredientes, cocción y conservación.',
      'Las preferencias y restricciones que indiques (vegetariano, sin gluten, sin lactosa, apto embarazadas, diabetes, etc.) se usan para filtrar sugerencias, pero NONA no garantiza que una receta o un producto sea apto para tu situación. Leé siempre las etiquetas y, ante alergias, intolerancias o condiciones de salud, consultá a un profesional.',
      'NONA no reemplaza el consejo médico ni nutricional.',
    ],
  },
  {
    number: 6,
    title: '6. Tu contenido',
    paragraphs: [
      'Por "contenido" entendemos lo que cargás en NONA: productos, fotos, audios y preguntas al bot.',
    ],
    bullets: [
      'Seguís siendo titular de tu contenido.',
      'Nos das una licencia limitada y no exclusiva para almacenarlo, procesarlo y mostrártelo, solo para prestarte el servicio (por ejemplo, reconocer alimentos en una foto, transcribir un audio o armar tus alertas).',
      'Declarás que tenés derecho a subirlo. No subas fotos o audios con otras personas ni datos de terceros.',
      'Podés borrar tu contenido cuando quieras desde la app.',
    ],
  },
  {
    number: 7,
    title: '7. Datos personales y programa de datos anónimos',
    paragraphs: [
      'Tratamos tus datos según nuestra Política de Privacidad [link] y la Ley 25.326 de Protección de Datos Personales de Argentina. Podés pedir el acceso, la rectificación o la eliminación de tus datos escribiendo a [email de contacto]. La Agencia de Acceso a la Información Pública es el órgano de control de esa ley.',
      'Podemos recopilar: datos de tu cuenta, preferencias alimentarias y restricciones, hábitos de compra, el contenido de tu heladera, fotos y audios, y datos básicos del dispositivo.',
      'Algunas preferencias (por ejemplo, diabetes o aptitud para embarazadas) pueden revelar datos de salud, que son datos sensibles. Los usamos solo con tu consentimiento expreso y únicamente para adaptar recetas y avisos.',
    ],
    subsection: {
      title: 'Programa opcional "¿Querés ayudar a que NONA sea gratis?"',
      bullets: [
        'Si aceptás, usamos datos agregados y anonimizados (por ejemplo, qué categorías de alimentos se vencen más) para generar estadísticas que vendemos a marcas y empresas. Así se financia NONA y por eso puede ser gratis. Estos datos pueden incluir tus hábitos de compra y los alimentos que cargás, siempre sin tu nombre ni otros datos que te identifiquen. [Completar: cómo se anonimizan los datos.]',
        'No vendemos datos que te identifiquen.',
        'Es voluntario: no aceptarlo no limita ninguna función de la app.',
        'Podés revocar tu consentimiento cuando quieras desde Configuración. Desde ese momento dejamos de incluir tus datos en nuevas estadísticas.',
      ],
    },
  },
  {
    number: 8,
    title: '8. Propiedad intelectual',
    paragraphs: [
      'El nombre NONA, el logo, el diseño, el código, los textos y las bases de datos de la app pertenecen a [titular] o a quienes nos los licencian. Te damos una licencia limitada, no exclusiva, revocable e intransferible para usar la app según estos términos. Las fotos de las recetas pertenecen a sus titulares y se usan con licencia o permiso [completar fuentes].',
    ],
  },
  {
    number: 9,
    title: '9. Servicios de terceros y bot',
    paragraphs: [
      'NONA puede apoyarse en servicios de terceros (reconocimiento de imágenes, transcripción de audio, almacenamiento en la nube, tienda de aplicaciones), que tienen sus propios términos.',
      'Las respuestas del bot se generan automáticamente y pueden tener errores. No son consejo profesional. Si se mencionan marcas o productos, no significa que los respaldemos.',
    ],
  },
  {
    number: 10,
    title: '10. Limitación de responsabilidad',
    paragraphs: [
      'NONA se ofrece "tal cual" y según disponibilidad, sin garantía de funcionamiento ininterrumpido ni libre de errores. En la medida que la ley lo permita, [titular] no responde por daños derivados de consumir o descartar alimentos a partir de avisos o recetas, de fallas del sensor, de pérdida de datos o de caídas del servicio. Nada de esto limita los derechos que te reconoce la Ley 24.240 de Defensa del Consumidor.',
    ],
  },
  {
    number: 11,
    title: '11. Suspensión y baja',
    paragraphs: [
      'Podemos suspender o cerrar una cuenta si se incumplen estos términos. Vos podés darte de baja desde la app. Al hacerlo, eliminamos tus datos personales, salvo los que debamos conservar por ley. Los datos ya anonimizados y agregados pueden conservarse.',
    ],
  },
  {
    number: 12,
    title: '12. Cambios en los términos',
    paragraphs: [
      'Podemos modificar estos términos. Te avisaremos por la app o por email con [15] días de anticipación. Si seguís usando NONA después de ese plazo, entendemos que aceptás los cambios; si no, podés darte de baja.',
    ],
  },
  {
    number: 13,
    title: '13. Ley aplicable y jurisdicción',
    paragraphs: [
      'Estos términos se rigen por las leyes de la República Argentina. Para cualquier conflicto serán competentes los tribunales de [ciudad], sin perjuicio de los derechos que la normativa de defensa del consumidor te otorgue para litigar en tu domicilio.',
    ],
  },
];
