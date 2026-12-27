import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist';

type SchedulePdfViewerProps = {
  url: string;
  language: string;
};

export default function SchedulePdfViewer({ url, language }: SchedulePdfViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pdfjsRef = useRef<typeof import('pdfjs-dist') | null>(null);
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const container = pageContainerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | undefined;
    setDocument(null);
    setPageNumber(1);
    setStatus('loading');

    if (!shouldLoad) return;

    async function loadSchedule() {
      try {
        const [pdfjs, worker] = await Promise.all([
          import('pdfjs-dist'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
        ]);
        if (cancelled) return;

        pdfjsRef.current = pdfjs;
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        loadingTask = pdfjs.getDocument({ url });
        const loadedDocument = await loadingTask.promise;
        if (cancelled) {
          void loadedDocument.destroy();
          return;
        }
        setDocument(loadedDocument);
      } catch {
        if (!cancelled) setStatus('error');
      }
    }

    void loadSchedule();

    return () => {
      cancelled = true;
      if (loadingTask) void loadingTask.destroy();
    };
  }, [shouldLoad, url]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const pdfjs = pdfjsRef.current;
    if (!pdfjs || !document || !canvas || containerWidth <= 0) return;

    let cancelled = false;
    let renderTask: RenderTask | undefined;
    setStatus('loading');

    document.getPage(pageNumber).then((page) => {
      if (cancelled) return;

      const pageWidth = page.getViewport({ scale: 1 }).width;
      const scale = Math.min(containerWidth / pageWidth, 2) * zoom;
      const viewport = page.getViewport({ scale });
      const outputScale = Math.min(window.devicePixelRatio || 1, 2);
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) {
        setStatus('error');
        return;
      }

      canvas.width = Math.ceil(viewport.width * outputScale);
      canvas.height = Math.ceil(viewport.height * outputScale);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;

      renderTask = page.render({
        canvasContext: context,
        viewport,
        transform: outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0],
      });
      return renderTask.promise;
    }).then(() => {
      if (!cancelled) setStatus('ready');
    }).catch(() => {
      if (!cancelled) setStatus('error');
    });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [containerWidth, document, pageNumber, zoom]);

  return (
    <>
      <button
        className="btn schedule-open-button"
        type="button"
        onClick={() => {
          setShouldLoad(true);
          dialogRef.current?.showModal();
        }}
      >
        {language === 'Tamil' ? 'அட்டவணையைத் திறக்கவும்' : 'Open full schedule'}
        <span aria-hidden="true">↗</span>
      </button>
      <dialog
        className="schedule-dialog"
        ref={dialogRef}
        aria-labelledby="schedule-dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="schedule-dialog-content">
          <div className="schedule-dialog-header">
            <h3 id="schedule-dialog-title">
              {language === 'Tamil' ? 'தமிழ் வகுப்பு அட்டவணை' : 'English class schedule'}
            </h3>
            <button className="schedule-dialog-close" type="button" onClick={() => dialogRef.current?.close()}>
              Close
            </button>
          </div>
          <div className="schedule-dialog-body">
            <div className="schedule-pdf-viewer">
              <div className="pdf-page-controls" aria-label="Schedule viewer controls">
                <div className="pdf-page-navigation">
                  {document && document.numPages > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
                        disabled={pageNumber <= 1}
                      >
                        Previous
                      </button>
                      <span aria-live="polite">Page {pageNumber} of {document.numPages}</span>
                      <button
                        type="button"
                        onClick={() => setPageNumber((current) => Math.min(document.numPages, current + 1))}
                        disabled={pageNumber >= document.numPages}
                      >
                        Next
                      </button>
                    </>
                  )}
                </div>
                <div className="pdf-zoom-controls">
                  <button type="button" aria-label="Zoom out" onClick={() => setZoom((current) => Math.max(0.75, current - 0.25))} disabled={zoom <= 0.75}>−</button>
                  <span aria-live="polite">{Math.round(zoom * 100)}%</span>
                  <button type="button" aria-label="Zoom in" onClick={() => setZoom((current) => Math.min(3, current + 0.25))} disabled={zoom >= 3}>+</button>
                  <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1}>Fit width</button>
                </div>
              </div>
              <div className="schedule-pdf-page" ref={pageContainerRef}>
                {status === 'loading' && <p className="schedule-pdf-status" role="status">Loading {language} schedule…</p>}
                {status === 'error' && (
                  <p className="schedule-pdf-status schedule-pdf-error" role="alert">
                    The {language} schedule couldn’t be displayed. Please try again later or contact the studio for help.
                  </p>
                )}
                <canvas
                  ref={canvasRef}
                  className="schedule-pdf-canvas"
                  aria-label={`${language} yoga class schedule, page ${pageNumber}`}
                  hidden={status !== 'ready'}
                />
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
