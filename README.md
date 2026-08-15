# Insurance Document Workspace - POC

This project is a focused proof of concept for an insurance document workspace. It shows how a React application can handle a large insurance record list and open a related document workspace.

It was built for an assessment. The goal is to demonstrate practical UI structure, performance thinking, and document handling choices. It is not a production insurance platform.

## 1. What the POC Demonstrates

- 25,000 fabricated insurance records.
- Search, status filtering, sorting, and pagination.
- AG Grid Community for the records table.
- Role-based UI actions for viewer, editor, and admin roles.
- Record-to-document workspace navigation.
- PDF.js rendering of a small fabricated claim document.
- Page navigation and zoom.
- A page-level text edit overlay with Save and Cancel controls.
- Page comments and displayed sample annotations.
- Mock split and delete document operations.
- Loading, error, and operation-result messages.

## 2. Technology

- React + TypeScript - builds the UI with type checking.
- Vite - provides the development server and production build.
- React Router - navigates between records and the workspace.
- AG Grid Community - displays the large records table efficiently.
- PDF.js (`pdfjs-dist`) - renders PDF pages in the browser.
- Oxlint - checks the source code with the existing lint command.

## 3. High-Level Architecture

```text
User
  |
  v
React UI
  |
  +----------------------+ 
  |                      |
  v                      v
Records                  Document Workspace
  |                      |
  v                      v
Mock API              Document Service
  |                      |
  v                      v
25K+ Records          PDF Handler
                         |
                         v
                       PDF.js
```

Records and documents are separate because they have different needs. Records need filtering, sorting, pagination, and efficient row rendering. Documents need page rendering, zoom, and careful handling of the PDF binary.

## 4. How the 25K+ Records Are Handled

```text
25K+ records
  |
  v
Mock API
  |
  v
Filtering / sorting / pagination
  |
  v
AG Grid
  |
  v
Visible rows
```

- The application does not put all 25,000 records into the DOM.
- Filtering and sorting happen in the mock API/data layer before a page reaches the grid.
- Pagination limits each request to the selected page size.
- AG Grid virtualizes the visible table rows.

This POC uses an in-memory mock data source. A production application would use a real backend and database.

## 5. How Large Documents Are Handled

The PDF binary is not stored in React component state. React manages screen state such as the current page, zoom level, loading state, and temporary edit form. `DocumentService` and `PdfHandler` manage the loaded PDF.

For a 100 MB-1 GB production document, the backend and document storage layer would support partial or range-based retrieval. This would avoid downloading and processing the whole document when it is not needed. The current POC does not implement this production flow.

## 6. PDF Rendering

The POC includes a small fabricated three-page insurance claim PDF in `public/sample-claim-document.pdf`. PDF.js loads the document and renders only the current page into the viewer canvas. The page count comes from the PDF itself. Zoom changes the PDF.js rendering scale, and page changes cancel an older render before drawing the new one.

## 7. Record Actions and RBAC

The login screen provides these POC roles:

- Viewer - can view records and documents, and can comment on documents.
- Editor - can edit records and documents.
- Admin - can edit, delete, and assign records, and can delete documents.

The UI checks the role before showing available actions. This is only a user-experience check. In a real system, the backend must check permission again before performing every operation.

## 8. Document Operations

The POC represents document changes as small operation requests instead of uploading a full document for every action. The current workspace includes a page-level text overlay edit, comments, sample annotations, split, and delete controls. These use mock service responses and do not rewrite PDF bytes.

In production, a backend document-processing service would validate and persist operations, create versions when needed, and return clear success or failure results.

## 9. State Management

### Local UI state

- Dialog visibility.
- Current page and zoom.
- Temporary search and form values.
- Edit-mode overlay position and text.

### Server/data state

- Paged record results.
- Document metadata.
- Mock roles and permissions.
- Mock comments and annotations.

### Document state

The loaded PDF stays behind the document service and PDF handler, rather than in normal React UI state. Large binary data should not be part of normal React screen state.

## 10. Key Decisions and Why

| Decision | Why |
| --- | --- |
| AG Grid | Helps handle a large record list efficiently. |
| Pagination | Limits how much data is returned at one time. |
| Filtering and sorting in the data layer | Avoids processing every record in the browser. |
| PDF.js | Renders actual PDF pages in the browser. |
| Document Service | Keeps document-specific work away from UI components. |
| Operation-based document actions | Avoids treating every action as a full large-file upload. |
| Frontend RBAC checks | Shows users the actions available to their role; the backend remains the security boundary. |

## 11. POC Limitations

- The backend and record data are mocked and in memory.
- Record changes do not survive a full application restart.
- The sample PDF is small, fabricated, and contains no real customer data.
- The POC does not download or process a 100 MB-1 GB document.
- Range-based document retrieval is a production direction, not a POC feature.
- Page-level editing is an overlay operation. It is not Adobe-style editing of existing PDF text, and it does not rewrite PDF bytes.
- A successful edit operation is represented by the mock service; saved edit overlays are not yet redrawn after leaving edit mode.
- Comments, annotations, and document operations are mock POC behavior rather than durable backend persistence.
- Production authentication, authorization, audit history, version conflict handling, and storage are not implemented.

## 12. Production Evolution

```text
Browser
  |
  v
Backend API and authorization
  |
  v
Document service
  |
  v
Object storage / document processing
  |
  v
Database and audit information
```

A production system would add backend authorization, durable storage, document versions, audit history, and partial retrieval for large documents.

## 13. Running the Project

```bash
npm install
npm run dev
```

Vite normally serves the app at the local URL shown in the terminal. To create a production build:

```bash
npm run build
```

To run the existing lint check:

```bash
npm run lint
```

## 14. Assessment Scope

This implementation is intentionally a focused POC built within the assessment timeframe. The goal is to demonstrate UI architecture, performance thinking, and a document-workspace approach rather than reproduce a complete production insurance platform.
