import { Column, Icon, Row, Shape, Spacer, Surface, Text } from '@expo/ui/jetpack-compose';
import { fillMaxSize, fillMaxWidth, height, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';

import { useAppColors } from './theme';

export type TileOption<T extends string | number> = {
  value: T;
  label: string;
  icon?: number;
};

type Props<T extends string | number> = {
  options: readonly TileOption<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
  columns?: number;
};

const TILE_RADIUS = 20;
const TILE_HEIGHT_WITH_ICON = 96;
const TILE_HEIGHT = 56;

function chunk<T>(items: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

/**
 * Large single-choice tiles. Material chips are 32 dp high, too small for a
 * one-handed form; tiles fill the row and keep a comfortable touch target.
 */
export function SelectableTileGrid<T extends string | number>({ options, selected, onSelect, columns = 3 }: Props<T>) {
  const colors = useAppColors();
  const tileHeight = options.some((option) => option.icon !== undefined) ? TILE_HEIGHT_WITH_ICON : TILE_HEIGHT;

  return (
    <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
      {chunk(options, columns).map((row, rowIndex) => (
        <Row key={rowIndex} horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
          {row.map((option) => {
            const isSelected = option.value === selected;
            // Selection is shown by container color, a thicker border and a bolder label.
            const contentColor = isSelected ? colors.onSecondaryContainer : colors.onSurface;

            return (
              <Surface
                key={String(option.value)}
                selected={isSelected}
                onClick={() => onSelect(option.value)}
                shape={Shape.RoundedCorner({
                  cornerRadii: { topStart: TILE_RADIUS, topEnd: TILE_RADIUS, bottomStart: TILE_RADIUS, bottomEnd: TILE_RADIUS },
                })}
                color={isSelected ? colors.secondaryContainer : colors.surfaceContainerLow}
                contentColor={contentColor}
                border={isSelected ? { width: 2, color: colors.primary } : { width: 1, color: colors.outlineVariant }}
                modifiers={[weight(1), height(tileHeight)]}>
                <Column
                  verticalArrangement={{ spacedBy: 6 }}
                  horizontalAlignment="center"
                  modifiers={[fillMaxSize(), paddingAll(8)]}>
                  <Spacer modifiers={[weight(1)]} />
                  {option.icon !== undefined && <Icon source={option.icon} size={28} tint={contentColor} />}
                  <Text
                    color={contentColor}
                    maxLines={2}
                    overflow="ellipsis"
                    style={{
                      typography: option.icon !== undefined ? 'labelLarge' : 'titleMedium',
                      fontWeight: isSelected ? 'bold' : 'normal',
                      textAlign: 'center',
                    }}>
                    {option.label}
                  </Text>
                  <Spacer modifiers={[weight(1)]} />
                </Column>
              </Surface>
            );
          })}
          {Array.from({ length: columns - row.length }, (_, index) => (
            <Spacer key={`filler-${index}`} modifiers={[weight(1)]} />
          ))}
        </Row>
      ))}
    </Column>
  );
}
