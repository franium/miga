import Add from '@expo/material-symbols/add.xml';
import ArrowBack from '@expo/material-symbols/arrow_back.xml';
import CalendarToday from '@expo/material-symbols/calendar_today.xml';
import Remove from '@expo/material-symbols/remove.xml';
import {
  Button,
  Card,
  Column,
  DatePickerDialog,
  FilledTonalIconButton,
  Icon,
  IconButton,
  ListItem,
  OutlinedButton,
  OutlinedTextField,
  Row,
  Text,
  type TextFieldRef,
} from '@expo/ui/jetpack-compose';
import {
  clickable,
  fillMaxSize,
  fillMaxWidth,
  height,
  imePadding,
  padding,
  size,
  verticalScroll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';

import { CATALOG } from '@/products/domain/catalog';
import { soonThresholdDays, today, type LocalDate } from '@/products/domain/expiry';
import { CATEGORY_IDS, normalizeName, type CategoryId, type ProductTemplate } from '@/products/domain/product';
import { suggestProducts } from '@/products/domain/suggestions';
import { useProducts } from '@/products/products-provider';
import { CATEGORIES } from '@/products/ui/categories';
import { formatDays, formatShortDate } from '@/products/ui/format';
import { Screen } from '@/ui/screen';
import { SelectableTileGrid, type TileOption } from '@/ui/selectable-tile-grid';
import { TITLE_FONT, useAppColors } from '@/ui/theme';

const MIN_SHELF_LIFE_DAYS = 1;
const MAX_SHELF_LIFE_DAYS = 365;
const SHELF_LIFE_OPTIONS: TileOption<number>[] = [1, 2, 3, 5, 7, 14, 30, 60, 90].map((days) => ({
  value: days,
  label: formatDays(days),
}));
const CATEGORY_OPTIONS: TileOption<CategoryId>[] = CATEGORY_IDS.map((id) => ({
  value: id,
  label: CATEGORIES[id].label,
  icon: CATEGORIES[id].icon,
}));

export default function AddProductScreen() {
  const colors = useAppColors();
  const { history, addProduct } = useProducts();

  const nameRef = useRef<TextFieldRef>(null);

  const [name, setName] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [openedOn, setOpenedOn] = useState<LocalDate>(today());
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [shelfLifeDays, setShelfLifeDays] = useState<number | null>(null);
  const [suggestedDays, setSuggestedDays] = useState<number | null>(null);

  const suggestions = useMemo(
    () =>
      suggestProducts(name, CATALOG, history).filter(
        (template) => normalizeName(template.name) !== normalizeName(name),
      ),
    [name, history],
  );
  const suggestionsVisible = nameFocused && !suggestionsDismissed && suggestions.length > 0;

  const canSave = name.trim().length > 0 && category !== null && shelfLifeDays !== null;

  const changeShelfLife = (delta: number) =>
    setShelfLifeDays((current) =>
      Math.min(MAX_SHELF_LIFE_DAYS, Math.max(MIN_SHELF_LIFE_DAYS, (current ?? 0) + delta)),
    );

  const applyTemplate = (template: ProductTemplate) => {
    setName(template.name);
    setCategory(template.category);
    setShelfLifeDays(template.shelfLifeDays);
    setSuggestedDays(template.shelfLifeDays);
    setSuggestionsDismissed(true);
    void nameRef.current?.setText(template.name);
  };

  const save = () => {
    if (!canSave) return;
    addProduct({ name: name.trim(), category, openedOn, shelfLifeDays });
    router.back();
  };

  const daysHint = (() => {
    if (shelfLifeDays === null) return 'Lo indica la etiqueta: «consumir en X días una vez abierto»';
    const warning = `Se marcará «vence pronto» ${formatDays(soonThresholdDays(shelfLifeDays))} antes`;
    return shelfLifeDays === suggestedDays ? `${warning}. Valor orientativo, revisa la etiqueta.` : `${warning}.`;
  })();

  const openedLabel = openedOn === today() ? `Hoy, ${formatShortDate(openedOn)}` : formatShortDate(openedOn);

  return (
    <Screen>
      <Column modifiers={[fillMaxSize(), imePadding(), verticalScroll()]}>
        <Row verticalAlignment="center" modifiers={[padding(4, 8, 16, 8)]}>
          <IconButton onClick={() => router.back()}>
            <Icon source={ArrowBack} tint={colors.onSurface} contentDescription="Volver" />
          </IconButton>
          <Text color={colors.onBackground} style={{ typography: 'titleLarge', fontFamily: TITLE_FONT }}>
            Añadir producto
          </Text>
        </Row>

        <Column verticalArrangement={{ spacedBy: 24 }} modifiers={[padding(20, 8, 20, 24)]}>
          <Column verticalArrangement={{ spacedBy: 8 }}>
            <OutlinedTextField
              ref={nameRef}
              singleLine
              autoFocus
              keyboardOptions={{ capitalization: 'sentences', imeAction: 'done' }}
              onFocusChanged={setNameFocused}
              onValueChange={(value) => {
                setName(value);
                setSuggestionsDismissed(false);
              }}
              modifiers={[fillMaxWidth()]}>
              <OutlinedTextField.Label>
                <Text>Producto</Text>
              </OutlinedTextField.Label>
              <OutlinedTextField.Placeholder>
                <Text>Ej.: salsa de mostaza y miel</Text>
              </OutlinedTextField.Placeholder>
            </OutlinedTextField>

            {suggestionsVisible && (
              <Card colors={{ containerColor: colors.surfaceContainerHigh }} modifiers={[fillMaxWidth()]}>
                {suggestions.map((template) => (
                  <ListItem
                    key={normalizeName(template.name)}
                    colors={{ containerColor: colors.surfaceContainerHigh }}
                    modifiers={[clickable(() => applyTemplate(template))]}>
                    <ListItem.LeadingContent>
                      <Icon
                        source={CATEGORIES[template.category].icon}
                        tint={colors.onSurfaceVariant}
                        contentDescription={CATEGORIES[template.category].label}
                      />
                    </ListItem.LeadingContent>
                    <ListItem.HeadlineContent>
                      <Text>{template.name}</Text>
                    </ListItem.HeadlineContent>
                    <ListItem.TrailingContent>
                      <Text color={colors.onSurfaceVariant} style={{ typography: 'labelMedium' }}>
                        {formatDays(template.shelfLifeDays)}
                      </Text>
                    </ListItem.TrailingContent>
                  </ListItem>
                ))}
              </Card>
            )}
          </Column>

          <Column verticalArrangement={{ spacedBy: 12 }}>
            <Text color={colors.onSurfaceVariant} style={{ typography: 'titleSmall' }}>
              Categoría
            </Text>
            <SelectableTileGrid options={CATEGORY_OPTIONS} selected={category} onSelect={setCategory} />
          </Column>

          <Column verticalArrangement={{ spacedBy: 12 }}>
            <Text color={colors.onSurfaceVariant} style={{ typography: 'titleSmall' }}>
              Abierto el
            </Text>
            <OutlinedButton onClick={() => setDatePickerVisible(true)} modifiers={[height(52)]}>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                <Icon source={CalendarToday} size={18} />
                <Text>{openedLabel}</Text>
              </Row>
            </OutlinedButton>
          </Column>

          <Column verticalArrangement={{ spacedBy: 12 }}>
            <Text color={colors.onSurfaceVariant} style={{ typography: 'titleSmall' }}>
              Días que dura abierto
            </Text>
            <SelectableTileGrid options={SHELF_LIFE_OPTIONS} selected={shelfLifeDays} onSelect={setShelfLifeDays} />
            <Row
              verticalAlignment="center"
              horizontalArrangement={{ spacedBy: 16 }}
              modifiers={[fillMaxWidth()]}>
              <FilledTonalIconButton
                enabled={shelfLifeDays !== null && shelfLifeDays > MIN_SHELF_LIFE_DAYS}
                onClick={() => changeShelfLife(-1)}
                modifiers={[size(56, 56)]}>
                <Icon source={Remove} contentDescription="Un día menos" />
              </FilledTonalIconButton>
              <Text
                color={shelfLifeDays === null ? colors.onSurfaceVariant : colors.onSurface}
                style={{ typography: 'headlineMedium', textAlign: 'center' }}
                modifiers={[weight(1)]}>
                {shelfLifeDays === null ? '—' : formatDays(shelfLifeDays)}
              </Text>
              <FilledTonalIconButton
                enabled={shelfLifeDays === null || shelfLifeDays < MAX_SHELF_LIFE_DAYS}
                onClick={() => changeShelfLife(1)}
                modifiers={[size(56, 56)]}>
                <Icon source={Add} contentDescription="Un día más" />
              </FilledTonalIconButton>
            </Row>
            <Text color={colors.onSurfaceVariant} style={{ typography: 'bodySmall' }}>
              {daysHint}
            </Text>
          </Column>

          <Button enabled={canSave} onClick={save} modifiers={[fillMaxWidth(), height(56)]}>
            <Text>Guardar</Text>
          </Button>
        </Column>
      </Column>

      {datePickerVisible && (
        <DatePickerDialog
          initialDate={openedOn}
          selectableDates={{ end: new Date() }}
          confirmButtonLabel="Aceptar"
          dismissButtonLabel="Cancelar"
          onDateSelected={(date) => {
            // Compose returns the picked day at UTC midnight.
            setOpenedOn(date.toISOString().slice(0, 10));
            setDatePickerVisible(false);
          }}
          onDismissRequest={() => setDatePickerVisible(false)}
        />
      )}
    </Screen>
  );
}
