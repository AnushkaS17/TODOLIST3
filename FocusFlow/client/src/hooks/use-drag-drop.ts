import { useState, useCallback } from 'react';
import type { DragItem } from '@/types';

export function useDragDrop() {
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);
  const [dragOverQuadrant, setDragOverQuadrant] = useState<string | null>(null);

  const handleDragStart = useCallback((item: DragItem) => {
    setDraggedItem(item);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedItem(null);
    setDragOverQuadrant(null);
  }, []);

  const handleDragOver = useCallback((quadrant: string) => {
    setDragOverQuadrant(quadrant);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverQuadrant(null);
  }, []);

  const handleDrop = useCallback((targetQuadrant: string, onDrop?: (item: DragItem, target: string) => void) => {
    if (draggedItem && onDrop) {
      onDrop(draggedItem, targetQuadrant);
    }
    setDraggedItem(null);
    setDragOverQuadrant(null);
  }, [draggedItem]);

  return {
    draggedItem,
    dragOverQuadrant,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  };
}
