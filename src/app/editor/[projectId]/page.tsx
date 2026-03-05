'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

const EditorWithProject = dynamic(
  () => import('@/components/editor/EditorWithProject'),
  {
    ssr: false,
    loading: () => (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-500 text-lg">Loading editor…</div>
      </div>
    ),
  },
);

export default function EditorPage() {
  const params = useParams<{ projectId: string }>();
  return <EditorWithProject projectId={params.projectId} />;
}
