/**
 * Annotations Panel Component - displays comments and annotations for current page
 * Shows all page-level annotations and allows adding new comments
 */

import React, { useState } from 'react';
import type { Comment, Annotation } from '../../types';
import '../../styles/AnnotationsPanel.css';

export interface AnnotationsPanelProps {
  documentId: string;
  currentPage: number;
  comments: Comment[];
  annotations: Annotation[];
  onCommentAdd: (text: string) => void;
  isLoading: boolean;
}

export const AnnotationsPanel: React.FC<AnnotationsPanelProps> = ({
  currentPage,
  comments,
  annotations,
  onCommentAdd,
  isLoading,
}) => {
  const [commentText, setCommentText] = useState('');

  // Filter for current page
  const pageComments = comments.filter((c) => c.pageNumber === currentPage);
  const pageAnnotations = annotations.filter((a) => a.pageNumber === currentPage);

  const handleAddComment = () => {
    if (commentText.trim()) {
      onCommentAdd(commentText);
      setCommentText('');
    }
  };

  return (
    <div className="annotations-panel">
      <div className="panel-header">
        <h3>Page {currentPage} Annotations</h3>
        <span className="annotation-count">
          {pageComments.length + pageAnnotations.length}
        </span>
      </div>

      <div className="panel-content">
        {/* Add Comment Section */}
        <div className="add-comment-section">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add comment for this page..."
            disabled={isLoading}
            rows={3}
          />
          <button
            onClick={handleAddComment}
            disabled={!commentText.trim() || isLoading}
            className="btn-add-comment"
          >
            Add Comment
          </button>
        </div>

        {/* Comments List */}
        {pageComments.length > 0 && (
          <div className="comments-section">
            <h4>Comments ({pageComments.length})</h4>
            <div className="comments-list">
              {pageComments.map((comment) => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-header">
                    <span className="comment-author">{comment.author}</span>
                    <span className="comment-date">
                      {new Date(comment.createdDate).toLocaleDateString()}
                    </span>
                    {comment.resolved && <span className="badge-resolved">Resolved</span>}
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Annotations List */}
        {pageAnnotations.length > 0 && (
          <div className="annotations-section">
            <h4>Annotations ({pageAnnotations.length})</h4>
            <div className="annotations-list">
              {pageAnnotations.map((annotation) => (
                <div key={annotation.id} className="annotation-item">
                  <div className="annotation-header">
                    <span className="annotation-type">{annotation.type}</span>
                    <span
                      className="annotation-color"
                      style={{ backgroundColor: annotation.color }}
                      title={annotation.color}
                    />
                  </div>
                  <p className="annotation-info">
                    Position: ({annotation.coords.x}, {annotation.coords.y})
                  </p>
                  <p className="annotation-date">
                    {new Date(annotation.createdDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {pageComments.length === 0 && pageAnnotations.length === 0 && (
          <div className="no-annotations">
            <p>No comments or annotations on this page</p>
          </div>
        )}
      </div>
    </div>
  );
};
