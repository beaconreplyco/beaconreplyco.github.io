/* BeaconReply Colombia — motor compartido (JS de navegador, sin red).
 * - Cálculo de la calculadora de retorno + supuestos iniciales por sector (estimaciones editables)
 * - Guiones de simulación por sector colombiano para /demo/
 * Alcance: negocios de servicios. Solo datos de contacto y agenda — sin información de salud.
 */
(function (root) {
  "use strict";

  var industryPresets = {
    hotel:      { leads: 80,  missedPct: 30, jobValue: 450000,  closeRate: 35, recovery: 40 },
    law:        { leads: 40,  missedPct: 30, jobValue: 1200000, closeRate: 25, recovery: 40 },
    auto:       { leads: 90,  missedPct: 30, jobValue: 400000,  closeRate: 40, recovery: 40 },
    realestate: { leads: 60,  missedPct: 30, jobValue: 2500000, closeRate: 15, recovery: 40 },
    estetica:   { leads: 100, missedPct: 25, jobValue: 250000,  closeRate: 45, recovery: 40 },
    vet:        { leads: 120, missedPct: 25, jobValue: 120000,  closeRate: 50, recovery: 40 },
    tecnico:    { leads: 60,  missedPct: 35, jobValue: 350000,  closeRate: 35, recovery: 40 },
    restaurant: { leads: 120, missedPct: 25, jobValue: 75000,   closeRate: 60, recovery: 40 }
  };

  function num(v) { var n = Number(v); return Number.isFinite(n) ? n : 0; }

  function computeRoi(i) {
    var leads = Math.max(0, num(i.leads));
    var missed = leads * Math.min(100, Math.max(0, num(i.missedPct))) / 100;
    var slipping = missed * (num(i.closeRate) / 100) * num(i.jobValue);
    var recoverable = slipping * (num(i.recovery) / 100);
    var plan = num(i.plan);
    return { missed: missed, slipping: slipping, recoverable: recoverable, net: recoverable - plan, roi: plan > 0 ? recoverable / plan : 0 };
  }
  function formatMoney(n) { return "$" + Math.round(num(n)).toLocaleString("es-CO") + " COP"; }
  function formatCount(n) { return num(n).toLocaleString("es-CO", { maximumFractionDigits: 1 }); }
  function formatRoi(n) { return num(n).toLocaleString("es-CO", { maximumFractionDigits: 1 }) + "×"; }

  /* Cada escenario es una conversación guionizada:
     steps: {t: segundos desde el primer mensaje, kind: "missed"|"biz"|"lead"|"qualify"|"booked", text}
     "missed" = mensaje entrante sin respuesta humana (fuera de horario o equipo ocupado). */
  var industries = [
    {
      id: "hotel", icon: "🏨", label: "Hotel Boutique",
      business: "Hotel Casa del Parque", city: "Santa Marta", owner: "Carolina Mejía",
      scenarios: [
        { id: "hotel-puente", channel: "WhatsApp", title: "Reserva para el puente festivo", when: "Viernes, 10:12 p. m.", caller: "Laura Gómez", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Laura Gómez · recepción cerrada" },
            { t: 6, kind: "biz", text: "¡Hola, Laura! Gracias por escribir a Hotel Casa del Parque 😊 Con gusto le ayudo con su reserva. ¿Para qué fechas la busca y cuántas personas serían?" },
            { t: 70, kind: "lead", text: "Hola, ¿tienen habitación para el próximo puente? Del viernes 15 al domingo 17, somos 2 adultos." },
            { t: 75, kind: "biz", text: "¡Perfecto! Para el viernes 15 al domingo 17 (2 noches, 2 adultos) tenemos disponible la habitación Deluxe con desayuno incluido. ¿Desea que dejemos la solicitud de reserva a su nombre?" },
            { t: 140, kind: "lead", text: "Sí, por favor. ¿El desayuno es hasta qué hora?" },
            { t: 144, kind: "qualify" },
            { t: 146, kind: "biz", text: "El desayuno se sirve de 7:00 a 10:00 a. m. Listo, Laura: dejé su solicitud de reserva para la habitación Deluxe, del viernes 15 al domingo 17, a su nombre. Nuestro equipo se la confirma mañana temprano por este mismo chat. ¡Gracias por elegirnos!" },
            { t: 148, kind: "booked" }
          ],
          qualification: { service: "Habitación Deluxe con desayuno · 2 noches", location: "Santa Marta", urgency: "Media", urgencyClass: "normal", timeline: "Vie 15 → Dom 17", score: 90, intent: "Reservar" },
          booking: { title: "✅ Solicitud de reserva lista", slot: "Vie 15 → Dom 17 · 2 adultos", job: "Habitación Deluxe con desayuno" } },
        { id: "hotel-web", channel: "Chat web", title: "Consulta desde la página web", when: "Domingo, 8:40 p. m.", caller: "Andrés Pardo", phone: "Chat web",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje en el chat de la web de Andrés Pardo · domingo en la noche" },
            { t: 5, kind: "biz", text: "¡Buenas noches! Bienvenido a Hotel Casa del Parque. ¿En qué le podemos ayudar?" },
            { t: 55, kind: "lead", text: "Buenas, quiero saber tarifas para 4 personas, una familia, del 20 al 23 de enero." },
            { t: 60, kind: "biz", text: "¡Con gusto, Andrés! Para 4 personas del 20 al 23 de enero (3 noches) tenemos la suite familiar. ¿Desea que le enviemos la tarifa y dejemos la solicitud de reserva?" },
            { t: 120, kind: "lead", text: "Sí, y ¿aceptan mascotas?" },
            { t: 124, kind: "qualify" },
            { t: 126, kind: "biz", text: "Sí, aceptamos mascotas pequeñas con aviso previo. Dejé su solicitud para la suite familiar del 20 al 23 de enero, 4 personas. El equipo le envía la tarifa y la confirmación mañana en la mañana. ¿A qué correo prefiere recibirla?" },
            { t: 128, kind: "booked" }
          ],
          qualification: { service: "Suite familiar · 3 noches · 4 personas", location: "Página web", urgency: "Normal", urgencyClass: "normal", timeline: "20 → 23 de enero", score: 84, intent: "Consultar tarifa y reservar" },
          booking: { title: "✅ Solicitud de reserva lista", slot: "20 → 23 de enero · 4 personas", job: "Suite familiar" } }
      ]
    },
    {
      id: "law", icon: "⚖️", label: "Firma de Abogados",
      business: "Vargas & Asociados Abogados", city: "Bogotá", owner: "Dra. Natalia Vargas",
      scenarios: [
        { id: "law-laboral", channel: "WhatsApp", title: "Consulta laboral nueva", when: "Martes, 7:35 p. m.", caller: "Camilo Rincón", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Camilo Rincón · oficina cerrada" },
            { t: 7, kind: "biz", text: "Buenas noches, Camilo. Gracias por contactar a Vargas & Asociados Abogados. Para agendar su asesoría, ¿nos cuenta en qué área necesita ayuda? (laboral, familia, comercial, civil…). No es necesario que nos cuente detalles del caso por este medio." },
            { t: 80, kind: "lead", text: "Buenas noches, necesito asesoría laboral." },
            { t: 84, kind: "biz", text: "Entendido, asesoría en derecho laboral. ¿Prefiere la asesoría virtual o presencial en nuestra oficina en Bogotá? Tenemos espacios el jueves a las 9:00 a. m. o el viernes a las 3:00 p. m." },
            { t: 150, kind: "lead", text: "Virtual, el jueves a las 9 está bien." },
            { t: 154, kind: "qualify" },
            { t: 156, kind: "biz", text: "Listo, Camilo: su asesoría laboral virtual quedó agendada para el jueves a las 9:00 a. m. La Dra. Vargas le enviará el enlace por este chat. Si necesita cambiar la hora, solo escríbanos." },
            { t: 158, kind: "booked" }
          ],
          qualification: { service: "Asesoría en derecho laboral", location: "Virtual · Bogotá", urgency: "Normal", urgencyClass: "normal", timeline: "Esta semana", score: 86, intent: "Agendar asesoría" },
          booking: { title: "✅ Asesoría agendada", slot: "Jueves 9:00 a. m. · virtual", job: "Asesoría laboral (virtual)" } },
        { id: "law-empresa", channel: "Chat web", title: "Empresa busca asesoría comercial", when: "Sábado, 11:20 a. m.", caller: "Juliana Torres", phone: "Chat web",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje en el chat de la web de Juliana Torres · sábado" },
            { t: 6, kind: "biz", text: "¡Hola! Gracias por escribir a Vargas & Asociados Abogados. ¿En qué área legal necesita asesoría?" },
            { t: 65, kind: "lead", text: "Hola, soy de una empresa y necesitamos revisar unos contratos comerciales. ¿Cuándo podrían atendernos?" },
            { t: 70, kind: "biz", text: "Con gusto, Juliana. Para derecho comercial podemos ofrecerle una reunión el lunes a las 10:00 a. m. o el martes a las 4:00 p. m. ¿Cuál le queda mejor?" },
            { t: 130, kind: "lead", text: "El lunes a las 10." },
            { t: 134, kind: "qualify" },
            { t: 136, kind: "biz", text: "Perfecto: reunión de asesoría comercial agendada para el lunes a las 10:00 a. m. Nuestro equipo le confirmará por correo. ¡Gracias por contactarnos!" },
            { t: 138, kind: "booked" }
          ],
          qualification: { service: "Derecho comercial · revisión de contratos", location: "Chat web · Bogotá", urgency: "Normal", urgencyClass: "normal", timeline: "Próxima semana", score: 82, intent: "Agendar reunión" },
          booking: { title: "✅ Reunión agendada", slot: "Lunes 10:00 a. m.", job: "Asesoría en derecho comercial" } }
      ]
    },
    {
      id: "auto", icon: "🚗", label: "Taller Automotriz",
      business: "Taller AutoServicio La 30", city: "Medellín", owner: "Jhonatan Pérez",
      scenarios: [
        { id: "auto-mantenimiento", channel: "WhatsApp", title: "Cotización de mantenimiento", when: "Jueves, 8:15 p. m.", caller: "Sebastián Mora", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Sebastián Mora · taller cerrado" },
            { t: 5, kind: "biz", text: "¡Hola, Sebastián! Gracias por escribir a Taller AutoServicio La 30 🔧 ¿Qué necesita para su vehículo? ¿Mantenimiento, revisión, latonería o repuestos?" },
            { t: 60, kind: "lead", text: "Quiero cotizar el mantenimiento de los 40.000 km. Es un Mazda 3 2019." },
            { t: 64, kind: "biz", text: "¡Listo! Mantenimiento de 40.000 km para Mazda 3 2019. ¿Le agendamos la revisión para el sábado a las 8:00 a. m. o el lunes a las 2:00 p. m.?" },
            { t: 125, kind: "lead", text: "El sábado a las 8 me sirve." },
            { t: 129, kind: "qualify" },
            { t: 131, kind: "biz", text: "Agendado, Sebastián: revisión y mantenimiento de 40.000 km para su Mazda 3, el sábado a las 8:00 a. m. Le enviaremos la cotización después de la revisión. ¡Lo esperamos!" },
            { t: 133, kind: "booked" }
          ],
          qualification: { service: "Mantenimiento 40.000 km · Mazda 3 2019", location: "Medellín", urgency: "Normal", urgencyClass: "normal", timeline: "Este fin de semana", score: 88, intent: "Cotizar y agendar" },
          booking: { title: "✅ Cita agendada", slot: "Sábado 8:00 a. m.", job: "Mantenimiento 40.000 km · Mazda 3 2019" } },
        { id: "auto-frenos", channel: "WhatsApp", title: "Frenos haciendo ruido", when: "Lunes, 7:05 a. m.", caller: "Diana Castro", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Diana Castro · el equipo aún no abre" },
            { t: 6, kind: "biz", text: "¡Buenos días, Diana! Gracias por escribir a Taller AutoServicio La 30. ¿Qué le está pasando al vehículo?" },
            { t: 50, kind: "lead", text: "Los frenos de mi Renault Logan están haciendo un ruido raro y hoy tengo que viajar." },
            { t: 54, kind: "biz", text: "Entendemos, Diana. Marcamos su caso como prioritario. ¿Puede traer el Logan hoy a las 9:30 a. m.? Le avisamos al técnico de turno." },
            { t: 95, kind: "lead", text: "Sí, allá estoy a las 9:30." },
            { t: 99, kind: "qualify" },
            { t: 101, kind: "biz", text: "Listo: revisión de frenos para su Renault Logan hoy a las 9:30 a. m. Por seguridad, si el pedal se siente muy suave, evite usarlo hasta la revisión. ¡Nos vemos pronto!" },
            { t: 103, kind: "booked" }
          ],
          qualification: { service: "Revisión de frenos · Renault Logan", location: "Medellín", urgency: "Alta", urgencyClass: "high", timeline: "Hoy", score: 93, intent: "Revisión urgente" },
          booking: { title: "✅ Cita prioritaria agendada", slot: "Hoy 9:30 a. m.", job: "Revisión de frenos · Renault Logan" } }
      ]
    },
    {
      id: "realestate", icon: "🏢", label: "Inmobiliaria",
      business: "Inmobiliaria Horizonte", city: "Barranquilla", owner: "Marcela Ospina",
      scenarios: [
        { id: "re-arriendo", channel: "WhatsApp", title: "Interesado en arriendo", when: "Miércoles, 9:25 p. m.", caller: "Felipe Suárez", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Felipe Suárez · oficina cerrada" },
            { t: 6, kind: "biz", text: "¡Hola, Felipe! Gracias por escribir a Inmobiliaria Horizonte 🏢 ¿Busca arriendo o compra?" },
            { t: 55, kind: "lead", text: "Arriendo. Vi un apartamento de 2 habitaciones en el norte. ¿Sigue disponible?" },
            { t: 60, kind: "biz", text: "Sí, el apartamento de 2 habitaciones en el norte sigue disponible para arriendo. ¿Le gustaría agendar una visita? Tenemos el sábado a las 10:00 a. m. o el domingo a las 4:00 p. m." },
            { t: 120, kind: "lead", text: "El sábado a las 10." },
            { t: 124, kind: "qualify" },
            { t: 126, kind: "biz", text: "¡Listo, Felipe! Visita agendada para el sábado a las 10:00 a. m. al apartamento de 2 habitaciones en el norte. Su asesora, Marcela, le confirmará el punto de encuentro por este chat." },
            { t: 128, kind: "booked" }
          ],
          qualification: { service: "Arriendo · apartamento 2 habitaciones", location: "Norte de Barranquilla", urgency: "Normal", urgencyClass: "normal", timeline: "Este fin de semana", score: 85, intent: "Agendar visita" },
          booking: { title: "✅ Visita agendada", slot: "Sábado 10:00 a. m.", job: "Visita · apartamento 2 habitaciones en arriendo" } },
        { id: "re-compra", channel: "Chat web", title: "Comprador desde la web", when: "Domingo, 3:10 p. m.", caller: "Paola Herrera", phone: "Chat web",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje en el chat de la web de Paola Herrera · domingo" },
            { t: 5, kind: "biz", text: "¡Hola! Bienvenida a Inmobiliaria Horizonte. ¿Está buscando comprar o arrendar?" },
            { t: 60, kind: "lead", text: "Comprar. Busco casa de 3 habitaciones, presupuesto hasta cierto monto, en zona residencial." },
            { t: 65, kind: "biz", text: "¡Con gusto, Paola! Tenemos opciones de casas de 3 habitaciones en zona residencial. ¿Le agendamos una cita con un asesor el lunes a las 11:00 a. m. o el martes a las 5:00 p. m. para mostrarle las opciones?" },
            { t: 125, kind: "lead", text: "El martes a las 5, virtual si se puede." },
            { t: 129, kind: "qualify" },
            { t: 131, kind: "biz", text: "Perfecto: cita virtual con un asesor el martes a las 5:00 p. m. para ver casas de 3 habitaciones. Le enviaremos el enlace por correo. ¡Gracias!" },
            { t: 133, kind: "booked" }
          ],
          qualification: { service: "Compra · casa 3 habitaciones", location: "Zona residencial · Barranquilla", urgency: "Normal", urgencyClass: "normal", timeline: "Próxima semana", score: 80, intent: "Ver opciones" },
          booking: { title: "✅ Cita agendada", slot: "Martes 5:00 p. m. · virtual", job: "Asesoría de compra · casa 3 habitaciones" } }
      ]
    },
    {
      id: "local", icon: "🛠️", label: "Servicios Locales",
      business: "ClimaCaribe Aire Acondicionado", city: "Valledupar", owner: "Luis Fernando Díaz",
      scenarios: [
        { id: "local-aire", channel: "WhatsApp", title: "Mantenimiento de aire acondicionado", when: "Martes, 9:50 p. m.", caller: "Mónica Álvarez", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Mónica Álvarez · fuera de horario" },
            { t: 6, kind: "biz", text: "¡Hola, Mónica! Gracias por escribir a ClimaCaribe Aire Acondicionado ❄️ ¿Qué servicio necesita: mantenimiento, instalación o reparación?" },
            { t: 60, kind: "lead", text: "Mantenimiento de dos aires tipo mini split en el barrio Novalito." },
            { t: 64, kind: "biz", text: "¡Con gusto! Mantenimiento de 2 mini split en Novalito. ¿Le agendamos la visita técnica el jueves a las 9:00 a. m. o el viernes a las 2:00 p. m.?" },
            { t: 120, kind: "lead", text: "El jueves a las 9." },
            { t: 124, kind: "qualify" },
            { t: 126, kind: "biz", text: "Agendado, Mónica: visita técnica para mantenimiento de 2 mini split en Novalito, el jueves a las 9:00 a. m. El técnico le escribe antes de llegar. ¡Gracias!" },
            { t: 128, kind: "booked" }
          ],
          qualification: { service: "Mantenimiento de 2 mini split", location: "Barrio Novalito, Valledupar", urgency: "Normal", urgencyClass: "normal", timeline: "Esta semana", score: 87, intent: "Agendar visita técnica" },
          booking: { title: "✅ Visita técnica agendada", slot: "Jueves 9:00 a. m.", job: "Mantenimiento de 2 mini split · Novalito" } },
        { id: "local-urgente", channel: "WhatsApp", title: "Aire que dejó de enfriar", when: "Sábado, 1:30 p. m.", caller: "Jorge Villalobos", phone: "WhatsApp",
          steps: [
            { t: 0, kind: "missed", text: "Mensaje de WhatsApp de Jorge Villalobos · equipo en otra visita" },
            { t: 5, kind: "biz", text: "¡Buenas tardes, Jorge! Gracias por escribir a ClimaCaribe Aire Acondicionado. ¿En qué le ayudamos?" },
            { t: 45, kind: "lead", text: "El aire de la oficina dejó de enfriar y el lunes llegan clientes. ¿Pueden venir pronto?" },
            { t: 49, kind: "biz", text: "Entendemos, Jorge. Marcamos su solicitud como prioritaria. ¿Le sirve una visita técnica mañana domingo a las 8:00 a. m.?" },
            { t: 90, kind: "lead", text: "Sí, mañana a las 8 está bien." },
            { t: 94, kind: "qualify" },
            { t: 96, kind: "biz", text: "Listo: visita técnica prioritaria mañana domingo a las 8:00 a. m. para revisar el aire de su oficina. Nuestro técnico le confirmará por este chat." },
            { t: 98, kind: "booked" }
          ],
          qualification: { service: "Reparación · aire no enfría", location: "Oficina · Valledupar", urgency: "Alta", urgencyClass: "high", timeline: "Antes del lunes", score: 94, intent: "Reparación prioritaria" },
          booking: { title: "✅ Visita prioritaria agendada", slot: "Domingo 8:00 a. m.", job: "Revisión · aire de oficina no enfría" } }
      ]
    }
  ];

  root.BeaconLead = {
    industryPresets: industryPresets,
    industries: industries,
    computeRoi: computeRoi,
    formatMoney: formatMoney,
    formatCount: formatCount,
    formatRoi: formatRoi
  };
})(window);
