/* Le Quai Sorbier · LA CARTE DE BASE (exemple, données fictives).
   Pour un vrai client : on change seulement ce fichier (plats, prix, photos, cave, tables, histoires).
   Le patron, lui, change au quotidien depuis son espace (prix, épuisé, variante du jour, photo, suggestions, plat du midi) :
   ces changements viennent du serveur et passent par-dessus cette base. */
window.QS_CARTE = {
  etab: "quai-sorbier",
  mention: "Exemple · plats et prix fictifs",
  categories: [
    { id: "entrees", nom: "Entrées", plats: [
      { id: "courge", nom: "Courge rôtie, chèvre frais", desc: "Butternut rôtie au thym, chèvre de la ferme, roquette et graines grillées.", prix: 10, photo: "plats/courge", v: 1, sg: 1, rapide: 1, all: ["Lait"], accord: "blanc" },
      { id: "veloute", nom: "Velouté de butternut", desc: "Velouté doux, crème fraîche et graines de courge torréfiées.", prix: 8, photo: "plats/veloute", v: 1, sg: 1, rapide: 1, all: ["Lait"], accord: "blanc" },
      { id: "pate", nom: "Pâté en croûte maison", desc: "Porc, volaille et pistaches, cornichons et pickles d'oignon.", prix: 11, photo: "plats/pate", all: ["Gluten", "Œufs", "Fruits à coque", "Moutarde", "Sulfites"], accord: "coteaux" },
      { id: "foiegras", nom: "Foie gras de canard maison", desc: "Mi-cuit au poivre, pain d'épices toasté et chutney de figues.", prix: 16, photo: "plats/foiegras", sg: 0, all: ["Gluten", "Sulfites"], accord: "champ" }
    ] },
    { id: "plats", nom: "Plats", plats: [
      { id: "onglet", nom: "Onglet de bœuf, frites maison", desc: "Onglet saisi, frites coupées ici, beurre aux herbes. Cuisson conseillée : saignant.", prix: 24, photo: "plats/onglet", sg: 1, rapide: 1, all: ["Lait"], accord: "coteaux" },
      { id: "poisson", nom: "Poisson du jour, fenouil confit", desc: "Selon l'arrivage du matin, fenouil confit, tomates rôties, beurre blanc.", prix: 21, photo: "plats/poisson", sg: 1, rapide: 1, all: ["Poisson", "Lait", "Sulfites"], accord: "blanc", variante: "Aujourd'hui : dos de cabillaud" },
      { id: "magret", nom: "Magret de canard, panais", desc: "Magret rosé, purée de panais, sauce aux myrtilles.", prix: 23, photo: "plats/magret", sg: 1, all: ["Lait", "Sulfites"], accord: "coteaux" },
      { id: "risotto", nom: "Risotto aux champignons", desc: "Champignons des bois, parmesan affiné, huile de noisette.", prix: 18, photo: "plats/risotto", v: 1, sg: 1, rapide: 1, all: ["Lait", "Fruits à coque", "Sulfites"], accord: "blanc" }
    ] },
    { id: "desserts", nom: "Desserts", plats: [
      { id: "tatin", nom: "Tarte tatin, crème crue", desc: "Pommes caramélisées, pâte feuilletée, crème crue de la ferme.", prix: 8.5, photo: "plats/tatin", v: 1, rapide: 1, all: ["Gluten", "Lait", "Œufs"] },
      { id: "brulee", nom: "Crème brûlée à la vanille", desc: "Vanille de Madagascar, sucre brûlé minute.", prix: 8, photo: "plats/brulee", v: 1, sg: 1, all: ["Lait", "Œufs"] },
      { id: "mousse", nom: "Mousse au chocolat noir", desc: "Chocolat noir 70 %, éclats de noisette, menthe fraîche.", prix: 7.5, photo: "plats/mousse", v: 1, sg: 1, rapide: 1, all: ["Lait", "Œufs", "Fruits à coque"] },
      { id: "cafe", nom: "Café gourmand", desc: "Un expresso et trois petites douceurs du jour.", prix: 9, photo: "plats/cafe", v: 1, rapide: 1, all: ["Gluten", "Lait", "Œufs", "Fruits à coque"] }
    ] }
  ],
  /* la cave : contenance et degré sur chaque ligne (rien de trompeur) */
  cave: {
    photo: "plats/cave",
    vins: [
      { id: "champ", nom: "Champagne brut, vigneron de la Marne", deg: "12 %", verre: ["12 cl", 9], bouteille: ["75 cl", 54] },
      { id: "rose", nom: "Rosé des Riceys", deg: "12 %", verre: ["12 cl", 11], bouteille: ["75 cl", 64] },
      { id: "coteaux", nom: "Coteaux champenois rouge", deg: "12,5 %", verre: ["12 cl", 7], bouteille: ["75 cl", 38] },
      { id: "blanc", nom: "Blanc de pays, chardonnay", deg: "12 %", verre: ["12 cl", 5.5], bouteille: ["75 cl", 26] },
      { id: "biere", nom: "Bière blonde de Champagne", deg: "5,5 %", verre: ["33 cl", 6] },
      { id: "jus", nom: "Jus de pomme artisanal", deg: "sans alcool", verre: ["25 cl", 4] }
    ]
  },
  /* suggestions affichées tant que le patron n'en a pas posé lui-même */
  suggestions: [
    { id: "joue", titre: "Joue de bœuf braisée", mot: "Braisée sept heures, purée de butternut. Seulement ce soir, une quinzaine d'assiettes.", prix: 22, photo: "plats/chef" }
  ],
  /* plat du midi par jour de la semaine (2 = mardi … 6 = samedi), remplacé par celui du patron s'il en a posé un */
  midi: { 2: "Aile de raie, beurre blanc", 3: "Dos de merlu, poireaux fondants", 4: "Échine de porc confite, purée maison", 5: "Pavé de cabillaud, risotto au citron", 6: "Joue de bœuf braisée, purée maison" },
  midiPrix: 15,
  /* QR posé sur chaque table : la-carte.html?table=7 (histoires fictives pour l'exemple) */
  coins: {
    baie: { ou: "face à la Marne", histoire: "Par cette baie, on voit passer les péniches qui remontent vers Épernay. Le matin, le chef guette celle du maraîcher." },
    cheminee: { ou: "au coin de la cheminée", histoire: "La cheminée est celle de la maison de l'éclusier, bâtie au bord du quai. On l'allume dès les premiers froids." },
    terrasse: { ou: "sur la terrasse, au ras de l'eau", histoire: "La terrasse tient sur l'ancien quai de chargement. Les anneaux d'amarrage sont toujours là, sous vos pieds." },
    fond: { ou: "au fond, au calme", histoire: "Le fond surélevé était le grenier à grain. Les poutres d'origine ont été gardées." },
    comptoir: { ou: "près du comptoir", histoire: "Le comptoir en zinc a été retrouvé dans une brasserie de Châlons et remonté pièce par pièce." },
    salle: { ou: "au cœur de la salle", histoire: "D'ici, on voit toute la salle et la porte de la cuisine. C'est la table préférée des habitués." }
  },
  /* carnet de dégustation : tout goûter débloque un secret (choisi par le patron) */
  secret: { titre: "Le plat hors carte du chef", texte: "Vous avez goûté toute la carte. Montrez cet écran à votre prochaine visite : le chef vous sert son plat hors carte, celui qu'il ne cuisine que pour les habitués." }
};
