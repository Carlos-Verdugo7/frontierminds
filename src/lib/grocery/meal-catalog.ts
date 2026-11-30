// Reviewed shopping quantities and flyer descriptions. Prices always come from the published edition.
export type Ingredient = {
  label: string;
  item: string;
  quantity: number;
  unit: 'each' | 'lb';
  pantry?: 'frijoles' | 'arroz' | 'pasta';
  brand?: string;
  size?: string;
  note?: string;
  matchNote?: string;
};

export type Meal = {
  slug: string;
  title: string;
  english: string;
  chain: string;
  flyer: string;
  firstEdition: string;
  ingredients: Ingredient[];
};

export const pantryLabels = {frijoles: 'Frijoles', arroz: 'Arroz', pasta: 'Pasta'} as const;

export const meals: Meal[] = [
  {
    slug: 'pollo-boniato-frijoles', title: 'Pollo con boniato, vegetales y frijoles',
    english: 'Chicken with sweet potatoes, mixed vegetables and beans',
    chain: 'Presidente Supermarket', flyer: 'PRES-A', firstEdition: '2026-11-25',
    ingredients: [
      {label: 'Pechuga de pollo sin hueso', item: 'Boneless Chicken Breast', quantity: 3, unit: 'lb', note: 'USDA Inspected, Premium'},
      {label: 'Boniato', item: 'American Sweet Potato', quantity: 2, unit: 'lb'},
      {label: 'Vegetales mixtos', item: 'Mixed Vegetables, Yellow Corn, Peas & Carrots or Cut Green Beans', brand: 'El Sembrador', size: '16 oz', quantity: 1, unit: 'each'},
      {label: 'Frijoles en lata, variedades seleccionadas', item: 'Beans in Water & Salt, Selected Varieties', brand: 'Goya', size: '15.5 oz', matchNote: '15.5 oz', quantity: 1, unit: 'each', pantry: 'frijoles'},
    ],
  },
  {
    slug: 'pasta-pollo-tomate', title: 'Pasta con pollo y salsa de tomate',
    english: 'Pasta with chicken drumsticks and tomato sauce',
    chain: 'Tapatia Supermarket', flyer: 'TAP', firstEdition: '2026-11-27',
    ingredients: [
      {label: 'Piernas de pollo', item: 'Chicken Drumsticks', quantity: 3, unit: 'lb'},
      {label: 'Pasta seca', item: 'Dry Pasta, Variety', brand: 'Doria', size: '16 oz', matchNote: 'Doria', quantity: 1, unit: 'each', pantry: 'pasta'},
      {label: 'Salsa de tomate', item: 'Tomato Sauce, Variety', brand: 'Goya', size: '8 oz', quantity: 2, unit: 'each'},
    ],
  },
  {
    slug: 'arroz-frijoles-repollo', title: 'Arroz jazmín con frijoles y repollo',
    english: 'Jasmine rice with beans and cabbage',
    chain: 'El Bodegon', flyer: 'BOD', firstEdition: '2026-11-25',
    ingredients: [
      {label: 'Arroz jazmín', item: 'Jasmine Rice', brand: 'Super Lucky Elephant', size: '5 lb', matchNote: 'Super Lucky Elephant, 5 lb', quantity: 1, unit: 'each', pantry: 'arroz'},
      {label: 'Frijoles en lata, variedades seleccionadas', item: 'Canned Beans in Water & Salt (Black, Pinto, Chickpea or Pink)', brand: 'Goya', size: '29 oz', matchNote: '29 oz', quantity: 1, unit: 'each', pantry: 'frijoles'},
      {label: 'Repollo', item: 'Cabbage', quantity: 2, unit: 'lb'},
    ],
  },
];
