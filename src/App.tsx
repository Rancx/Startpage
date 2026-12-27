import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { GripHorizontal, Plus, Settings, X } from 'lucide-react';
import { BackgroundLayer } from './components/BackgroundLayer';
import { useConfigStore } from './stores/configStore';
import { SearchBar } from './modules/search/SearchBar';
import { useClock } from './modules/clock/useClock';
import { useFavicon } from './modules/shortcuts/useFavicon';
import { SettingsPanel } from './modules/settings/SettingsPanel';
import { ensureReadableInk, resolveSurfaceTheme } from './modules/theme/surfaceTheme';
import { getRuntime } from './adapters/runtime';
import {
  getCategoryLayoutId,
  getDefaultFreeItems,
  getShortcutDisplaySize,
  getShortcutLayoutId,
  mergeFreeItems,
  type LayoutItemId,
} from './modules/layout/freeLayout';
import type { FreeLayoutItem, Shortcut, ShortcutCategory } from './types';

const SHORTCUT_DRAG_THRESHOLD = 8;
const INK_BRAND_ICONS = new Set(['/brand-icons/chatgpt.svg', '/brand-icons/github.svg']);

function needsLightBrandGlyph(icon: string) {
  return INK_BRAND_ICONS.has(icon);
}

const floatingActionClass = 'flex h-11 w-11 items-center justify-center rounded-full border border-[var(--sp-glass-border)] bg-[var(--sp-glass-panel)] text-[var(--sp-ink-soft)] shadow-[var(--sp-shadow-control)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--sp-glass-panel-focus)] hover:text-[var(--sp-ink-strong)] hover:shadow-[var(--sp-shadow-control-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6ba2ff]';

interface ShortcutDragHandlers {
  onPointerDown: (event: React.PointerEvent<HTMLButtonElement>, shortcut: Shortcut) => void;
  onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: (event: React.PointerEvent<HTMLButtonElement>) => void;
}

interface ShortcutDragPreview {
  shortcut: Shortcut;
  x: number;
  y: number;
  dragging: boolean;
}

interface ShortcutDragSession extends ShortcutDragPreview {
  pointerId: number;
  startX: number;
  startY: number;
  source: HTMLButtonElement;
}

interface ShortcutDropTarget {
  categoryId: string;
  index: number;
  shortcutId?: string;
}

function sortShortcuts(shortcuts: Shortcut[]) {
  return [...shortcuts].sort((a, b) => a.sortOrder - b.sortOrder);
}

function shortcutCategoryKey(shortcut: Shortcut) {
  return shortcut.categoryId ?? '';
}

function getShortcutDropIndex(
  container: HTMLElement,
  clientX: number,
  clientY: number,
  draggedShortcutId: string
) {
  const items = Array.from(container.querySelectorAll<HTMLElement>('[data-shortcut-drop-item="true"]'))
    .filter((item) => item.dataset.shortcutId !== draggedShortcutId);
  if (items.length === 0) return 0;

  const pointedItem = document
    .elementFromPoint(clientX, clientY)
    ?.closest<HTMLElement>('[data-shortcut-drop-item="true"]');
  if (pointedItem && container.contains(pointedItem) && pointedItem.dataset.shortcutId !== draggedShortcutId) {
    const index = items.indexOf(pointedItem);
    if (index >= 0) {
      const rect = pointedItem.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const afterTarget = clientY > centerY || (Math.abs(clientY - centerY) < rect.height / 3 && clientX > centerX);
      return index + (afterTarget ? 1 : 0);
    }
  }

  let bestIndex = items.length;
  let bestDistance = Number.POSITIVE_INFINITY;

  items.forEach((item, index) => {
    const rect = item.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distance = Math.hypot(clientX - centerX, clientY - centerY);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index + (clientY > centerY || (Math.abs(clientY - centerY) < rect.height / 2 && clientX > centerX) ? 1 : 0);
    }
  });

  return clamp(bestIndex, 0, items.length);
}

function colorWithAlpha(color: string | undefined, alpha: number) {
  const fallback = `rgba(255,255,255,${alpha})`;
  if (!color) return fallback;

  const normalized = color.trim();
  const shortHex = /^#([0-9a-f]{3})$/i.exec(normalized);
  if (shortHex) {
    const [r, g, b] = shortHex[1].split('').map((part) => parseInt(`${part}${part}`, 16));
    return `rgba(${r},${g},${b},${alpha})`;
  }

  const fullHex = /^#([0-9a-f]{6})$/i.exec(normalized);
  if (fullHex) {
    const value = fullHex[1];
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  return normalized || fallback;
}

function openShortcut(shortcut: Shortcut) {
  const runtime = getRuntime();

  if (shortcut.openMode === 'new-tab') {
    if (runtime === 'extension' && chrome.tabs?.create) {
      chrome.tabs.create({ url: shortcut.url });
    } else {
      window.open(shortcut.url, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  window.location.href = shortcut.url;
}

function LinkTile({
  shortcut,
  dragHandlers,
  onShortcutClick,
}: {
  shortcut: Shortcut;
  dragHandlers?: ShortcutDragHandlers;
  onShortcutClick?: (event: MouseEvent<HTMLButtonElement>, shortcut: Shortcut) => void;
}) {
  const favicon = useFavicon(shortcut.url, shortcut.icon);
  const glyphClass = needsLightBrandGlyph(shortcut.icon) ? 'shortcut-glyph--ink' : '';
  const cardIcon = favicon ? (
    <img src={favicon} alt="" draggable={false} className={`h-[32px] w-[32px] rounded-sm object-contain ${glyphClass}`} />
  ) : (
    shortcut.name.slice(0, 1)
  );

  const openLink = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    if (onShortcutClick) {
      onShortcutClick(event, shortcut);
      return;
    }

    openShortcut(shortcut);
  }, [onShortcutClick, shortcut]);

  const pointerProps = dragHandlers
    ? {
        onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => dragHandlers.onPointerDown(event, shortcut),
        onPointerMove: dragHandlers.onPointerMove,
        onPointerUp: dragHandlers.onPointerUp,
        onPointerCancel: dragHandlers.onPointerCancel,
      }
    : {};

  if (shortcut.displayMode === 'icon') {
    return (
      <button
        type="button"
        onClick={openLink}
        className="group mx-auto flex h-full w-full touch-none flex-col items-center justify-start gap-1.5 rounded-[20px] text-[var(--sp-ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6ba2ff] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
        title={shortcut.name}
        aria-label={shortcut.name}
        data-shortcut-drop-item="true"
        data-shortcut-id={shortcut.id}
        data-category-id={shortcut.categoryId ?? ''}
        {...pointerProps}
      >
        <span
          aria-hidden="true"
          className="flex aspect-square w-full items-center justify-center rounded-[22%] border border-[var(--sp-glass-border)] bg-[var(--sp-glass-tile)] shadow-[var(--sp-shadow-tile)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:bg-[var(--sp-glass-tile-hover)] group-hover:shadow-[var(--sp-shadow-tile-hover)] group-active:translate-y-0 group-active:scale-95"
        >
          {favicon ? (
            <img
              src={favicon}
              alt=""
              draggable={false}
              className={`h-[58%] max-h-14 w-[58%] max-w-14 object-contain [filter:var(--sp-glyph-shadow)] ${glyphClass}`}
            />
          ) : (
            <span className="text-[1.65rem] font-semibold tracking-[-0.03em] text-[var(--sp-ink-soft)]">
              {shortcut.name.slice(0, 1)}
            </span>
          )}
        </span>
        {shortcut.showLabel !== false && (
          <span className="w-max max-w-[120px] truncate whitespace-nowrap text-center text-[13px] font-medium leading-5 tracking-[0.005em] text-[var(--sp-ink)] [text-shadow:var(--sp-label-shadow)]">
            {shortcut.name}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openLink}
      className="group flex h-full w-full min-w-0 touch-none items-center gap-3 rounded-[20px] border border-[var(--sp-glass-border)] bg-[var(--sp-glass-card)] px-3.5 text-left text-[var(--sp-ink)] shadow-[var(--sp-shadow-card)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--sp-glass-card-hover)] hover:shadow-[var(--sp-shadow-card-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6ba2ff] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
      title={shortcut.name}
      data-shortcut-drop-item="true"
      data-shortcut-id={shortcut.id}
      data-category-id={shortcut.categoryId ?? ''}
      {...pointerProps}
    >
      <span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-[var(--sp-glass-chip)] text-xs font-semibold text-[var(--sp-ink-soft)] shadow-[var(--sp-shadow-chip)]">
        {cardIcon}
      </span>
      <span className="min-w-0 truncate text-sm">{shortcut.name}</span>
    </button>
  );
}

function FolderPreviewIcon({
  shortcut,
  dragHandlers,
  onShortcutClick,
}: {
  shortcut: Shortcut;
  dragHandlers?: ShortcutDragHandlers;
  onShortcutClick?: (event: MouseEvent<HTMLButtonElement>, shortcut: Shortcut) => void;
}) {
  const favicon = useFavicon(shortcut.url, shortcut.icon);
  const glyphClass = needsLightBrandGlyph(shortcut.icon) ? 'shortcut-glyph--ink' : '';
  const openLink = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (onShortcutClick) {
      onShortcutClick(event, shortcut);
      return;
    }

    openShortcut(shortcut);
  }, [onShortcutClick, shortcut]);
  const pointerProps = dragHandlers
    ? {
        onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => dragHandlers.onPointerDown(event, shortcut),
        onPointerMove: dragHandlers.onPointerMove,
        onPointerUp: dragHandlers.onPointerUp,
        onPointerCancel: dragHandlers.onPointerCancel,
      }
    : {};

  return (
    <button
      type="button"
      onClick={openLink}
      className="flex min-h-0 min-w-0 touch-none items-center justify-center overflow-hidden rounded-md bg-black/[0.18] shadow-sm transition-all hover:scale-105 hover:bg-black/[0.28] focus:outline-none focus:ring-2 focus:ring-white/[0.35]"
      title={shortcut.name}
      aria-label={shortcut.name}
      data-shortcut-drop-item="true"
      data-shortcut-id={shortcut.id}
      data-category-id={shortcut.categoryId ?? ''}
      {...pointerProps}
    >
      {favicon ? (
        <img
          src={favicon}
          alt=""
          draggable={false}
          className={`h-[86%] w-[86%] rounded-md object-contain ${glyphClass}`}
        />
      ) : (
        <span className="flex h-[86%] w-[86%] items-center justify-center rounded-md bg-white/[0.14] text-sm font-semibold text-white/[0.78]">
          {shortcut.name.slice(0, 1)}
        </span>
      )}
    </button>
  );
}

function FolderOverflowIcon({
  count,
  onClick,
}: {
  count: number;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-0 min-w-0 items-center justify-center rounded-md bg-black/[0.22] text-xs font-semibold text-white/[0.72] shadow-sm transition-all hover:scale-105 hover:bg-black/[0.32] hover:text-white focus:outline-none focus:ring-2 focus:ring-white/[0.35]"
      title={`展开剩余 ${count} 个链接`}
      aria-label={`展开剩余 ${count} 个链接`}
    >
      +{count}
    </button>
  );
}

function FolderTile({
  category,
  links,
  active,
  dropActive,
  showLabel,
  onOverflowClick,
  dragHandlers,
  onShortcutClick,
}: {
  category: ShortcutCategory;
  links: Shortcut[];
  active: boolean;
  dropActive: boolean;
  showLabel: boolean;
  onOverflowClick: () => void;
  dragHandlers?: ShortcutDragHandlers;
  onShortcutClick?: (event: MouseEvent<HTMLButtonElement>, shortcut: Shortcut) => void;
}) {
  const previewLinks = links.length > 9 ? links.slice(0, 8) : links.slice(0, 9);
  const overflowCount = links.length - previewLinks.length;
  const openOverflow = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onOverflowClick();
  }, [onOverflowClick]);

  return (
    <div
      className="group flex h-full w-full flex-col items-center justify-start gap-2 text-white"
      title={category.name}
    >
      <span
        className={`grid aspect-square w-full grid-cols-3 grid-rows-3 gap-[7%] rounded-lg border p-[8%] shadow-xl backdrop-blur-md transition-all group-hover:scale-[1.03] group-hover:brightness-110 ${
          dropActive
            ? 'border-white/[0.45] ring-2 ring-white/[0.35]'
            : active
              ? 'border-white/25'
              : 'border-white/10'
        }`}
        style={{
          backgroundColor: colorWithAlpha(category.backgroundColor, dropActive ? 0.38 : active ? 0.3 : 0.22),
        }}
        data-folder-grid="true"
        data-shortcut-drop-container="true"
        data-category-id={category.id}
      >
        {previewLinks.map((shortcut) => (
          <FolderPreviewIcon
            key={shortcut.id}
            shortcut={shortcut}
            dragHandlers={dragHandlers}
            onShortcutClick={onShortcutClick}
          />
        ))}
        {overflowCount > 0 && <FolderOverflowIcon count={overflowCount} onClick={openOverflow} />}
      </span>
      {showLabel && (
        <span className="w-full truncate text-center text-sm text-white/[0.82] drop-shadow">
          {category.name}
        </span>
      )}
    </div>
  );
}

function ShortcutDragGhost({ preview }: { preview: ShortcutDragPreview }) {
  const favicon = useFavicon(preview.shortcut.url, preview.shortcut.icon);
  const glyphClass = needsLightBrandGlyph(preview.shortcut.icon) ? 'shortcut-glyph--ink' : '';

  return (
    <div
      className="pointer-events-none fixed z-[80] flex h-14 w-14 items-center justify-center rounded-lg border border-white/[0.25] bg-zinc-950/[0.72] text-lg font-semibold text-white/[0.82] shadow-2xl backdrop-blur-xl"
      style={{
        left: preview.x,
        top: preview.y,
        transform: 'translate(-50%, -50%) scale(1.06)',
      }}
    >
      {favicon ? (
        <img src={favicon} alt="" draggable={false} className={`h-[72%] w-[72%] rounded-md object-contain ${glyphClass}`} />
      ) : (
        preview.shortcut.name.slice(0, 1)
      )}
    </div>
  );
}

interface FreeBlockProps {
  id: LayoutItemId;
  item: FreeLayoutItem;
  editMode: boolean;
  containerRef: RefObject<HTMLDivElement>;
  onMoveEnd: (id: LayoutItemId, item: FreeLayoutItem) => void;
  children: ReactNode;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

function FreeBlock({ id, item, editMode, containerRef, onMoveEnd, children }: FreeBlockProps) {
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    latest: FreeLayoutItem;
  } | null>(null);
  const [preview, setPreview] = useState<FreeLayoutItem | null>(null);
  const activeItem = preview ?? item;

  const finishDrag = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      dragRef.current = null;
      setPreview(null);
      onMoveEnd(id, drag.latest);
    },
    [id, onMoveEnd]
  );

  const startDrag = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!editMode || event.button !== 0) return;

      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        pointerId: event.pointerId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: item.x,
        startY: item.y,
        latest: item,
      };
    },
    [editMode, item]
  );

  const moveDrag = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current;
      const container = containerRef.current;
      if (!drag || drag.pointerId !== event.pointerId || !container) return;

      const rect = container.getBoundingClientRect();
      const next = {
        ...item,
        x: clamp(drag.startX + ((event.clientX - drag.startClientX) / rect.width) * 100, 6, 94),
        y: clamp(drag.startY + ((event.clientY - drag.startClientY) / rect.height) * 100, 8, 92),
      };

      drag.latest = next;
      setPreview(next);
    },
    [containerRef, item]
  );

  return (
    <section
      className={`absolute ${id === 'search' ? 'z-40' : ''}`}
      style={{
        left: `${activeItem.x}%`,
        top: `${activeItem.y}%`,
        width: `min(${activeItem.width}px, calc(100vw - 32px))`,
        height: `min(${activeItem.height}px, calc(100vh - 32px))`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {editMode && (
        <button
          type="button"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="absolute left-1/2 top-0 z-20 flex h-7 -translate-x-1/2 -translate-y-[calc(100%+8px)] items-center gap-1 whitespace-nowrap rounded-lg border border-white/[0.15] bg-zinc-950/[0.85] px-2 text-xs text-white/[0.55] shadow-lg backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/[0.35]"
          title="拖动位置"
          aria-label="拖动位置"
        >
          <GripHorizontal size={14} />
          移动
        </button>
      )}
      <div
        className={`h-full w-full ${
          editMode ? 'rounded-lg outline outline-1 outline-dashed outline-white/[0.35] outline-offset-4' : ''
        }`}
      >
        {children}
      </div>
    </section>
  );
}

export default function App() {
  const save = useConfigStore((s) => s.save);
  const updateConfig = useConfigStore((s) => s.updateConfig);
  const layout = useConfigStore((s) => s.config.layout);
  const editMode = useConfigStore((s) => s.config.app.editMode);
  const shortcuts = useConfigStore((s) => s.config.shortcuts);
  const shortcutCategories = useConfigStore((s) => s.config.shortcutCategories);
  const clockConfig = useConfigStore((s) => s.config.clock);
  const pageTitle = useConfigStore((s) => s.config.app.pageTitle);
  const themeMode = useConfigStore((s) => s.config.app.themeMode ?? 'auto');
  const background = useConfigStore((s) => s.config.background);
  const autoSurfaceTheme = resolveSurfaceTheme(background, 'auto');
  const surfaceTheme = resolveSurfaceTheme(background, themeMode);
  const isMediaBackdrop = background.type === 'image' || background.type === 'video';
  const usesSolidGlass = !isMediaBackdrop || themeMode === 'light';
  const needsThemeScrim = themeMode !== 'auto' && (isMediaBackdrop || surfaceTheme !== autoSurfaceTheme);
  const clockInk = ensureReadableInk(clockConfig.color, surfaceTheme);
  const { timeStr, dateStr, weekdayStr, lunarDateStr } = useClock();
  const [showSettings, setShowSettings] = useState(false);
  const [settingsSection, setSettingsSection] = useState('general');
  const [autoFocusQuickAdd, setAutoFocusQuickAdd] = useState(false);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [shortcutDragPreview, setShortcutDragPreview] = useState<ShortcutDragPreview | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const folderRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeFolderListRef = useRef<HTMLDivElement | null>(null);
  const shortcutDragRef = useRef<ShortcutDragSession | null>(null);
  const shortcutWindowListenersRef = useRef<{
    move: (event: PointerEvent) => void;
    up: (event: PointerEvent) => void;
    cancel: (event: PointerEvent) => void;
  } | null>(null);
  const suppressShortcutClickRef = useRef<string | null>(null);

  useEffect(() => {
    document.title = pageTitle || 'StartPage';
  }, [pageTitle]);

  useEffect(() => {
    const onUnload = () => { void save(); };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [save]);

  const visibleLinks = useMemo(
    () => sortShortcuts(shortcuts.filter((shortcut) => shortcut.visible !== false)),
    [shortcuts]
  );
  const sortedCategories = useMemo(
    () => [...shortcutCategories].sort((a, b) => a.sortOrder - b.sortOrder),
    [shortcutCategories]
  );
  const categoryFolders = useMemo(
    () =>
      sortedCategories
        .map((category) => ({
          category,
          links: visibleLinks.filter((shortcut) => shortcut.categoryId === category.id),
        }))
        .filter((folder) => folder.links.length > 0),
    [sortedCategories, visibleLinks]
  );
  const ungroupedLinks = useMemo(
    () => visibleLinks.filter((shortcut) => !shortcut.categoryId),
    [visibleLinks]
  );
  const freeItems = useMemo(
    () => mergeFreeItems(shortcuts, shortcutCategories, layout, layout.freeItems),
    [layout, shortcutCategories, shortcuts]
  );
  const activeFolder = categoryFolders.find((folder) => folder.category.id === activeFolderId);

  const setFolderRef = useCallback(
    (categoryId: string) => (node: HTMLDivElement | null) => {
      folderRefs.current[categoryId] = node;
    },
    []
  );

  const clearShortcutWindowListeners = useCallback(() => {
    const listeners = shortcutWindowListenersRef.current;
    if (!listeners) return;

    window.removeEventListener('pointermove', listeners.move);
    window.removeEventListener('pointerup', listeners.up);
    window.removeEventListener('pointercancel', listeners.cancel);
    shortcutWindowListenersRef.current = null;
  }, []);

  useEffect(() => () => {
    clearShortcutWindowListeners();
  }, [clearShortcutWindowListeners]);

  const findShortcutDropTarget = useCallback(
    (clientX: number, clientY: number, draggedShortcut: Shortcut): ShortcutDropTarget | null => {
      const pointedItem = document
        .elementFromPoint(clientX, clientY)
        ?.closest<HTMLElement>('[data-shortcut-drop-item="true"]');

      if (pointedItem?.dataset.shortcutId && pointedItem.dataset.shortcutId !== draggedShortcut.id) {
        const targetShortcut = useConfigStore
          .getState()
          .config
          .shortcuts
          .find((shortcut) => shortcut.id === pointedItem.dataset.shortcutId);

        if (targetShortcut?.categoryId) {
          const container =
            pointedItem.closest<HTMLElement>('[data-shortcut-drop-container="true"]')
            ?? folderRefs.current[targetShortcut.categoryId]?.querySelector<HTMLElement>('[data-folder-grid="true"]')
            ?? activeFolderListRef.current;

          return {
            categoryId: targetShortcut.categoryId,
            index: container ? getShortcutDropIndex(container, clientX, clientY, draggedShortcut.id) : targetShortcut.sortOrder,
            shortcutId: targetShortcut.id,
          };
        }
      }

      const activeList = activeFolderListRef.current;
      if (activeFolderId && activeList) {
        const activeRect = activeList.getBoundingClientRect();
        if (
          clientX >= activeRect.left
          && clientX <= activeRect.right
          && clientY >= activeRect.top
          && clientY <= activeRect.bottom
        ) {
          return {
            categoryId: activeFolderId,
            index: getShortcutDropIndex(activeList, clientX, clientY, draggedShortcut.id),
          };
        }
      }

      for (const { category } of categoryFolders) {
        const node = folderRefs.current[category.id];
        if (!node) continue;

        const rect = node.getBoundingClientRect();
        if (
          clientX >= rect.left
          && clientX <= rect.right
          && clientY >= rect.top
          && clientY <= rect.bottom
        ) {
          const grid = node.querySelector<HTMLElement>('[data-folder-grid="true"]');
          return {
            categoryId: category.id,
            index: grid ? getShortcutDropIndex(grid, clientX, clientY, draggedShortcut.id) : 0,
          };
        }
      }

      return null;
    },
    [activeFolderId, categoryFolders]
  );

  const applyShortcutDrop = useCallback(
    (shortcutId: string, target: ShortcutDropTarget) => {
      const state = useConfigStore.getState().config;
      const shortcut = state.shortcuts.find((item) => item.id === shortcutId);
      if (!shortcut) return;

      const sourceKey = shortcutCategoryKey(shortcut);
      const targetKey = target.categoryId;
      const orderedShortcuts = sortShortcuts(state.shortcuts);
      const originalTargetGroup = orderedShortcuts.filter((item) => shortcutCategoryKey(item) === targetKey);
      const targetGroup = originalTargetGroup.filter((item) => item.id !== shortcutId);
      const insertIndex = clamp(target.index, 0, targetGroup.length);
      const nextTargetGroup = [
        ...targetGroup.slice(0, insertIndex),
        { ...shortcut, categoryId: targetKey },
        ...targetGroup.slice(insertIndex),
      ];
      const updates = new Map<string, Partial<Shortcut>>();

      if (sourceKey !== targetKey) {
        orderedShortcuts
          .filter((item) => shortcutCategoryKey(item) === sourceKey && item.id !== shortcutId)
          .forEach((item, index) => {
            updates.set(item.id, { sortOrder: index });
          });
      }

      nextTargetGroup.forEach((item, index) => {
        updates.set(item.id, { categoryId: targetKey, sortOrder: index });
      });

      updateConfig({
        shortcuts: state.shortcuts.map((item) =>
          updates.has(item.id) ? { ...item, ...updates.get(item.id) } : item
        ),
      });
      if (sourceKey !== targetKey) setActiveFolderId(null);
      void useConfigStore.getState().save();
    },
    [updateConfig]
  );

  const updateShortcutDrag = useCallback(
    (pointerId: number, clientX: number, clientY: number) => {
      const drag = shortcutDragRef.current;
      if (!drag || drag.pointerId !== pointerId) return false;

      const distance = Math.hypot(clientX - drag.startX, clientY - drag.startY);
      if (!drag.dragging && distance < SHORTCUT_DRAG_THRESHOLD) return false;

      drag.dragging = true;
      drag.x = clientX;
      drag.y = clientY;
      shortcutDragRef.current = drag;
      setShortcutDragPreview({
        shortcut: drag.shortcut,
        x: drag.x,
        y: drag.y,
        dragging: true,
      });
      setDropTargetId(findShortcutDropTarget(clientX, clientY, drag.shortcut)?.categoryId ?? null);
      return true;
    },
    [findShortcutDropTarget]
  );

  const finishShortcutDrag = useCallback(
    (pointerId: number, clientX: number, clientY: number) => {
      const drag = shortcutDragRef.current;
      if (!drag || drag.pointerId !== pointerId) return false;

      if (drag.source.hasPointerCapture(pointerId)) {
        drag.source.releasePointerCapture(pointerId);
      }

      const target = drag.dragging ? findShortcutDropTarget(clientX, clientY, drag.shortcut) : null;
      shortcutDragRef.current = null;
      setShortcutDragPreview(null);
      setDropTargetId(null);

      if (!drag.dragging) return false;

      suppressShortcutClickRef.current = drag.shortcut.id;
      window.setTimeout(() => {
        if (suppressShortcutClickRef.current === drag.shortcut.id) {
          suppressShortcutClickRef.current = null;
        }
      }, 0);

      if (target) {
        applyShortcutDrop(drag.shortcut.id, target);
      }

      return true;
    },
    [applyShortcutDrop, findShortcutDropTarget]
  );

  const cancelShortcutDrag = useCallback((pointerId: number) => {
    const drag = shortcutDragRef.current;
    if (!drag || drag.pointerId !== pointerId) return false;

    if (drag.source.hasPointerCapture(pointerId)) {
      drag.source.releasePointerCapture(pointerId);
    }

    shortcutDragRef.current = null;
    setShortcutDragPreview(null);
    setDropTargetId(null);
    return true;
  }, []);

  const handleShortcutPointerDown = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>, shortcut: Shortcut) => {
      if (event.button !== 0) return;

      clearShortcutWindowListeners();
      event.currentTarget.setPointerCapture(event.pointerId);
      shortcutDragRef.current = {
        pointerId: event.pointerId,
        shortcut,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        dragging: false,
        source: event.currentTarget,
      };

      const move = (nativeEvent: PointerEvent) => {
        if (updateShortcutDrag(nativeEvent.pointerId, nativeEvent.clientX, nativeEvent.clientY)) {
          nativeEvent.preventDefault();
        }
      };
      const up = (nativeEvent: PointerEvent) => {
        clearShortcutWindowListeners();
        if (finishShortcutDrag(nativeEvent.pointerId, nativeEvent.clientX, nativeEvent.clientY)) {
          nativeEvent.preventDefault();
        }
      };
      const cancel = (nativeEvent: PointerEvent) => {
        clearShortcutWindowListeners();
        cancelShortcutDrag(nativeEvent.pointerId);
      };

      shortcutWindowListenersRef.current = { move, up, cancel };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up, { passive: false });
      window.addEventListener('pointercancel', cancel);
    },
    [cancelShortcutDrag, clearShortcutWindowListeners, finishShortcutDrag, updateShortcutDrag]
  );

  const handleShortcutPointerMove = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (updateShortcutDrag(event.pointerId, event.clientX, event.clientY)) {
        event.preventDefault();
      }
    },
    [updateShortcutDrag]
  );

  const finishShortcutPointer = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      clearShortcutWindowListeners();
      if (finishShortcutDrag(event.pointerId, event.clientX, event.clientY)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    [clearShortcutWindowListeners, finishShortcutDrag]
  );

  const cancelShortcutPointer = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
    clearShortcutWindowListeners();
    cancelShortcutDrag(event.pointerId);
  }, [cancelShortcutDrag, clearShortcutWindowListeners]);

  const openSettings = useCallback((section: string, focusQuickAdd = false) => {
    setSettingsSection(section);
    setAutoFocusQuickAdd(focusQuickAdd);
    setShowSettings(true);
  }, []);

  const closeSettings = useCallback(() => {
    setShowSettings(false);
    setAutoFocusQuickAdd(false);
  }, []);

  const handleShortcutClick = useCallback((event: MouseEvent<HTMLButtonElement>, shortcut: Shortcut) => {
    if (suppressShortcutClickRef.current === shortcut.id) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    openShortcut(shortcut);
  }, []);

  const shortcutDragHandlers = useMemo<ShortcutDragHandlers>(
    () => ({
      onPointerDown: handleShortcutPointerDown,
      onPointerMove: handleShortcutPointerMove,
      onPointerUp: finishShortcutPointer,
      onPointerCancel: cancelShortcutPointer,
    }),
    [cancelShortcutPointer, finishShortcutPointer, handleShortcutPointerDown, handleShortcutPointerMove]
  );

  const moveFreeItem = useCallback(
    (id: LayoutItemId, item: FreeLayoutItem) => {
      const state = useConfigStore.getState().config;
      const defaults = getDefaultFreeItems(state.shortcuts, state.shortcutCategories, state.layout);
      updateConfig({
        layout: {
          ...state.layout,
          freeItems: {
            ...defaults,
            ...(state.layout.freeItems ?? {}),
            [id]: item,
          },
        },
      });
      void useConfigStore.getState().save();
    },
    [updateConfig]
  );

  return (
    <div
      ref={pageRef}
      data-surface-theme={surfaceTheme}
      data-surface-backdrop={usesSolidGlass ? 'solid' : 'media'}
      className="relative h-full w-full overflow-hidden text-white"
    >
      <BackgroundLayer />
      {needsThemeScrim && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: surfaceTheme === 'dark'
              ? 'rgba(7, 11, 22, 0.58)'
              : 'rgba(239, 245, 252, 0.84)',
          }}
        />
      )}

      <main className="relative z-10 h-full w-full px-5 py-10">
        <FreeBlock
          id="time"
          item={freeItems.time}
          editMode={editMode}
          containerRef={pageRef}
          onMoveEnd={moveFreeItem}
        >
          <div
            className="flex h-full flex-col items-center justify-center text-center select-none"
            style={{ fontFamily: clockConfig.fontFamily }}
          >
            <div
              className="leading-none"
              style={{
                color: clockInk,
                fontSize: clockConfig.fontSize,
                fontWeight: clockConfig.fontWeight,
                letterSpacing: '-0.035em',
                textShadow: surfaceTheme === 'dark'
                  ? '0 2px 8px rgba(0, 0, 0, 0.35)'
                  : '0 1px 0 rgba(255, 255, 255, 0.32)',
              }}
            >
              {timeStr}
            </div>
            {(clockConfig.showDate || clockConfig.showWeekday || clockConfig.showLunarDate) && (
              <div
                className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                style={{
                  color: clockInk,
                  fontSize: clockConfig.dateFontSize,
                  fontWeight: 500,
                  letterSpacing: '0.01em',
                  opacity: surfaceTheme === 'dark' ? 0.76 : 0.68,
                }}
              >
                {clockConfig.showDate && <span>{dateStr}</span>}
                {clockConfig.showWeekday && <span>{weekdayStr}</span>}
                {clockConfig.showLunarDate && lunarDateStr && <span>{lunarDateStr}</span>}
              </div>
            )}
          </div>
        </FreeBlock>

        <FreeBlock
          id="search"
          item={freeItems.search}
          editMode={editMode}
          containerRef={pageRef}
          onMoveEnd={moveFreeItem}
        >
          <div className="h-full w-full">
            <SearchBar surfaceTheme={surfaceTheme} />
          </div>
        </FreeBlock>

        {categoryFolders.map(({ category, links }) => {
          const itemId = getCategoryLayoutId(category.id);
          return (
            <FreeBlock
              key={category.id}
              id={itemId}
              item={freeItems[itemId]}
              editMode={editMode}
              containerRef={pageRef}
              onMoveEnd={moveFreeItem}
            >
              <div ref={setFolderRef(category.id)} className="h-full w-full">
                <FolderTile
                  category={category}
                  links={links}
                  active={activeFolderId === category.id}
                  dropActive={dropTargetId === category.id}
                  showLabel={layout.showFolderLabels}
                  onOverflowClick={() => setActiveFolderId((current) => current === category.id ? null : category.id)}
                  dragHandlers={shortcutDragHandlers}
                  onShortcutClick={handleShortcutClick}
                />
              </div>
            </FreeBlock>
          );
        })}

        {ungroupedLinks.map((shortcut) => {
          const itemId = getShortcutLayoutId(shortcut.id);
          return (
            <FreeBlock
              key={shortcut.id}
              id={itemId}
              item={freeItems[itemId]}
              editMode={editMode}
              containerRef={pageRef}
              onMoveEnd={moveFreeItem}
            >
              <LinkTile
                shortcut={shortcut}
                dragHandlers={shortcutDragHandlers}
                onShortcutClick={handleShortcutClick}
              />
            </FreeBlock>
          );
        })}

        {activeFolder && (
          <div
            className="absolute z-30 max-h-[min(430px,70vh)] w-[min(420px,calc(100vw-32px))] overflow-y-auto rounded-xl border border-white/[0.12] bg-zinc-950/[0.78] p-4 shadow-2xl backdrop-blur-xl"
            style={{
              left: `${freeItems[getCategoryLayoutId(activeFolder.category.id)].x}%`,
              top: `min(calc(${freeItems[getCategoryLayoutId(activeFolder.category.id)].y}% + ${layout.folderSize / 2 + (layout.showFolderLabels ? 46 : 16)}px), calc(100vh - 440px))`,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-white/[0.82]">{activeFolder.category.name}</div>
                <div className="text-xs text-white/[0.42]">{activeFolder.links.length} 个链接</div>
              </div>
              <button
                type="button"
                onClick={() => setActiveFolderId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/[0.45] transition-colors hover:bg-white/10 hover:text-white"
                aria-label="关闭文件夹"
                title="关闭"
              >
                <X size={15} />
              </button>
            </div>
            <div
              ref={activeFolderListRef}
              className="flex flex-wrap gap-3"
              data-shortcut-drop-container="true"
              data-category-id={activeFolder.category.id}
            >
              {activeFolder.links.map((shortcut) => {
                const size = getShortcutDisplaySize(layout, shortcut.displayMode);
                return (
                  <div key={shortcut.id} style={{ width: size.width, height: size.height }}>
                    <LinkTile
                      shortcut={shortcut}
                      dragHandlers={shortcutDragHandlers}
                      onShortcutClick={handleShortcutClick}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {shortcutDragPreview?.dragging && <ShortcutDragGhost preview={shortcutDragPreview} />}

      {!showSettings && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openSettings('links', true)}
            className={floatingActionClass}
            title="快速添加链接"
            aria-label="快速添加链接"
          >
            <Plus size={19} />
          </button>
          <button
            type="button"
            onClick={() => openSettings('general')}
            className={floatingActionClass}
            title="设置"
            aria-label="打开设置"
          >
            <Settings size={18} />
          </button>
        </div>
      )}

      {showSettings && (
        <SettingsPanel
          initialSection={settingsSection}
          autoFocusQuickAdd={autoFocusQuickAdd}
          onClose={() => { closeSettings(); void save(); }}
        />
      )}
    </div>
  );
}
