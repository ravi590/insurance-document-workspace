/**
 * Row actions component for records - Edit, Delete, Assign operations.
 * Demonstrates RBAC: actions are shown/hidden based on user permissions.
 * Backend must independently authorize all mutations.
 */

import type { InsuranceRecord } from '../../types';
import { useAuth } from '../../features/auth';
import { useCanPerform } from '../../features/rbac';
import '../../styles/RowActions.css';

interface RecordsRowActionsProps {
  record: InsuranceRecord;
  onEdit?: (record: InsuranceRecord) => void;
  onDelete?: (record: InsuranceRecord) => void;
  onAssign?: (record: InsuranceRecord) => void;
}

/**
 * Row action buttons with permission-based visibility
 * Why: Hide/show actions based on user role without claiming security.
 * UX improvement: users don't see unavailable actions.
 */
export default function RecordsRowActions({
  record,
  onEdit,
  onDelete,
  onAssign,
}: RecordsRowActionsProps) {
  const { user } = useAuth();
  const canEdit = useCanPerform(user, 'edit', 'records');
  const canDelete = useCanPerform(user, 'delete', 'records');
  const canAssign = useCanPerform(user, 'assign', 'records');

  return (
    <div
      className="row-actions"
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      {/* Edit button - visible to editors and admins */}
      {canEdit && (
        <button
          className="action-button action-edit"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onEdit?.(record);
          }}
          title="Edit record"
          aria-label="Edit record"
        >
          ✎ Edit
        </button>
      )}

      {/* Delete button - visible to admins only */}
      {canDelete && (
        <button
          className="action-button action-delete"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onDelete?.(record);
          }}
          title="Delete record"
          aria-label="Delete record"
        >
          ✕ Delete
        </button>
      )}

      {/* Assign button - visible to admins only */}
      {canAssign && (
        <button
          className="action-button action-assign"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onAssign?.(record);
          }}
          title="Assign record"
          aria-label="Assign record"
        >
          ↗ Assign
        </button>
      )}

      {/* Show disabled state if user has no actions */}
      {!canEdit && !canDelete && !canAssign && (
        <span className="no-actions" title="No actions available for this record">
          (read-only)
        </span>
      )}
    </div>
  );
}
