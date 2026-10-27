'use client';

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { DotsSixVerticalIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface SortableRowProps {
  id: string;
  name: string;
  children: ReactNode;
}

function SortableRow({ id, name, children }: SortableRowProps) {
  const t = useTranslations('adminCommon');
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${String(Math.round(transform.x))}px, ${String(Math.round(transform.y))}px, 0)`
          : undefined,
        transition,
      }}
      className={cn(
        'flex items-center gap-2 border-t border-line bg-surface first:border-t-0',
        isDragging && 'relative z-10 shadow-overlay',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={t('dragHandle', { name })}
        className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center text-ink-muted hover:text-ink active:cursor-grabbing"
      >
        <DotsSixVerticalIcon aria-hidden weight="bold" className="size-5" />
      </button>
      <div className="min-w-0 flex-1 py-2 pr-3">{children}</div>
    </li>
  );
}

export interface SortableListProps<T> {
  label: string;
  items: readonly T[];
  getId: (item: T) => string;
  /** The item's name, read out by the drag handle and the move announcements. */
  getName: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** The full new order of ids; save it with the resource's reorder endpoint. */
  onReorder: (ids: string[]) => void;
}

/** A list ordered by dragging, by mouse, touch or keyboard (Space to lift, arrows to move, Space to drop). */
export function SortableList<T>({
  label,
  items,
  getId,
  getName,
  renderItem,
  onReorder,
}: SortableListProps<T>) {
  const t = useTranslations('adminCommon');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = items.map(getId);
  const nameOf = (id: string | number) => {
    const item = items.find((candidate) => getId(candidate) === String(id));
    return item ? getName(item) : '';
  };
  const positionOf = (id: string | number) => ids.indexOf(String(id)) + 1;

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: { draggable: t('dragInstructions') },
        announcements: {
          onDragStart: ({ active }) => t('dragStart', { name: nameOf(active.id) }),
          onDragOver: ({ active, over }) =>
            over
              ? t('dragOver', { name: nameOf(active.id), position: positionOf(over.id) })
              : undefined,
          onDragEnd: ({ active, over }) =>
            over
              ? t('dragEnd', { name: nameOf(active.id), position: positionOf(over.id) })
              : undefined,
          onDragCancel: ({ active }) => t('dragCancel', { name: nameOf(active.id) }),
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul aria-label={label} className="overflow-hidden rounded-md border border-line bg-surface">
          {items.map((item) => (
            <SortableRow key={getId(item)} id={getId(item)} name={getName(item)}>
              {renderItem(item)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
