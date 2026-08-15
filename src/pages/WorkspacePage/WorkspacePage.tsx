/**
 * Workspace Page - main container for document viewing, annotation, and operations
 * Handles document loading, page navigation, and comment/annotation management
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { useCanPerform } from '../../features/rbac';
import { DocumentViewer } from './DocumentViewer';
import { AnnotationsPanel } from './AnnotationsPanel';
import { DocumentToolbar } from './DocumentToolbar';
import { fetchDocument, fetchDocumentComments, fetchDocumentAnnotations } from './documentApi';
import { editDocument } from './documentOperations';
import type { Document, Comment, Annotation } from '../../types';
import '../../styles/WorkspacePage.css';

export default function WorkspacePage() {
  const { documentId } = useParams<{ documentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = useCanPerform(user, 'edit', 'documents');
  const canDelete = useCanPerform(user, 'delete', 'documents');

  const [document, setDocument] = useState<Document | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [comments, setComments] = useState<Comment[]>([]);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editDraft, setEditDraft] = useState({ text: '', x: 120, y: 120 });

  /**
   * Load document and its annotations on mount
   */
  useEffect(() => {
    const loadDocument = async () => {
      if (!documentId) {
        setError('Document ID not provided');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const doc = await fetchDocument(documentId);
        setDocument(doc);

        const fetchedComments = await fetchDocumentComments(documentId);
        setComments(fetchedComments);

        const fetchedAnnotations = await fetchDocumentAnnotations(documentId);
        setAnnotations(fetchedAnnotations);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load document');
      } finally {
        setIsLoading(false);
      }
    };

    loadDocument();
  }, [documentId]);

  const handleAddComment = (text: string) => {
    if (!document) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      documentId: document.id,
      pageNumber: currentPage,
      text,
      author: user?.name || 'Unknown',
      createdDate: new Date().toISOString(),
      resolved: false,
    };

    setComments([...comments, newComment]);
  };

  const startEditMode = () => {
    setEditDraft({ text: 'Edit this document text', x: 120, y: 120 });
    setIsEditMode(true);
  };

  const handleSaveDocumentEdit = async () => {
    if (!document || !editDraft.text.trim()) {
      setNotification({ type: 'error', message: 'Document text cannot be empty.' });
      return;
    }

    const recordId = document.recordId ?? document.id.replace('doc-', 'record-');
    const result = await editDocument(
      document.id,
      currentPage,
      editDraft.text.trim(),
      { x: editDraft.x, y: editDraft.y },
      recordId,
      { fontSize: 16, color: '#111827' }
    );

    if (result.success) {
      setNotification({ type: 'success', message: 'Document edit saved successfully.' });
      setIsEditMode(false);
      setEditDraft({ text: '', x: 120, y: 120 });
    } else {
      setNotification({ type: 'error', message: result.error || 'Document edit failed.' });
    }
  };

  const handleCancelDocumentEdit = () => {
    setIsEditMode(false);
    setEditDraft({ text: '', x: 120, y: 120 });
  };

  if (error && !document) {
    return (
      <div className="workspace-page error-state">
        <div className="error-container">
          <h2>Error Loading Document</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/records')} className="btn-back">
            Back to Records
          </button>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="workspace-page loading-state">
        <div className="loading-container">
          <div className="spinner" />
          <p>Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-page">
      <header className="workspace-header">
        <div className="header-left">
          <button onClick={() => navigate('/records')} className="btn-back">
            ← Back to Records
          </button>
          <div className="document-info">
            <h1>{document.name}</h1>
            <p className="doc-meta">
              {document.pageCount} pages • {Math.round(document.size / 1024 / 1024)} MB • {document.mimeType}
            </p>
          </div>
        </div>
        <div className="header-right">
          <span className="user-badge">{user?.name} ({user?.role})</span>
        </div>
      </header>

      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
          <button
            onClick={() => setNotification(null)}
            className="notification-close"
          >
            ✕
          </button>
        </div>
      )}

      <div className="workspace-toolbar-container">
        <DocumentToolbar
          document={document}
          currentPage={currentPage}
          canEdit={canEdit}
          canDelete={canDelete}
          onOperationComplete={(success, message) => {
            setNotification({
              type: success ? 'success' : 'error',
              message,
            });
            // Auto-hide after 4 seconds
            setTimeout(() => setNotification(null), 4000);
          }}
          onStartEditMode={startEditMode}
        />
      </div>

      <div className="workspace-body">
        <div className="viewer-section">
          {isLoading ? (
            <div className="viewer-placeholder">
              <p>Loading page content...</p>
            </div>
          ) : (
            <DocumentViewer
              document={document}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              isEditMode={isEditMode}
              editDraft={editDraft}
              onEditDraftChange={setEditDraft}
              onSaveEdit={handleSaveDocumentEdit}
              onCancelEdit={handleCancelDocumentEdit}
            />
          )}
        </div>

        <div className="annotations-section">
          <AnnotationsPanel
            documentId={document.id}
            currentPage={currentPage}
            comments={comments}
            annotations={annotations}
            onCommentAdd={handleAddComment}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
