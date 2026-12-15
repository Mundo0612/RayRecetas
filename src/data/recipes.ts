/*
  Mock data for Recetas de Familia.

  RULE: `words` is always the recipe holder's own phrasing. It is never
  translated or rewritten by the app — only she can change it (Review screen).
  Ingredient and step `en` is a separate English aid shown under her words, never instead.
  Suggestions are separate, labelled, and only applied when someone taps "Aplicar".
*/

export type SuggestionStatus = 'pending' | 'applied' | 'dismissed'

export interface Suggestion {
  /** The converted amount, e.g. "≈ 1 cdta" / "about 1 tsp" */
  es: string
  en: string
  /** The exact words the suggestion is based on */
  basedOn: string
  status: SuggestionStatus
}

export interface Note {
  id: string
  question: string
  reply?: string
  askedAt: number
  answeredAt?: number
}

export interface Ingredient {
  id: string
  words: string
  /**
   * English cooking aid for family who don't read Spanish. Shown only in English
   * mode, labelled "In English", under her words — never in place of them.
   */
  en?: string
  suggestion?: Suggestion
  /** The app could not estimate this amount — it says so instead of guessing */
  unsure?: boolean
  /** What she first said, kept when she corrects the line herself */
  original?: string
}

export interface Step {
  id: string
  words: string
  suggestion?: Suggestion
  unsure?: boolean
  /** What she first said, kept when she corrects the line herself */
  original?: string
  /** English cooking aid, same rules as Ingredient.en (English mode only, under her words) */
  en?: string
  /** A short default question for "Preguntarle a Mamá" */
  askHint: string
  /** Mock reply she sends back when asked (prototype only) */
  mockReply: string
  /** English aid for her reply, shown under it in English mode only */
  mockReplyEn?: string
  notes: Note[]
}

export type Tone = 'terracotta' | 'green' | 'yellow'

export interface Recipe {
  id: string
  dish: string
  /** Recipe holder, as the family calls her */
  from: string
  sharedWith: string[]
  intro: string
  tone: Tone
  ingredients: Ingredient[]
  steps: Step[]
  /** True while a fresh recording is waiting for her review */
  draft?: boolean
  /** Length of the recording, in seconds */
  durationSec?: number
}

export interface FamilyMember {
  id: string
  name: string
  relation: string
  role: 'holder' | 'cook'
  pending?: boolean
  isYou?: boolean
}

const s = (es: string, en: string, basedOn: string): Suggestion => ({
  es,
  en,
  basedOn,
  status: 'pending',
})

export const FAMILY_NAME = 'Garza'

export const recipes: Recipe[] = [
  {
    id: 'fideo',
    dish: 'Fideo',
    from: 'Mamá Lupe',
    sharedWith: ['Dani', 'Marcos', 'Sofi'],
    intro:
      'Este es el fideo que les hacía cuando llegaban de la escuela. Nada complicado, mija, nomás no lo dejes solo.',
    tone: 'terracotta',
    ingredients: [
      { id: 'f-i1', words: 'un paquetito de fideo, el delgadito', en: "a small package of fideo (the thin kind)", suggestion: s('≈ 1 paquete (200 g)', 'about 1 package (7 oz)', 'un paquetito') },
      { id: 'f-i2', words: 'un chorrito de aceite', en: "a splash of oil", suggestion: s('≈ 2 cdas', 'about 2 tbsp', 'un chorrito') },
      { id: 'f-i3', words: 'dos tomates bien maduros', en: "two very ripe tomatoes" },
      { id: 'f-i4', words: 'un pedacito de cebolla', en: "a small piece of onion", suggestion: s('≈ ¼ de cebolla', 'about ¼ onion', 'un pedacito') },
      { id: 'f-i5', words: 'un diente de ajo, o dos si están chiquitos', en: "one garlic clove, or two if they're small" },
      { id: 'f-i6', words: 'un puñito de comino', en: "a small pinch of cumin", suggestion: s('≈ 1 cdta', 'about 1 tsp', 'un puñito') },
      { id: 'f-i7', words: 'consomé de pollo, una cucharada o al gusto', en: "chicken bouillon, one tablespoon or to taste", suggestion: s('≈ 1 cda', 'about 1 tbsp', 'una cucharada o al gusto') },
      { id: 'f-i8', words: 'agua, lo que agarre la olla', en: "water, as much as the pot takes", unsure: true },
    ],
    steps: [
      {
        id: 'f-s1',
        words: 'Primero pones el aceite en la olla, a fuego medio. Not too high porque se te quema el fideo.',
        en: "First put the oil in the pot, on medium heat. Not too high, because the fideo will burn.",
        askHint: '¿Qué tan fuerte la lumbre?',
        mockReply: 'Medio, mija. Que se oiga chirriar tantito cuando le eches el fideo, pero que no eche humo.',
        mockReplyEn: "Medium, mija. You want it to sizzle a little when you add the fideo, but not smoke.",
        notes: [],
      },
      {
        id: 'f-s2',
        words: 'Echas el fideo y lo mueves y lo mueves hasta que se vea doradito. No te vayas, eh, que se pasa rápido.',
        en: "Add the fideo and keep stirring and stirring until it looks golden. Don't walk away, it goes fast.",
        askHint: '¿Qué tan doradito?',
        mockReply: 'Como color de cacahuate. Si ya huele a tostado, ya está. Si se pone oscuro, ya se te pasó.',
        mockReplyEn: "Like the color of a peanut. If it smells toasted, it's ready. If it gets dark, you went too far.",
        notes: [],
      },
      {
        id: 'f-s3',
        words: 'Mientras, licúas los tomates con la cebolla, el ajo y un puñito de comino. Un puñito nomás, no le eches mucho.',
        en: "Meanwhile, blend the tomatoes with the onion, the garlic and a small pinch of cumin. Just a pinch, don't add too much.",
        suggestion: s('≈ 1 cdta de comino', 'about 1 tsp cumin', 'un puñito'),
        askHint: '¿Cuánto comino?',
        mockReply: 'Como una cucharadita, mija. Lo que te quepa en la palma bien cerradita. Si te pasas sabe amargo.',
        mockReplyEn: "About a teaspoon, mija. What fits in your palm closed up tight. Too much and it tastes bitter.",
        notes: [],
      },
      {
        id: 'f-s4',
        words: 'Le echas lo licuado al fideo, cuidado que brinca. Lo dejas que se fría un ratito hasta que cambie de color.',
        en: "Pour the blended mix into the fideo, careful, it splatters. Let it fry a little while until it changes color.",
        askHint: '¿Cuánto es un ratito?',
        mockReply: 'Unos dos o tres minutos. Se pone más oscurito el tomate, ya no se ve rosa.',
        mockReplyEn: "About two or three minutes. The tomato gets a little darker, it doesn't look pink anymore.",
        notes: [],
      },
      {
        id: 'f-s5',
        words: 'Le pones el agua, lo que agarre la olla, y el consomé al gusto. Pruébale.',
        en: "Add the water, as much as the pot takes, and bouillon to taste. Taste it.",
        unsure: true,
        askHint: '¿Cuánta agua le pongo?',
        mockReply: 'Que tape el fideo y un dedo más arriba. Como tres tazas en la olla mediana.',
        mockReplyEn: "Enough to cover the fideo plus a finger higher. About three cups in the medium pot.",
        notes: [],
      },
      {
        id: 'f-s6',
        words: 'Lo tapas y lo bajas a fuego lento como unos quince minutos, hasta que el fideo esté suavecito. Si se seca mucho le pones otro chorrito de agua.',
        en: "Cover it and turn it down to low for about fifteen minutes, until the fideo is soft. If it dries out too much, add another splash of water.",
        askHint: '¿Cómo sé que ya está?',
        mockReply: 'Cuando ya no tiene agüita abajo y el fideo está suave. Que quede caldosito, no seco.',
        mockReplyEn: "When there's no liquid left at the bottom and the fideo is soft. Leave it a little soupy, not dry.",
        notes: [],
      },
    ],
  },
  {
    id: 'picadillo',
    dish: 'Picadillo',
    from: 'Mamá Lupe',
    sharedWith: ['Dani', 'Marcos'],
    intro: 'Con tortillas de harina recién hechas. Así se lo comía tu papá todos los martes.',
    tone: 'green',
    ingredients: [
      { id: 'p-i1', words: 'una libra de carne molida', en: "one pound of ground beef" },
      { id: 'p-i2', words: 'dos o tres papas, depende del tamaño', en: "two or three potatoes, depending on size", suggestion: s('≈ 2 papas medianas', 'about 2 medium potatoes', 'dos o tres, depende del tamaño') },
      { id: 'p-i3', words: 'un pedazo de cebolla', en: "a piece of onion", suggestion: s('≈ ½ cebolla', 'about ½ onion', 'un pedazo') },
      { id: 'p-i4', words: 'un tomate picadito', en: "one tomato, finely chopped" },
      { id: 'p-i5', words: 'una pizca de ajo en polvo si no tienes ajo', en: "a pinch of garlic powder if you don't have garlic", suggestion: s('≈ ⅛ cdta', 'about ⅛ tsp', 'una pizca') },
      { id: 'p-i6', words: 'comino y pimienta, lo que agarre con la mano', en: "cumin and pepper, a handful", unsure: true },
      { id: 'p-i7', words: 'sal al gusto', en: "salt to taste" },
      { id: 'p-i8', words: 'un vaso de agua', en: "a glass of water", suggestion: s('≈ 1 taza', 'about 1 cup', 'un vaso') },
    ],
    steps: [
      {
        id: 'p-s1',
        words: 'Doras la carne en el sartén grandote, sin aceite, porque la carne suelta su grasa.',
        en: "Brown the meat in the big skillet, no oil, because the meat lets out its own fat.",
        askHint: '¿Qué sartén uso?',
        mockReply: 'El hondo, el que tiene tapa. Si no tienes, una olla ancha sirve.',
        mockReplyEn: "The deep one, the one with a lid. If you don't have it, a wide pot works.",
        notes: [],
      },
      {
        id: 'p-s2',
        words: "Cuando ya no esté rosita, le escurres la grasa. Not all of it, déjale poquita pa'l sabor.",
        en: "When it's not pink anymore, drain the fat. Not all of it, leave a little for flavor.",
        askHint: '¿Cuánta grasa le dejo?',
        mockReply: 'Como una cucharada. Lo demás lo tiras en una lata, no en el fregadero.',
        mockReplyEn: "About a tablespoon. Throw the rest in a can, not down the sink.",
        notes: [],
      },
      {
        id: 'p-s3',
        words: 'Pelas las papas y las cortas en cuadritos chiquitos, así pa que se cuezan parejo.',
        en: "Peel the potatoes and cut them into small cubes, so they cook evenly.",
        askHint: '¿Qué tan chiquitos?',
        mockReply: 'Como un dado. Como la uña de tu dedo gordo.',
        mockReplyEn: "Like a die. Like your thumbnail.",
        notes: [],
      },
      {
        id: 'p-s4',
        words: 'Le echas las papas, la cebolla y el tomate picadito. Lo mueves bien.',
        en: "Add the potatoes, the onion and the chopped tomato. Stir it well.",
        askHint: '¿Lo tapo?',
        mockReply: 'Todavía no. Nomás muévelo un ratito pa que agarre sabor.',
        mockReplyEn: "Not yet. Just stir it a little while so it picks up flavor.",
        notes: [],
      },
      {
        id: 'p-s5',
        words: 'Ahora el comino y la pimienta, lo que agarre con la mano, y sal al gusto. Ajo también.',
        en: "Now the cumin and pepper, a handful, and salt to taste. Garlic too.",
        unsure: true,
        askHint: '¿Cuánto comino y pimienta?',
        mockReply: 'Como media cucharadita de cada uno. Mejor poquito y luego le pruebas.',
        mockReplyEn: "About half a teaspoon of each. Better a little and then you taste it.",
        notes: [],
      },
      {
        id: 'p-s6',
        words: "Le pones el vaso de agua, lo tapas, y lo dejas hasta que las papas estén blanditas. Pícale con el tenedor pa' ver.",
        en: "Add the glass of water, cover it, and leave it until the potatoes are soft. Poke them with a fork to check.",
        suggestion: s('≈ 1 taza de agua', 'about 1 cup water', 'el vaso de agua'),
        askHint: '¿Cuánto tiempo?',
        mockReply: 'Unos veinte minutos a fuego bajito. Si el tenedor entra fácil, ya.',
        mockReplyEn: "About twenty minutes on low heat. If the fork goes in easy, it's done.",
        notes: [],
      },
    ],
  },
  {
    id: 'arroz-rojo',
    dish: 'Arroz rojo',
    from: 'Abuela Chela',
    sharedWith: ['Mamá Lupe', 'Tía Rosa', 'Dani', 'Marcos', 'Sofi'],
    intro: 'El secreto es no destaparlo. Ya les dije mil veces y nadie me hace caso.',
    tone: 'yellow',
    ingredients: [
      { id: 'a-i1', words: 'una taza de arroz, del largo', en: "one cup of rice, long grain" },
      { id: 'a-i2', words: 'aceite, un buen chorro', en: "oil, a good splash", suggestion: s('≈ 3 cdas', 'about 3 tbsp', 'un buen chorro') },
      { id: 'a-i3', words: 'un tomate grande o dos chiquitos', en: "one big tomato or two small ones" },
      { id: 'a-i4', words: 'un cachito de cebolla', en: "a little piece of onion", suggestion: s('≈ ¼ de cebolla', 'about ¼ onion', 'un cachito') },
      { id: 'a-i5', words: 'un ajito', en: "one small garlic clove" },
      { id: 'a-i6', words: 'una cucharada de consomé', en: "one tablespoon of bouillon" },
      { id: 'a-i7', words: 'agua, dos tazas, poquito más', en: "water, two cups, a little more", suggestion: s('≈ 2¼ tazas', 'about 2¼ cups', 'dos tazas, poquito más') },
      { id: 'a-i8', words: 'sal, una pizca', en: "salt, a pinch", suggestion: s('≈ ¼ cdta', 'about ¼ tsp', 'una pizca') },
    ],
    steps: [
      {
        id: 'a-s1',
        words: 'Lavas el arroz y lo escurres bien bien, que no quede mojado, porque si no, no se dora.',
        en: "Rinse the rice and drain it really well, so it's not wet, because otherwise it won't brown.",
        askHint: '¿Cuántas veces lo lavo?',
        mockReply: 'Hasta que el agua salga clarita. Dos o tres veces.',
        mockReplyEn: "Until the water comes out clear. Two or three times.",
        notes: [],
      },
      {
        id: 'a-s2',
        words: 'Calientas el aceite y echas el arroz. Lo mueves hasta que se vea doradito, como color de galleta.',
        en: "Heat the oil and add the rice. Stir it until it looks golden, like the color of a cookie.",
        askHint: '¿Cuánto tiempo lo doro?',
        mockReply: 'Unos cinco minutos, mijo. Que suene como arenita cuando lo mueves.',
        mockReplyEn: "About five minutes, mijo. It should sound like sand when you stir it.",
        notes: [],
      },
      {
        id: 'a-s3',
        words: 'Licúas el tomate con la cebolla, el ajito y el consomé, con poquita del agua.',
        en: "Blend the tomato with the onion, the garlic and the bouillon, with a little of the water.",
        askHint: '¿Cuánta agua en la licuadora?',
        mockReply: 'Media taza de las dos. Lo demás lo guardas.',
        mockReplyEn: "Half a cup of the two. Save the rest.",
        notes: [],
      },
      {
        id: 'a-s4',
        words: 'Lo echas al arroz y lo dejas que se fría, hasta que se le seque el caldito.',
        en: "Pour it into the rice and let it fry until the liquid dries up.",
        askHint: '¿Cómo sé que ya se secó?',
        mockReply: 'Cuando haces una rayita con la cuchara y no se llena de caldo.',
        mockReplyEn: "When you draw a line with the spoon and it doesn't fill with liquid.",
        notes: [],
      },
      {
        id: 'a-s5',
        words: 'Le pones el resto del agua y la pizca de sal. Cuando suelte el hervor, lo tapas y le bajas toda la lumbre.',
        en: "Add the rest of the water and the pinch of salt. When it boils, cover it and turn the heat all the way down.",
        askHint: '¿Toda la lumbre?',
        mockReply: 'Lo más bajito que tenga tu estufa. Bajito bajito.',
        mockReplyEn: "The lowest your stove goes. Low, low.",
        notes: [],
      },
      {
        id: 'a-s6',
        words: 'Veinte minutos y no lo destapes, eh. Ni lo muevas. Luego lo esponjas con el tenedor.',
        en: "Twenty minutes and don't uncover it. Don't even stir it. Then fluff it with a fork.",
        askHint: '¿Y si se pega?',
        mockReply: 'Si se pega es que la lumbre estaba alta. La próxima más bajita. Lo pegadito también se come.',
        mockReplyEn: "If it sticks, the heat was too high. Lower next time. The stuck part gets eaten too.",
        notes: [],
      },
    ],
  },
  {
    id: 'caldo-de-res',
    dish: 'Caldo de res',
    from: 'Tía Rosa',
    sharedWith: ['Mamá Lupe', 'Dani', 'Sofi'],
    intro: 'Pa los días de frío, o cuando alguien anda malo. Se hace en la mañana y se come a mediodía.',
    tone: 'green',
    ingredients: [
      { id: 'c-i1', words: 'dos libras de chambarete con hueso', en: "two pounds of bone-in beef shank" },
      { id: 'c-i2', words: 'una olla de agua, la grande', en: "a pot of water, the big one", unsure: true },
      { id: 'c-i3', words: 'un elote partido en tres', en: "one ear of corn, cut in three" },
      { id: 'c-i4', words: 'dos calabacitas', en: "two Mexican squash (calabacitas)" },
      { id: 'c-i5', words: 'una zanahoria o dos', en: "one or two carrots" },
      { id: 'c-i6', words: 'medio repollo', en: "half a cabbage" },
      { id: 'c-i7', words: 'un manojito de cilantro', en: "a small bunch of cilantro", suggestion: s('≈ ½ taza picado', 'about ½ cup chopped', 'un manojito') },
      { id: 'c-i8', words: 'cebolla y ajo', en: "onion and garlic" },
      { id: 'c-i9', words: 'sal al gusto, y un chile serrano si le gusta picosito', en: "salt to taste, and a serrano pepper if you like it spicy" },
    ],
    steps: [
      {
        id: 'c-s1',
        words: 'Pones la carne con agua fría en la olla grande, con la cebolla y el ajo, y sal al gusto.',
        en: "Put the meat in the big pot with cold water, with the onion and garlic, and salt to taste.",
        unsure: true,
        askHint: '¿Cuánta agua?',
        mockReply: 'Que tape la carne y como cuatro dedos más. Como tres litros en la olla grande.',
        mockReplyEn: "Enough to cover the meat plus about four fingers. About three liters in the big pot.",
        notes: [],
      },
      {
        id: 'c-s2',
        words: "Cuando hierva le quitas la espumita de arriba con una cuchara. Eso es importante pa' que quede clarito.",
        en: "When it boils, skim the foam off the top with a spoon. That's important so the broth stays clear.",
        askHint: '¿Cuántas veces le quito la espuma?',
        mockReply: 'Las primeras veces que hierve. Ya cuando sale blanquita, ya déjalo.',
        mockReplyEn: "The first few times it boils. Once it comes out white, leave it alone.",
        notes: [],
      },
      {
        id: 'c-s3',
        words: 'Lo dejas a fuego bajito como dos horas, hasta que la carne se deshaga solita.',
        en: "Leave it on low heat about two hours, until the meat falls apart on its own.",
        askHint: '¿Lo tapo?',
        mockReply: 'Medio tapado, que respire. Si se baja mucho el agua le pones más caliente.',
        mockReplyEn: "Half covered, so it can breathe. If the water goes down a lot, add more hot water.",
        notes: [],
      },
      {
        id: 'c-s4',
        words: 'Luego le echas el elote y la zanahoria, que son las que tardan más.',
        en: "Then add the corn and the carrot, since those take the longest.",
        askHint: '¿Cómo corto la zanahoria?',
        mockReply: 'En pedazos grandes, como de tres dedos. Que se vean en el plato.',
        mockReplyEn: "In big pieces, about three fingers wide. So you can see them in the bowl.",
        notes: [],
      },
      {
        id: 'c-s5',
        words: 'A la media hora las calabacitas y el repollo. No las dejes mucho que se deshacen.',
        en: "After half an hour, the squash and the cabbage. Don't leave them long or they fall apart.",
        askHint: '¿Cuánto tiempo las calabacitas?',
        mockReply: 'Diez minutos nomás. Que se puedan picar pero que no se deshagan.',
        mockReplyEn: "Just ten minutes. You should be able to poke them, but they shouldn't fall apart.",
        notes: [],
      },
      {
        id: 'c-s6',
        words: 'Al último el cilantro y el chile. Sirves con limón, tortillas y arroz.',
        en: "Last, the cilantro and the chile. Serve with lime, tortillas and rice.",
        askHint: '¿Le pongo el chile entero?',
        mockReply: 'Entero, pa que dé sabor sin picar mucho. Si quieres que pique, pártelo.',
        mockReplyEn: "Whole, so it adds flavor without too much heat. If you want it spicy, split it open.",
        notes: [],
      },
    ],
  },
  {
    // Ray's own recipe. Ingredients and steps are sample text until he corrects them.
    id: 'barbacoa-de-pavo',
    dish: 'Barbacoa de pavo',
    from: 'Ray',
    sharedWith: ['Dani', 'Marcos', 'Sofi'],
    intro: 'Esta barbacoa de pavo la inventé yo.',
    tone: 'yellow',
    ingredients: [
      { id: 'b-i1', words: 'dos piernas de pavo, o una pechuga grande si no hay', en: "two turkey legs, or one large breast if there aren't any" },
      { id: 'b-i2', words: 'tres chiles guajillo y uno ancho, sin semillas', en: 'three guajillo chiles and one ancho chile, seeds removed' },
      { id: 'b-i3', words: 'una cabeza de ajo, pelada', en: 'one head of garlic, peeled' },
      { id: 'b-i4', words: 'media cebolla', en: 'half an onion' },
      { id: 'b-i5', words: 'un chorrito de vinagre', en: 'a splash of vinegar', suggestion: s('≈ 2 cdas', 'about 2 tbsp', 'un chorrito') },
      { id: 'b-i6', words: 'comino, orégano y tres clavitos', en: 'cumin, oregano and three whole cloves', unsure: true },
      { id: 'b-i7', words: 'dos hojas de laurel', en: 'two bay leaves' },
      { id: 'b-i8', words: 'un vaso de agua', en: 'a glass of water', suggestion: s('≈ 1 taza', 'about 1 cup', 'un vaso') },
      { id: 'b-i9', words: 'sal al gusto', en: 'salt to taste' },
      { id: 'b-i10', words: "tortillas de maíz, cilantro y cebolla pa' servir", en: 'corn tortillas, cilantro and onion, to serve' },
    ],
    steps: [
      {
        id: 'b-s1',
        words: 'Pones a hervir los chiles en agua como cinco minutos, hasta que se pongan suavecitos.',
        en: "Boil the chiles in water for about five minutes, until they get soft.",
        askHint: '¿Cómo sé que ya están?',
        mockReply: 'Cuando se ven gorditos y se doblan sin romperse. No los dejes más porque amargan.',
        mockReplyEn: "When they look plump and bend without breaking. Don't leave them longer or they get bitter.",
        notes: [],
      },
      {
        id: 'b-s2',
        words: 'Licúas los chiles con el ajo, la cebolla, el vinagre, el comino, el orégano y los clavitos, con poquita del agua donde los herviste.',
        en: "Blend the chiles with the garlic, the onion, the vinegar, the cumin, the oregano and the cloves, with a little of the water you boiled them in.",
        unsure: true,
        askHint: '¿Cuánto comino y orégano?',
        mockReply: 'Una cucharadita de cada uno. Los clavitos nomás tres, que si no sabe a medicina.',
        mockReplyEn: "A teaspoon of each. Only three cloves, or it tastes like medicine.",
        notes: [],
      },
      {
        id: 'b-s3',
        words: 'Le untas esa salsa al pavo por todos lados y lo dejas en el refri toda la noche. Overnight, eh, no le hagas trampa.',
        en: "Rub that sauce all over the turkey and leave it in the fridge overnight. Overnight, okay, no cheating.",
        askHint: '¿Y si no tengo tiempo?',
        mockReply: 'Aunque sea dos horas. Pero de un día pa otro sabe mucho mejor.',
        mockReplyEn: "At least two hours. But overnight it tastes much better.",
        notes: [],
      },
      {
        id: 'b-s4',
        words: 'Lo pones en la olla de cocimiento lento con el laurel y el vaso de agua, y lo dejas en low como ocho horas.',
        en: "Put it in the slow cooker with the bay leaves and the glass of water, and leave it on low about eight hours.",
        suggestion: s('≈ 1 taza de agua', 'about 1 cup water', 'el vaso de agua'),
        askHint: '¿Y si no tengo slow cooker?',
        mockReply: 'En el horno, bien tapado con papel aluminio, a 300 como cuatro horas.',
        mockReplyEn: "In the oven, covered tight with foil, at 300 for about four hours.",
        notes: [],
      },
      {
        id: 'b-s5',
        words: 'Cuando ya se deshace solito con el tenedor, le sacas los huesos y lo deshebras en su mismo caldito.',
        en: "When it falls apart on its own with a fork, take out the bones and shred it in its own broth.",
        askHint: '¿Le tiro el caldo?',
        mockReply: 'No, mija, ese caldito es el sabor. Deshébralo ahí adentro.',
        mockReplyEn: "No, mija, that broth is the flavor. Shred it right in there.",
        notes: [],
      },
      {
        id: 'b-s6',
        words: 'Le pones sal al gusto y lo sirves en tortillas calientitas, con cilantro y cebolla.',
        en: "Add salt to taste and serve it in warm tortillas, with cilantro and onion.",
        askHint: '¿Se puede congelar?',
        mockReply: 'Sí, con todo y caldito. Dura un mes en el congelador.',
        mockReplyEn: "Yes, broth and all. It keeps a month in the freezer.",
        notes: [],
      },
    ],
  },
]

/**
 * What the app "hears" from a new recording. In the prototype every recording
 * produces this draft so the Review screen always has something realistic.
 */
export const recordedDraft: Omit<Recipe, 'id'> = {
  dish: 'Frijoles a la charra',
  from: 'Mamá Lupe',
  sharedWith: ['Dani', 'Marcos', 'Sofi'],
  intro: 'Estos son los frijoles de los domingos, cuando venían todos a comer carne asada.',
  tone: 'terracotta',
  draft: true,
  ingredients: [
    { id: 'd-i1', words: 'una olla de frijol pinto ya cocido, con su caldito', en: "a pot of cooked pinto beans, with their broth" },
    { id: 'd-i2', words: 'cuatro o cinco tiras de tocino', en: "four or five strips of bacon" },
    { id: 'd-i3', words: 'un pedacito de chorizo', en: "a small piece of chorizo", suggestion: s('≈ 85 g', 'about 3 oz', 'un pedacito') },
    { id: 'd-i4', words: 'un tomate, cebolla y un chile serrano', en: "one tomato, onion and a serrano pepper" },
    { id: 'd-i5', words: 'un manojito de cilantro', en: "a small bunch of cilantro", suggestion: s('≈ ¼ taza picado', 'about ¼ cup chopped', 'un manojito') },
    { id: 'd-i6', words: 'comino, una pizquita', en: "cumin, a tiny pinch", suggestion: s('≈ ⅛ cdta', 'about ⅛ tsp', 'una pizquita') },
    { id: 'd-i7', words: 'sal, cuando ya esté, al gusto', en: "salt, once it's done, to taste" },
    { id: 'd-i8', words: 'caldo de los frijoles, lo que pida', en: "bean broth, as much as it needs", unsure: true },
  ],
  steps: [
    {
      id: 'd-s1',
      words: 'Picas el tocino en cuadritos y lo fríes en la olla hasta que esté doradito, crujientito.',
      en: "Chop the bacon into little squares and fry it in the pot until it's golden and crispy.",
      askHint: '¿Le pongo aceite?',
      mockReply: 'No, el tocino suelta su grasa solito. Nomás a fuego medio.',
      mockReplyEn: "No, the bacon lets out its own fat. Just medium heat.",
      notes: [],
    },
    {
      id: 'd-s2',
      words: 'Le echas el chorizo y lo desbaratas con la cuchara. Ahí mismo la cebolla, el tomate y el chile, todo picadito.',
      en: "Add the chorizo and break it up with the spoon. Right there, the onion, the tomato and the chile, all finely chopped.",
      askHint: '¿Saco la grasa?',
      mockReply: 'Si es mucha, quítale tantita. Pero esa grasa es la que da el sabor.',
      mockReplyEn: "If there's a lot, take a little out. But that fat is what gives it flavor.",
      notes: [],
    },
    {
      id: 'd-s3',
      words: 'Cuando la cebolla se vea transparente, le echas los frijoles con su caldo, lo que pida.',
      en: "When the onion looks see-through, add the beans with their broth, as much as it needs.",
      unsure: true,
      askHint: '¿Cuánto caldo?',
      mockReply: 'Que queden caldositos, como sopa espesita. Si no tienes caldo, agua caliente.',
      mockReplyEn: "Leave them soupy, like a thick soup. If you don't have broth, hot water.",
      notes: [],
    },
    {
      id: 'd-s4',
      words: 'Una pizquita de comino y lo dejas hervir despacito una media hora pa que se junten los sabores.',
      en: "A tiny pinch of cumin, and let it simmer slowly about half an hour so the flavors come together.",
      suggestion: s('≈ ⅛ cdta de comino', 'about ⅛ tsp cumin', 'una pizquita'),
      askHint: '¿Lo tapo?',
      mockReply: 'Destapado, pa que espese tantito.',
      mockReplyEn: "Uncovered, so it thickens a little.",
      notes: [],
    },
    {
      id: 'd-s5',
      words: 'Al último el cilantro y la sal al gusto. Pruébales, que siempre les falta sal.',
      en: "Last, the cilantro and salt to taste. Taste them, they always need salt.",
      askHint: '¿Cuánta sal?',
      mockReply: 'Empieza con una cucharadita y le vas probando. Depende del tocino.',
      mockReplyEn: "Start with a teaspoon and keep tasting. It depends on the bacon.",
      notes: [],
    },
  ],
}

export const family: FamilyMember[] = [
  { id: 'm1', name: 'Mamá Lupe', relation: 'Mamá', role: 'holder' },
  { id: 'm2', name: 'Abuela Chela', relation: 'Abuela', role: 'holder' },
  { id: 'm3', name: 'Tía Rosa', relation: 'Tía', role: 'holder' },
  { id: 'm4', name: 'Dani', relation: 'Hija', role: 'cook', isYou: true },
  { id: 'm5', name: 'Marcos', relation: 'Hijo', role: 'cook' },
  { id: 'm6', name: 'Sofi', relation: 'Prima', role: 'cook' },
]
