import { useCallback, useRef, useState } from "react";

/**
 * Hook for drag-to-select interaction on a slot grid.
 * First cell determines mode: if it was selected → deselect mode, else → select mode.
 */
export function useDragSelect(selectedSlots, onSelectionChange) {
  const [isDragging, setIsDragging] = useState(false);
  const dragMode = useRef(null); // 'select' or 'deselect'
  const draggedSlots = useRef(new Set());

  const handlePointerDown = useCallback(
    (slotId) => {
      const isSelected = selectedSlots.has(slotId);
      dragMode.current = isSelected ? "deselect" : "select";
      draggedSlots.current = new Set([slotId]);
      setIsDragging(true);

      const next = new Set(selectedSlots);
      if (dragMode.current === "select") {
        next.add(slotId);
      } else {
        next.delete(slotId);
      }
      onSelectionChange(next);
    },
    [selectedSlots, onSelectionChange],
  );

  const handlePointerEnter = useCallback(
    (slotId) => {
      if (!isDragging) return;
      if (draggedSlots.current.has(slotId)) return;
      draggedSlots.current.add(slotId);

      const next = new Set(selectedSlots);
      if (dragMode.current === "select") {
        next.add(slotId);
      } else {
        next.delete(slotId);
      }
      onSelectionChange(next);
    },
    [isDragging, selectedSlots, onSelectionChange],
  );

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
    dragMode.current = null;
    draggedSlots.current = new Set();
  }, []);

  return {
    isDragging,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerEnter: handlePointerEnter,
      onPointerUp: handlePointerUp,
    },
  };
}
