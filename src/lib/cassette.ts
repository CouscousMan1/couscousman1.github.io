/**
 * « Face B » de la radio : des morceaux créés par Jérémy avec l'IA,
 * affichés par un petit bouton cassette discret dans la fenêtre de la radio.
 * Les fichiers sont des copies allégées (MP3 128 kb/s) dans public/audio/cassette.
 */
export type Track = { id: string; title: string; src: string };

export const CASSETTE: Track[] = [
  { id: "annaelle", title: "Annaelle", src: "/audio/cassette/annaelle.mp3" },
  { id: "le-jour-et-la-nuit", title: "Marseille Bébé, le jour et la nuit", src: "/audio/cassette/le-jour-et-la-nuit.mp3" },
  { id: "clair-au-mieux", title: "Clair au mieux", src: "/audio/cassette/clair-au-mieux.mp3" },
  { id: "nuance-de-couleur", title: "Nuance de couleur", src: "/audio/cassette/nuance-de-couleur.mp3" },
  { id: "mourir-avec-toi", title: "Mourir avec toi", src: "/audio/cassette/mourir-avec-toi.mp3" },
];
