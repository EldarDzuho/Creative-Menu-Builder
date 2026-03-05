'use client';

import React, { useEffect } from 'react';
import TopBar from './TopBar';
import IconRail from './IconRail';
import SidePanel from './SidePanel';
import Canvas from './Canvas';
import RightSidebar from './RightSidebar';
import PreviewOverlay from './PreviewOverlay';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useEditorStore } from '@/store/editorStore';

export default function EditorWithProject({ projectId }: { projectId: string }) {
  useKeyboardShortcuts();
  const loading = useEditorStore((s) => s.loading);
  const loadProjectFromDB = useEditorStore((s) => s.loadProjectFromDB);

  useEffect(() => {
    loadProjectFromDB(projectId);
  }, [loadProjectFromDB, projectId]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-500 text-lg">Loading project…</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <IconRail />
        <SidePanel />
        <Canvas />
        <RightSidebar />
      </div>
      <PreviewOverlay />
    </div>
  );
}
