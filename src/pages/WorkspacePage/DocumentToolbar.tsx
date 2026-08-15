/**
 * Document Toolbar - exposes document operations
 * Provides UI for Split, Merge, Delete, Edit operations
 * All operations send JSON, never document binary
 */

import { useState } from 'react';
import type { Document } from '../../types';
import {
  splitDocument,
  deleteDocument
} from './documentOperations';
import '../../styles/DocumentToolbar.css';

export interface DocumentToolbarProps {
  document: Document;
  currentPage: number;
  canEdit: boolean;
  canDelete: boolean;
  onOperationComplete: (success: boolean, message: string) => void;
  onStartEditMode: () => void;
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  document,
  currentPage,
  canEdit,
  canDelete,
  onOperationComplete,
  onStartEditMode,
}) => {
  const [showOperations, setShowOperations] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSplitDialog, setShowSplitDialog] = useState(false);
  const [splitPage, setSplitPage] = useState(currentPage);

  const handleSplitDocument = async () => {
    if (splitPage < 1 || splitPage >= document.pageCount) {
      onOperationComplete(false, 'Invalid page number');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await splitDocument(document.id, splitPage, document.id.replace('doc-', 'record-'));
      if (result.success) {
        onOperationComplete(true, `Document split at page ${splitPage}. New document ID: ${result.newDocumentId}`);
        setShowSplitDialog(false);
      } else {
        onOperationComplete(false, result.error || 'Split failed');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteDocument = async () => {
    if (!window.confirm('Are you sure you want to delete this document? This cannot be undone.')) {
      return;
    }

    setIsProcessing(true);
    try {
      const result = await deleteDocument(document.id, document.id.replace('doc-', 'record-'));
      if (result.success) {
        onOperationComplete(true, 'Document deleted successfully');
      } else {
        onOperationComplete(false, result.error || 'Delete failed');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEditDocument = () => {
    if (!canEdit) return;
    onStartEditMode();
  };

  return (
    <div className="document-toolbar">
      <button
        onClick={() => setShowOperations(!showOperations)}
        disabled={isProcessing}
        className="btn-operations"
      >
        ⚙ Operations
      </button>

      {showOperations && (
        <div className="operations-menu">
          <h4>Document Operations</h4>

          <button
            onClick={() => setShowSplitDialog(true)}
            disabled={!canEdit || isProcessing}
            className="op-btn split"
          >
            📄 Split Document
          </button>

          <button
            onClick={handleEditDocument}
            disabled={!canEdit || isProcessing}
            className="op-btn edit"
          >
            ✏ Edit Document
          </button>

          <button
            onClick={handleDeleteDocument}
            disabled={!canDelete || isProcessing}
            className="op-btn delete"
          >
            🗑 Delete Document
          </button>

          {showSplitDialog && (
            <div className="operation-dialog">
              <div className="dialog-content">
                <h5>Split Document</h5>
                <p>Split after page:</p>
                <input
                  type="number"
                  min="1"
                  max={document.pageCount - 1}
                  value={splitPage}
                  onChange={(e) => setSplitPage(parseInt(e.target.value, 10))}
                  disabled={isProcessing}
                />
                <div className="dialog-actions">
                  <button
                    onClick={handleSplitDocument}
                    disabled={isProcessing}
                    className="btn-primary"
                  >
                    Split
                  </button>
                  <button
                    onClick={() => setShowSplitDialog(false)}
                    disabled={isProcessing}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
