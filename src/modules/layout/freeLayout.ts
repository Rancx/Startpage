import { DEFAULT_LAYOUT_CONFIG, type FreeLayoutItem, type LayoutConfig } from '../../types/layout';
import type { Shortcut, ShortcutCategory } from '../../types/shortcut';

export type BuiltInLayoutItemId = 'time' | 'search';
export type LayoutItemId = BuiltInLayoutItemId | `link:${string}` | `folder:${string}`;

export const DEFAULT_LINK_CARD_SIZE = {
  width: DEFAULT_LAYOUT_CONFIG.linkCardWidth,
  height: DEFAULT_LAYOUT_CONFIG.linkCardHeight,
};
const LINK_ICON_LABEL_HEIGHT = 28;
export const DEFAULT_LINK_ICON_SIZE = {
  width: DEFAULT_LAYOUT_CONFIG.linkIconSize,
  height: DEFAULT_LAYOUT_CONFIG.linkIconSize + LINK_ICON_LABEL_HEIGHT,
};
const LINK_GRID_COLUMNS = 5;
const LINK_GRID_COLUMN_STEP = 9;
const LINK_GRID_ROW_STEP = 14;

export function getShortcutLayoutId(shortcutId: string): `link:${string}` {
  return `link:${shortcutId}`;
}

export function getCategoryLayoutId(categoryId: string): `folder:${string}` {
  return `folder:${categoryId}`;
}

export function getShortcutDisplaySize(
  layout: LayoutConfig,
  displayMode: Shortcut['displayMode']
): Pick<FreeLayoutItem, 'width' | 'height'> {
  return displayMode === 'icon'
    ? { width: layout.linkIconSize, height: layout.linkIconSize + LINK_ICON_LABEL_HEIGHT }
    : { width: layout.linkCardWidth, height: layout.linkCardHeight };
}

export function getDefaultLinkItem(
  index: number,
  layout: LayoutConfig,
  displayMode: Shortcut['displayMode'] = 'card',
  totalCount = index + 1
): FreeLayoutItem {
  const row = Math.floor(index / LINK_GRID_COLUMNS);
  const col = index % LINK_GRID_COLUMNS;
  const columnsInRow = Math.min(LINK_GRID_COLUMNS, totalCount - row * LINK_GRID_COLUMNS);
  const centeringOffset = (LINK_GRID_COLUMNS - columnsInRow) / 2;
  const size = getShortcutDisplaySize(layout, displayMode);

  return {
    x: 32 + (col + centeringOffset) * LINK_GRID_COLUMN_STEP,
    y: 56 + row * LINK_GRID_ROW_STEP,
    ...size,
  };
}

export function getDefaultFolderItem(index: number, layout: LayoutConfig): FreeLayoutItem {
  const col = index % 4;
  const row = Math.floor(index / 4);

  return {
    x: 22 + col * 18,
    y: 68 + row * 20,
    width: layout.folderSize,
    height: layout.folderSize + (layout.showFolderLabels ? 30 : 0),
  };
}

export function getDefaultFreeItems(
  shortcuts: Shortcut[],
  categories: ShortcutCategory[],
  layout: LayoutConfig = DEFAULT_LAYOUT_CONFIG
): Record<LayoutItemId, FreeLayoutItem> {
  const defaults = DEFAULT_LAYOUT_CONFIG.freeItems ?? {};
  const items: Record<string, FreeLayoutItem> = {
    time: defaults.time,
    search: defaults.search,
  };

  categories.forEach((category, index) => {
    items[getCategoryLayoutId(category.id)] = getDefaultFolderItem(index, layout);
  });

  const ungroupedShortcuts = shortcuts.filter((shortcut) => !shortcut.categoryId);
  ungroupedShortcuts.forEach((shortcut, index) => {
    items[getShortcutLayoutId(shortcut.id)] = getDefaultLinkItem(
      index,
      layout,
      shortcut.displayMode,
      ungroupedShortcuts.length
    );
  });

  return items as Record<LayoutItemId, FreeLayoutItem>;
}

export function mergeFreeItems(
  shortcuts: Shortcut[],
  categories: ShortcutCategory[],
  layout: LayoutConfig,
  saved?: Record<string, Partial<FreeLayoutItem>>
): Record<LayoutItemId, FreeLayoutItem> {
  const defaults = getDefaultFreeItems(shortcuts, categories, layout);

  return Object.fromEntries(
    Object.entries(defaults).map(([id, item]) => {
      const savedItem = saved?.[id] ?? {};
      const managedSize = id.startsWith('link:') || id.startsWith('folder:');

      return [
        id,
        {
          ...item,
          ...savedItem,
          ...(managedSize ? { width: item.width, height: item.height } : {}),
        },
      ];
    })
  ) as Record<LayoutItemId, FreeLayoutItem>;
}
