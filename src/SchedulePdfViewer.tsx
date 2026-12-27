import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist';

type SchedulePdfViewerProps = {
  url: string;
  language: string;
};

export default function SchedulePdfViewer({ url, language }: SchedulePdfViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const pdfjsRef = useRef<typeof import('pdfjs-dist') | null>(null);
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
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
    const pdfjs = pdfjsRef.current;
    if (!pdfjs || !document || containerWidth <= 0) return;
    const pdfDocument = document;

    let cancelled = false;
    const renderTasks: RenderTask[] = [];
    setStatus('loading');

    async function renderPages() {
      try {
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
          if (cancelled) return;
          const page = await pdfDocument.getPage(pageNumber);
          const canvas = canvasRefs.current[pageNumber - 1];
          if (!canvas) throw new Error(`Missing schedule canvas for page ${pageNumber}`);

          const pageWidth = page.getViewport({ scale: 1 }).width;
          const scale = Math.min(containerWidth / pageWidth * zoom, 2);
          const viewport = page.getViewport({ scale });
          const context = canvas.getContext('2d', { alpha: false });
          if (!context) throw new Error(`Could not create a canvas context for page ${pageNumber}`);

          canvas.width = Math.ceil(viewport.width * outputScale);
          canvas.height = Math.ceil(viewport.height * outputScale);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;

          const renderTask = page.render({
            canvasContext: context,
            viewport,
            transform: outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0],
          });
          renderTasks.push(renderTask);
          await renderTask.promise;
        }
        if (!cancelled) setStatus('ready');
      } catch {
        if (!cancelled) setStatus('error');
      }
    }

    void renderPages();

    return () => {
      cancelled = true;
      renderTasks.forEach((renderTask) => renderTask.cancel());
    };
  }, [containerWidth, document, zoom]);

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
        {language === 'Tamil' ? 'அட்டவணையைத் திறக்கவும்' : 'View full schedule'}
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
            <div className="schedule-dialog-actions">
              <a
                className="schedule-download"
                href={url}
                download={`Arivukkadal-Yoga-${language}-Schedule.pdf`}
              >
                Download PDF
              </a>
              <button className="schedule-dialog-close" type="button" onClick={() => dialogRef.current?.close()}>
                Close
              </button>
            </div>
          </div>
          <div className="schedule-dialog-body">
            <div className="schedule-pdf-viewer">
              <div className="pdf-page-controls" aria-label="Schedule viewer controls">
                <div className="pdf-page-navigation">
                  {document && <span>{document.numPages} pages · Scroll to view</span>}
                </div>
                <div className="pdf-zoom-controls">
                  <button type="button" aria-label="Zoom out" onClick={() => setZoom((current) => Math.max(0.75, current - 0.25))} disabled={zoom <= 0.75}>−</button>
                  <span aria-live="polite">{Math.round(zoom * 100)}%</span>
                  <button type="button" aria-label="Zoom in" onClick={() => setZoom((current) => Math.min(2, current + 0.25))} disabled={zoom >= 2}>+</button>
                  <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1}>Fit width</button>
                </div>
              </div>
              <div className="schedule-pdf-pages" ref={pageContainerRef}>
                {status === 'loading' && <p className="schedule-pdf-status" role="status">Loading {language} schedule…</p>}
                {status === 'error' && (
                  <p className="schedule-pdf-status schedule-pdf-error" role="alert">
                    The {language} schedule couldn’t be displayed. Please try again later or contact the studio for help.
                  </p>
                )}
                {document && Array.from({ length: document.numPages }, (_, index) => (
                  <div className="schedule-pdf-page" key={index + 1}>
                    <canvas
                      ref={(canvas) => {
                        canvasRefs.current[index] = canvas;
                      }}
                      className="schedule-pdf-canvas"
                      aria-label={`${language} yoga class schedule, page ${index + 1}`}
                      hidden={status !== 'ready'}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
