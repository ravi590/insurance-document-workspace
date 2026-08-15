/**
 * Document Viewer Component - renders a single PDF page
 * Handles page navigation and zoom controls
 */

import { useState, useEffect, useRef } from 'react';
import { GlobalWorkerOptions, RenderingCancelledException } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Document } from '../../types';
import { documentService } from '../../services/DocumentService';
import '../../styles/DocumentViewer.css';

// PDF.js requires an explicit worker URL when bundled by Vite.
GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface DocumentViewerProps {
  document: Document;
  currentPage: number;
  onPageChange: (page: number) => void;
  isEditMode?: boolean;
  editDraft?: { text: string; x: number; y: number };
  onEditDraftChange?: (draft: { text: string; x: number; y: number }) => void;
  onSaveEdit?: () => void;
  onCancelEdit?: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  document,
  currentPage,
  onPageChange,
  isEditMode = false,
  editDraft,
  onEditDraftChange,
  onSaveEdit,
  onCancelEdit,
}) => {
  const [zoom, setZoom] = useState(100);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pageSurfaceRef = useRef<HTMLDivElement>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const dragState = useRef<{ offsetX: number; offsetY: number } | null>(null);

  /**
   * Render only the active PDF page. Cancelling the previous task prevents an
   * outdated page or zoom render from painting over the latest canvas state.
   */
  useEffect(() => {
    let isCurrent = true;

    const renderPage = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const pdfDoc = documentService.getLoadedPdfDocument(document.id);
        if (!pdfDoc) {
          throw new Error('Document not loaded');
        }

        const canvas = canvasRef.current;
        if (!canvas) {
          return;
        }

        renderTaskRef.current?.cancel();

        const page = await pdfDoc.pdfDocument.getPage(currentPage);
        const viewport = page.getViewport({ scale: zoom / 100 });
        const outputScale = window.devicePixelRatio || 1;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas rendering is not available');
        }

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const renderTask = page.render({
          canvas,
          canvasContext: ctx,
          transform: outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0],
          viewport,
        });
        renderTaskRef.current = renderTask;
        await renderTask.promise;

      } catch (err) {
        if (!(err instanceof RenderingCancelledException) && isCurrent) {
          setError(err instanceof Error ? err.message : 'Failed to render page');
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    renderPage();

    return () => {
      isCurrent = false;
      renderTaskRef.current?.cancel();
    };
  }, [document.id, currentPage, zoom]);

  const goToNextPage = () => {
    if (currentPage < document.pageCount) {
      onPageChange(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const goToFirstPage = () => {
    onPageChange(1);
  };

  const goToLastPage = () => {
    onPageChange(document.pageCount);
  };

  const handleOverlayMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode || !editDraft || !onEditDraftChange) return;

    const rect = pageSurfaceRef.current?.getBoundingClientRect();
    if (!rect) return;

    const scale = zoom / 100;

    dragState.current = {
      offsetX: event.clientX - rect.left - editDraft.x * scale,
      offsetY: event.clientY - rect.top - editDraft.y * scale,
    };
  };

  useEffect(() => {
    if (!isEditMode) {
      dragState.current = null;
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (!dragState.current || !pageSurfaceRef.current || !editDraft || !onEditDraftChange) return;

      const rect = pageSurfaceRef.current.getBoundingClientRect();
      const scale = zoom / 100;
      const nextX = Math.max(12, Math.min((event.clientX - rect.left - dragState.current.offsetX) / scale, rect.width / scale - 140));
      const nextY = Math.max(12, Math.min((event.clientY - rect.top - dragState.current.offsetY) / scale, rect.height / scale - 50));

      onEditDraftChange({ ...editDraft, x: nextX, y: nextY });
    };

    const handleMouseUp = () => {
      dragState.current = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isEditMode, editDraft, onEditDraftChange, zoom]);

  return (
    <div className="document-viewer">
      {/* Toolbar */}
      <div className="viewer-toolbar">
        <div className="toolbar-controls">
          <button
            onClick={goToFirstPage}
            disabled={currentPage === 1 || isLoading}
            title="First page"
          >
            ⏮ First
          </button>
          <button
            onClick={goToPreviousPage}
            disabled={currentPage === 1 || isLoading}
            title="Previous page"
          >
            ◀ Prev
          </button>

          <div className="page-input-group">
            <span>Page</span>
            <input
              type="number"
              min="1"
              max={document.pageCount}
              value={currentPage}
              onChange={(e) => {
                const page = parseInt(e.target.value, 10);
                if (page >= 1 && page <= document.pageCount) {
                  onPageChange(page);
                }
              }}
              disabled={isLoading}
            />
            <span>of {document.pageCount}</span>
          </div>

          <button
            onClick={goToNextPage}
            disabled={currentPage === document.pageCount || isLoading}
            title="Next page"
          >
            Next ▶
          </button>
          <button
            onClick={goToLastPage}
            disabled={currentPage === document.pageCount || isLoading}
            title="Last page"
          >
            Last ⏭
          </button>
        </div>

        <div className="toolbar-zoom">
          <button
            onClick={() => setZoom(Math.max(50, zoom - 10))}
            disabled={zoom <= 50}
            title="Zoom out"
          >
            −
          </button>
          <span>{zoom}%</span>
          <button
            onClick={() => setZoom(Math.min(200, zoom + 10))}
            disabled={zoom >= 200}
            title="Zoom in"
          >
            +
          </button>
          <button
            onClick={() => setZoom(100)}
            disabled={zoom === 100}
            title="Fit to width"
          >
            Fit
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="viewer-canvas-container">
        {error && <div className="viewer-error">{error}</div>}
        {isLoading && <div className="viewer-loading">Loading page...</div>}

        <div className="document-page-surface" ref={pageSurfaceRef}>
          <canvas ref={canvasRef} className="viewer-canvas" />

          {isEditMode && editDraft && (
            <>
            <div
              style={{
                position: 'absolute',
                left: `${editDraft.x * (zoom / 100)}px`,
                top: `${editDraft.y * (zoom / 100)}px`,
                width: `${220 * (zoom / 100)}px`,
                zIndex: 2,
                cursor: 'move',
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #d1d5db',
                borderRadius: 8,
                padding: 8,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }}
              onMouseDown={handleOverlayMouseDown}
            >
              <textarea
                value={editDraft.text}
                onChange={(event) => onEditDraftChange?.({ ...editDraft, text: event.target.value })}
                rows={3}
                style={{
                  width: '100%',
                  resize: 'vertical',
                  border: '1px solid #cbd5e1',
                  borderRadius: 6,
                  padding: 8,
                  fontSize: 16,
                  color: '#111827',
                }}
              />
            </div>

            <div style={{ position: 'absolute', right: 16, top: 16, zIndex: 3, display: 'flex', gap: 8 }}>
              <button onClick={onSaveEdit} className="btn-primary">Save</button>
              <button onClick={onCancelEdit} className="btn-secondary">Cancel</button>
            </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
