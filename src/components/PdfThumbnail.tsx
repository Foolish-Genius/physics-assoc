'use client';

import React from 'react';
import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import '@/lib/pdfjsSetup';
import { useElementWidth } from '@/lib/useElementWidth';

interface PdfThumbnailProps {
  url: string;
}

export default function PdfThumbnail({ url }: PdfThumbnailProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();

  return (
    <div ref={ref} className="w-full">
    <Document 
      file={url} 
      loading={<div className="h-48 flex items-center justify-center text-text-muted text-xs uppercase tracking-widest">Loading Cover...</div>}
    >
       {width > 0 && <Page 
         pageNumber={1} 
         width={width || undefined} 
         renderTextLayer={false} 
         renderAnnotationLayer={false} 
         className="shadow-2xl" 
       />}
    </Document>
    </div>
  );
}
