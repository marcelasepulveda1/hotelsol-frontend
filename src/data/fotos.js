// Fotografías reales con licencia libre (Wikimedia Commons).
// Se muestran citando a su autor y su licencia en la página /creditos, como exigen las licencias Creative Commons.
const COMMONS = 'https://commons.wikimedia.org/wiki/';
const foto = (archivo, ancho = 1280) => `${COMMONS}Special:FilePath/${encodeURIComponent(archivo)}?width=${ancho}`;

const credito = (archivo, titulo, autor, licencia) => ({
  archivo, titulo, autor, licencia,
  url: foto(archivo),
  miniatura: foto(archivo, 640),
  fuente: `${COMMONS}File:${encodeURIComponent(archivo)}`,
});

export const PORTADA = credito('“La_Portada”_in_Antofagasta_(pzidar_paranal_lv-6).jpg',
  'Costa de Antofagasta', 'P. Zidar / ESO', 'CC BY 4.0');

export const DESTINOS = [
  { nombre: 'Bahía Inglesa', region: 'Región de Atacama',
    texto: 'Arena blanca y aguas turquesa: una de las playas más lindas de Chile.',
    ...credito('Bahía_Inglesa_from_Las_Machas_beach_(20892756734).jpg', 'Bahía Inglesa desde playa Las Machas', 'Sports Cars Fan', 'CC BY 2.0') },
  { nombre: 'La Portada', region: 'Antofagasta',
    texto: 'Arco natural de 43 metros sobre el Pacífico, monumento natural de Chile.',
    ...credito('Monumento_Nacional_La_Portada,_Antofagasta-Chile.JPG', 'Monumento Natural La Portada', 'G.vera', 'CC BY-SA 3.0') },
  { nombre: 'Playa Cavancha', region: 'Iquique',
    texto: 'Playa urbana con palmeras, buen clima todo el año y surf a pasos del centro.',
    ...credito('Playa_Cavancha,_Iquique..jpg', 'Playa Cavancha, Iquique', 'Paodurang', 'CC BY-SA 3.0') },
  { nombre: 'Pan de Azúcar', region: 'Parque Nacional, Atacama',
    texto: 'Donde el desierto llega al mar: playas vírgenes, pingüinos de Humboldt y cielos limpios.',
    ...credito('Playa_Blanca,_Parque_Pan_de_Azucar.Atacama.JPG_17-feb-2018.jpg', 'Playa Blanca, Parque Pan de Azúcar', 'Rodolfo Andrés Sánchez S.', 'CC BY-SA 4.0') },
];

// Una foto por tipo de habitación (categoría)
export const FOTOS_HABITACION = {
  Single: credito('Bed_at_Hotel_Esplanade_in_Stockholm_in_the_evening.jpg', 'Habitación Single', 'JIP', 'CC BY-SA 4.0'),
  Doble: credito('Hotel_Lutetia_Paris_Room_419.jpg', 'Habitación Doble', 'Gary Bembridge', 'CC BY 2.0'),
  'Doble Twin': credito('Deluxe_Room_-_Twin_beds.jpg', 'Habitación Doble Twin', 'Holidayinnklg', 'CC BY-SA 3.0'),
  Superior: credito('Abraj_Suites_Hotel_suite_bedroom,_Doha.jpg', 'Habitación Superior', 'Abraj Hotels & Real Estate', 'CC BY-SA 4.0'),
  Suite: credito('Hotel-suite-bedroom.jpg', 'Suite', 'Derek Jensen (Tysto)', 'Dominio público'),
  Familiar: credito('Superior_Bed_Room_at_Shaza_Al_Madina.jpg', 'Habitación Familiar', 'Shazaalmadina', 'CC BY-SA 3.0'),
};

export const DESAYUNO = credito('Breakfast_buffet_Marriott_Hotel_Lima_02.jpg', 'Desayuno buffet', 'Kim', 'CC BY-SA 2.0');
export const ATARDECER = credito('Puesta_de_sol_Cavancha,_Iquique.jpg', 'Atardecer en Cavancha, Iquique', 'Piolina123', 'CC BY-SA 3.0');

// Fondos de página: dunas del desierto y el Valle del Elqui
export const DUNAS = credito('Duna_Mayor,_Valle_de_la_Luna,_San_Pedro_de_Atacama,_Chile,_2016-02-01,_DD_173-175_HDR.JPG',
  'Duna Mayor, Valle de la Luna, San Pedro de Atacama', 'Diego Delso', 'CC BY-SA 4.0');
export const ELQUI = credito('Valle_del_Elqui_y_su_aguas....JPG', 'Valle del Elqui', 'Hostal "La Vitrola"', 'CC BY-SA 3.0');

export const fotoHabitacion = (tipo) => FOTOS_HABITACION[tipo] || FOTOS_HABITACION.Doble;

export const TODOS_LOS_CREDITOS = [PORTADA, ...DESTINOS, ...Object.values(FOTOS_HABITACION), DESAYUNO, ATARDECER, DUNAS, ELQUI];
