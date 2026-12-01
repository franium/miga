import Add from '@expo/material-symbols/add.xml';
import ErrorIcon from '@expo/material-symbols/error.xml';
import Kitchen from '@expo/material-symbols/kitchen.xml';
import Schedule from '@expo/material-symbols/schedule.xml';
import {
  AlertDialog,
  Box,
  Column,
  ExtendedFloatingActionButton,
  Icon,
  LazyColumn,
  ListItem,
  Row,
  Text,
  TextButton,
} from '@expo/ui/jetpack-compose';
import {
  background,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  Shapes,
  size,
} from '@expo/ui/jetpack-compose/modifiers';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { getExpiry, today, type Expiry } from '@/products/domain/expiry';
import type { OpenedProduct } from '@/products/domain/product';
import { useProducts } from '@/products/products-provider';
import { CATEGORIES } from '@/products/ui/categories';
import { formatExpiry, formatShortDate } from '@/products/ui/format';
import { Screen } from '@/ui/screen';
import { TITLE_FONT, useAppColors, useSoonColor } from '@/ui/theme';

type ProductWithExpiry = OpenedProduct & { expiry: Expiry };

export default function ProductsScreen() {
  const colors = useAppColors();
  const { products, ready, removeProduct } = useProducts();
  const [pendingRemoval, setPendingRemoval] = useState<OpenedProduct | null>(null);

  const sorted = useMemo<ProductWithExpiry[]>(() => {
    const now = today();
    return products
      .map((product) => ({ ...product, expiry: getExpiry(product, now) }))
      .sort((a, b) => a.expiry.daysLeft - b.expiry.daysLeft);
  }, [products]);

  const renderProduct = useCallback(
    ({ item }: { item: ProductWithExpiry }) => (
      <ProductRow product={item} onPress={() => setPendingRemoval(item)} />
    ),
    [],
  );

  return (
    <Screen bottomInset={false}>
      <Box modifiers={[fillMaxSize()]} contentAlignment="bottomEnd">
        <Column modifiers={[fillMaxSize()]}>
          <Column modifiers={[padding(20, 16, 20, 12)]}>
            <Text color={colors.onBackground} style={{ typography: 'headlineLarge', fontFamily: TITLE_FONT }}>
              Miga
            </Text>
            <Text color={colors.onSurfaceVariant} style={{ typography: 'bodyMedium' }}>
              Lo que tienes abierto en la nevera
            </Text>
          </Column>

          {ready && sorted.length === 0 ? (
            <EmptyState />
          ) : (
            <LazyColumn
              modifiers={[fillMaxSize()]}
              verticalArrangement={{ spacedBy: 8 }}
              contentPadding={{ start: 16, end: 16, top: 4, bottom: 104 }}>
              <LazyColumn.Items data={sorted} keyExtractor={(item) => item.id}>
                {renderProduct}
              </LazyColumn.Items>
            </LazyColumn>
          )}
        </Column>

        <ExtendedFloatingActionButton onClick={() => router.push('/add')} modifiers={[paddingAll(16)]}>
          <ExtendedFloatingActionButton.Icon>
            <Icon source={Add} contentDescription="Añadir producto" />
          </ExtendedFloatingActionButton.Icon>
          <ExtendedFloatingActionButton.Text>
            <Text>Añadir</Text>
          </ExtendedFloatingActionButton.Text>
        </ExtendedFloatingActionButton>
      </Box>

      {pendingRemoval && (
        <AlertDialog onDismissRequest={() => setPendingRemoval(null)}>
          <AlertDialog.Title>
            <Text style={{ fontFamily: TITLE_FONT }}>¿Quitar {pendingRemoval.name}?</Text>
          </AlertDialog.Title>
          <AlertDialog.Text>
            <Text>Si ya lo terminaste o lo tiraste, desaparecerá de la lista.</Text>
          </AlertDialog.Text>
          <AlertDialog.DismissButton>
            <TextButton onClick={() => setPendingRemoval(null)}>
              <Text>Cancelar</Text>
            </TextButton>
          </AlertDialog.DismissButton>
          <AlertDialog.ConfirmButton>
            <TextButton
              colors={{ contentColor: colors.error }}
              onClick={() => {
                removeProduct(pendingRemoval.id);
                setPendingRemoval(null);
              }}>
              <Text>Quitar</Text>
            </TextButton>
          </AlertDialog.ConfirmButton>
        </AlertDialog>
      )}
    </Screen>
  );
}

function ProductRow({ product, onPress }: { product: ProductWithExpiry; onPress: () => void }) {
  const colors = useAppColors();
  const soonColor = useSoonColor();
  const category = CATEGORIES[product.category];
  const { status } = product.expiry;

  const statusColor =
    status === 'expired' ? colors.error : status === 'soon' ? soonColor : colors.onSurfaceVariant;
  const statusIcon = status === 'expired' ? ErrorIcon : status === 'soon' ? Schedule : null;

  return (
    <ListItem
      colors={{ containerColor: colors.surfaceContainerLow }}
      modifiers={[fillMaxWidth(), clip(Shapes.RoundedCorner(24)), clickable(onPress)]}>
      <ListItem.LeadingContent>
        <Box
          contentAlignment="center"
          modifiers={[size(44, 44), clip(Shapes.Circle), background(colors.secondaryContainer)]}>
          <Icon source={category.icon} tint={colors.onSecondaryContainer} contentDescription={category.label} />
        </Box>
      </ListItem.LeadingContent>
      <ListItem.HeadlineContent>
        <Text maxLines={1} overflow="ellipsis">
          {product.name}
        </Text>
      </ListItem.HeadlineContent>
      <ListItem.SupportingContent>
        <Text>
          {category.label} · abierto el {formatShortDate(product.openedOn)}
        </Text>
      </ListItem.SupportingContent>
      <ListItem.TrailingContent>
        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 4 }}>
          {statusIcon !== null && <Icon source={statusIcon} size={18} tint={statusColor} />}
          <Text color={statusColor} style={{ typography: 'labelLarge' }}>
            {formatExpiry(product.expiry)}
          </Text>
        </Row>
      </ListItem.TrailingContent>
    </ListItem>
  );
}

function EmptyState() {
  const colors = useAppColors();

  return (
    <Column
      modifiers={[fillMaxSize(), paddingAll(32)]}
      verticalArrangement="center"
      horizontalAlignment="center">
      <Box
        contentAlignment="center"
        modifiers={[size(88, 88), clip(Shapes.Circle), background(colors.secondaryContainer)]}>
        <Icon source={Kitchen} size={40} tint={colors.onSecondaryContainer} />
      </Box>
      <Text
        color={colors.onBackground}
        style={{ typography: 'titleLarge', fontFamily: TITLE_FONT, textAlign: 'center' }}
        modifiers={[padding(0, 16, 0, 4)]}>
        No tienes nada abierto
      </Text>
      <Text color={colors.onSurfaceVariant} style={{ typography: 'bodyMedium', textAlign: 'center' }}>
        Cuando abras un producto, añádelo y te diremos cuánto le queda.
      </Text>
    </Column>
  );
}
