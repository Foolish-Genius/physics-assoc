'use client';

import React, { useCallback, useRef, useState, useEffect } from 'react';
import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import '@/lib/pdfjsSetup';
import { useElementWidth } from '@/lib/useElementWidth';

// Page width at 100% zoom: fits the screen on phones, capped on large displays.
const MAX_BASE_WIDTH = 800;
// Every page is rendered at once, so keep canvases small enough for low-memory devices.
const MAX_PAGE_WIDTH = 1500;
const MAX_PIXEL_RATIO = 2;

interface PdfViewerProps { url: string; }

export default function PdfViewer({ url }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [scrollerRef, scrollerWidth] = useElementWidth<HTMLDivElement>();
  const baseWidth = Math.min(scrollerWidth, MAX_BASE_WIDTH);
  const maxZoom = baseWidth > 0 ? Math.min(3, Math.floor((MAX_PAGE_WIDTH / baseWidth) * 4) / 4) : 1;
  const pageWidth = baseWidth * Math.min(zoom, maxZoom);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const onLoadSuccess = useCallback(({ numPages: n }: { numPages: number }) => { setNumPages(n); setError(null); }, []);
  const zoomOut = () => setZoom((z) => Math.max(0.5, Math.min(z, maxZoom) - 0.25));
  const zoomIn = () => setZoom((z) => Math.min(maxZoom, z + 0.25));

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      } else {
        console.warn('Fullscreen API is not supported on this browser.');
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    // iPhone Safari has no element fullscreen, so hide the button there.
    setCanFullscreen(!!document.fullscreenEnabled);
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div className={`flex flex-col items-center w-full ${isFullscreen ? 'h-screen bg-[var(--bg)]' : ''}`} ref={containerRef}>
      <div className={`w-full max-w-[1000px] mx-auto flex flex-wrap items-center justify-between gap-4 mb-4 rounded-lg shrink-0 ${isFullscreen ? 'p-4' : 'md:p-4'}`}>
        <div className="flex items-center gap-2 bg-bg border p-1" style={{ borderColor: 'var(--border)' }}>
          <button type="button" onClick={zoomOut} aria-label="Zoom out" className="w-10 h-10 flex items-center justify-center text-lg text-text-dim hover:text-accent hover:bg-border/30 transition-colors">-</button>
          <span className="text-[0.7rem] font-bold tracking-[0.1em] text-text-dim w-12 text-center uppercase">{Math.round(Math.min(zoom, maxZoom) * 100)}%</span>
          <button type="button" onClick={zoomIn} aria-label="Zoom in" className="w-10 h-10 flex items-center justify-center text-lg text-text-dim hover:text-accent hover:bg-border/30 transition-colors">+</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {canFullscreen && <button type="button" onClick={toggleFullScreen} className="btn-outline whitespace-nowrap !px-4 sm:!px-8 text-[0.7rem] font-bold py-3 uppercase tracking-[0.15em] bg-[var(--bg)]">
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>}
          <a href={url} download className="btn-accent whitespace-nowrap !px-4 sm:!px-8 text-[0.7rem] font-bold py-3 uppercase tracking-[0.15em]">Download PDF ↓</a>
        </div>
      </div>
      {error ? <div className="py-20 text-center text-red-500 font-semibold">{error}</div> : (
        <div ref={scrollerRef} className={`w-full overflow-y-scroll overflow-x-auto border bg-[var(--bg-raised)] p-2 md:p-8 ${isFullscreen ? 'flex-1 min-h-0' : 'h-[75vh]'}`} style={{ borderColor: 'var(--border)' }}>
          <Document file={url} onLoadSuccess={onLoadSuccess} onLoadError={(err) => setError(err.message || 'Failed to load PDF.')} loading={<div className="py-24 flex justify-center text-[0.7rem] font-bold tracking-[0.15em] uppercase text-text-muted">Rendering...</div>}>
            {/* w-max lets zoomed pages scroll fully instead of clipping on the left */}
            <div className="flex flex-col items-center gap-4 md:gap-8 w-max min-w-full">
              {pageWidth > 0 && Array.from(new Array(numPages || 0), (el, index) => (
                <Page key={`page_${index + 1}`} pageNumber={index + 1} width={pageWidth} devicePixelRatio={Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)} renderAnnotationLayer renderTextLayer className="bg-white shadow-xl [&>canvas]:mx-auto" />
              ))}
            </div>
          </Document>
        </div>
      )}
    </div>
  );
}
