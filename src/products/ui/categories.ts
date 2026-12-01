import Inventory from '@expo/material-symbols/inventory_2.xml';
import KebabDining from '@expo/material-symbols/kebab_dining.xml';
import LocalBar from '@expo/material-symbols/local_bar.xml';
import LocalDrink from '@expo/material-symbols/local_drink.xml';
import PieChart from '@expo/material-symbols/pie_chart.xml';
import Restaurant from '@expo/material-symbols/restaurant.xml';
import SetMeal from '@expo/material-symbols/set_meal.xml';
import Tapas from '@expo/material-symbols/tapas.xml';
import WaterBottle from '@expo/material-symbols/water_bottle.xml';

import type { CategoryId } from '../domain/product';

type CategoryPresentation = { label: string; icon: number };

/** Categories are told apart by icon only; color is reserved for expiry status. */
export const CATEGORIES: Record<CategoryId, CategoryPresentation> = {
  sauces: { label: 'Salsas', icon: WaterBottle },
  jars: { label: 'Botes y conservas', icon: Inventory },
  coldCuts: { label: 'Embutidos', icon: Tapas },
  meat: { label: 'Carne', icon: KebabDining },
  fish: { label: 'Pescado', icon: SetMeal },
  dairy: { label: 'Lácteos', icon: LocalDrink },
  cheese: { label: 'Quesos', icon: PieChart },
  drinks: { label: 'Bebidas', icon: LocalBar },
  other: { label: 'Otros', icon: Restaurant },
};
