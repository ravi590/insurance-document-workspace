/**
 * Records grid component using AG Grid Community Edition for virtualized rendering.
 * Virtualization ensures only visible rows are rendered as DOM elements,
 * keeping performance responsive even with 25K+ records.
 */

import { useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef, GridReadyEvent } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import type { InsuranceRecord } from '../../types';
import { useCanPerform } from '../../features/rbac';
import { useAuth } from '../../features/auth';
import RecordsRowActions from './RecordsRowActions';
import '../../styles/RecordsGrid.css';

interface RecordsGridProps {
  records: InsuranceRecord[];
  isLoading: boolean;
  total: number;
  onRowClick: (record: InsuranceRecord) => void;
  onEdit?: (record: InsuranceRecord) => void;
  onDelete?: (record: InsuranceRecord) => void;
  onAssign?: (record: InsuranceRecord) => void;
}

/**
 * AG Grid column definitions
 * Why: Declarative column config separates grid logic from component state
 */
const baseColumnDefs: ColDef<InsuranceRecord>[] = [
  {
    field: 'claimNumber',
    headerName: 'Claim #',
    width: 130,
    sort: 'asc',
  },
  {
    field: 'claimantName',
    headerName: 'Claimant',
    width: 180,
    filter: true,
  },
  {
    field: 'company',
    headerName: 'Company',
    width: 140,
  },
  {
    field: 'claimAmount',
    headerName: 'Amount',
    width: 130,
    valueFormatter: params => `$${params.value?.toLocaleString() || 0}`,
  },
  {
    field: 'status',
    headerName: 'Status',
    width: 110,
    cellClass: params => {
      const status = params.value as string;
      return `status-${status}`;
    },
  },
  {
    field: 'createdDate',
    headerName: 'Created',
    width: 120,
    valueFormatter: params => {
      if (!params.value) return '';
      return new Date(params.value as string).toLocaleDateString();
    },
  },
  {
    field: 'lastModified',
    headerName: 'Modified',
    width: 120,
    valueFormatter: params => {
      if (!params.value) return '';
      return new Date(params.value as string).toLocaleDateString();
    },
  },
];

export default function RecordsGrid({
  records,
  isLoading,
  total,
  onRowClick,
  onEdit,
  onDelete,
  onAssign,
}: RecordsGridProps) {
  const columnDefs: ColDef<InsuranceRecord>[] = [
    ...baseColumnDefs,
    {
      headerName: 'Actions',
      width: 220,
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => (
        <RecordsRowActions
          record={params.data as InsuranceRecord}
          onEdit={onEdit}
          onDelete={onDelete}
          onAssign={onAssign}
        />
      ),
    },
  ];
  const { user } = useAuth();
  const canView = useCanPerform(user, 'view', 'records');

  const handleRowClick = useCallback(
    (event: any) => {
      const target = event?.event?.target as HTMLElement | null;
      const actionCell = target?.closest('.row-actions, .action-button');

      if (actionCell) {
        return;
      }

      const record = event.data as InsuranceRecord;
      onRowClick(record);
    },
    [onRowClick]
  );

  /**
   * Handle grid ready event
   * Why: Auto-size columns when grid initializes for better UX
   */
  const handleGridReady = useCallback((event: GridReadyEvent) => {
    // Auto-size columns to content
    event.api.autoSizeAllColumns(false);
  }, []);

  if (!canView) {
    return (
      <div className="records-grid-empty">
        <p>You do not have permission to view records.</p>
      </div>
    );
  }

  return (
    <div className="records-grid-container">
      <div className="records-grid-header">
        <h2>Insurance Records</h2>
        <p className="record-count">
          {isLoading ? 'Loading...' : `${total.toLocaleString()} total records`}
        </p>
      </div>

      <div className="ag-theme-quartz records-grid-wrapper">
        <AgGridReact<InsuranceRecord>
          rowData={records}
          columnDefs={columnDefs}
          defaultColDef={{
            sortable: true,
            resizable: true,
            filter: false,
          }}
          domLayout="autoHeight"
          rowBuffer={10}
          // Why: Lazy loading virtualizes DOM. Only renders visible rows + small buffer.
          // This keeps DOM size small even with 25K records.
          onRowClicked={handleRowClick}
          onGridReady={handleGridReady}
          loading={isLoading}
          suppressMovableColumns
          animateRows
        />
      </div>
    </div>
  );
}
