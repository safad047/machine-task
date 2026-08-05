"use client";

import { useState, useSyncExternalStore } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, TrashIcon } from "lucide-react";

import {
  filterTemplates,
  filtersEqual,
  readSavedFilters,
  toSavedFilter,
  writeSavedFilters,
  type SavedFilter,
} from "@/lib/customers/saved-filters";
import type { CustomerFilters } from "@/lib/customers/use-customer-filters";
import { cn } from "@/lib/utils";

import { FilterSection, SectionAction, FILTER_INPUT } from "./filter-sections";

const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});

const restrictToParentElement: Modifier = ({
  draggingNodeRect,
  containerNodeRect,
  transform,
}) => {
  if (!draggingNodeRect || !containerNodeRect) return transform;

  const top = containerNodeRect.top - draggingNodeRect.top;
  const bottom =
    containerNodeRect.top + containerNodeRect.height - (draggingNodeRect.top + draggingNodeRect.height);

  return {
    ...transform,
    y: Math.min(Math.max(transform.y, top), bottom),
  };
};

export function SavedFilters({
  current,
  onApply,
}: {
  current: CustomerFilters;
  onApply: (filters: CustomerFilters) => void;
}) {
  // Lazy initialiser: localStorage is read once on mount, never during SSR.
  const [saved, setSaved] = useState<SavedFilter[]>(readSavedFilters);
  const [name, setName] = useState("");
  const [naming, setNaming] = useState(false);


  const templates = filterTemplates();
  const hasFilters = !filtersEqual(current, {
    search: current.search,
    status: [],
    company: [],
    phone: "",
    email: "",
    from: undefined,
    to: undefined,
  });

  const persist = (next: SavedFilter[]) => {
    setSaved(next);
    writeSavedFilters(next);
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // localStorage is client-only, so the server renders no saved rows. Holding
  // them back until after hydration keeps the two trees identical.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const dragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const from = saved.findIndex((item) => item.id === active.id);
    const to = saved.findIndex((item) => item.id === over.id);
    if (from === -1 || to === -1) return;

    persist(arrayMove(saved, from, to));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    persist([...saved, toSavedFilter(trimmed, current)]);
    setName("");
    setNaming(false);
  };

  return (
    <FilterSection
      title="Saved views"
      className="border-b-0"
      action={
        hasFilters && !naming ? (
          <SectionAction onClick={() => setNaming(true)}>+ Save</SectionAction>
        ) : null
      }
    >
      {naming ? (
        <form onSubmit={submit} className="mb-2 flex gap-1.5">
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setNaming(false)}
            placeholder="View name…"
            aria-label="Saved view name"
            className={cn(FILTER_INPUT, "font-sans")}
          />
          <button
            type="submit"
            className="rounded-[5px] border border-amber bg-amber px-2.5 text-[12px] font-semibold text-primary-foreground"
          >
            Save
          </button>
        </form>
      ) : null}

      {/* Templates are derived, not persisted, so they have no user-defined
          order and stay outside the sortable context. */}
      {templates.map((view) => {
        const active = filtersEqual(current, view.filters);
        return (
          <div key={view.id} className={rowClass(active)}>
            <button
              type="button"
              onClick={() => onApply(view.filters)}
              aria-current={active ? "true" : undefined}
              className="flex-1 px-2 py-[7px] text-left"
            >
              {view.name}
            </button>
          </div>
        );
      })}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        autoScroll={false}
        onDragEnd={dragEnd}
      >
        <SortableContext
          items={saved.map((view) => view.id)}
          strategy={verticalListSortingStrategy}
        >
          <div>
            {mounted
              ? saved.map((view) => (
                  <SortableSavedFilter
                    key={view.id}
                    view={view}
                    active={filtersEqual(current, view.filters)}
                    onApply={() => onApply(view.filters)}
                    onDelete={() => persist(saved.filter((item) => item.id !== view.id))}
                  />
                ))
              : null}
          </div>
        </SortableContext>
      </DndContext>
    </FilterSection>
  );
}

const rowClass = (active: boolean) =>
  cn(
    "flex items-center rounded-[5px] text-[13px]",
    active ? "bg-amber-dim text-foreground" : "text-muted-foreground",
    !active && "hover:bg-secondary hover:text-foreground",
  );

function SortableSavedFilter({
  view,
  active,
  onApply,
  onDelete,
}: {
  view: SavedFilter;
  active: boolean;
  onApply: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: view.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(rowClass(active), isDragging && "relative z-10 opacity-50")}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${view.name}`}
        className="grid size-6 shrink-0 cursor-grab touch-none place-items-center text-muted-foreground hover:text-foreground focus:outline-none focus-visible:text-foreground"
      >
        <GripVerticalIcon className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={onApply}
        aria-current={active ? "true" : undefined}
        className="flex-1 py-[7px] text-left"
      >
        {view.name}
      </button>
      <button
        type="button"
        aria-label={`Delete ${view.name}`}
        onClick={onDelete}
        className="grid size-7 shrink-0 place-items-center rounded-[5px] text-muted-foreground hover:text-brick"
      >
        <TrashIcon className="size-3.5" />
      </button>
    </div>
  );
}
