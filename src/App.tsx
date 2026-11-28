import { useMemo, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { DJANGO_FILES } from './data/djangoProject';
import { FileTree } from './components/FileTree';
import { CodeViewer } from './components/CodeViewer';
import { ArchitectureView } from './components/ArchitectureView';
import { QuickstartView } from './components/QuickstartView';
import { downloadDjangoProjectZip } from './utils/zipBuilder';

type WorkspaceTab = 'files' | 'architecture' | 'quickstart';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('files');
  const [selectedPath, setSelectedPath] = useState<string>('main/templates/main/base.html');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedFile = useMemo(
    () => DJANGO_FILES.find((f) => f.path === selectedPath) ?? DJANGO_FILES[0],
    [selectedPath]
  );

  const handleOpenFile = (path: string) => {
    setSelectedPath(path);
    setActiveTab('files');
    setMobileMenuOpen(false);
  };

  const handleDownloadZip = async () => {
    const entries = await Promise.all(
      DJANGO_FILES.map(async (file) => {
        if (file.imageUrl) {
          const response = await fetch(file.imageUrl);
          const buffer = await response.arrayBuffer();
          return {
            path: `django_project/${file.path}`,
            content: new Uint8Array(buffer),
          };
        }
        return {
          path: `django_project/${file.path}`,
          content: file.content,
        };
      })
    );
    downloadDjangoProjectZip(entries, 'django_project.zip');
  };

  return (
    <div className="h-screen flex flex-col bg-white text-slate-900 overflow-hidden">
      {/* Top Bar: strict 3-zone contract */}
      <header className="h-14 shrink-0 flex items-center justify-between gap-8 px-4 sm:px-6 border-b border-slate-200 bg-white">
        {/* Zone 1: Brand / Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          {activeTab === 'files' && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Переключить дерево файлов"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
          <span className="text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            django_project / main
          </span>
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Разделы проекта"
          className="flex items-center gap-6 text-[13.5px] font-medium overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className={`relative h-14 inline-flex items-center whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeTab === 'files'
                ? 'text-[#0C4B33] font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Файлы и код
            {activeTab === 'files' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0C4B33]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('architecture');
              setMobileMenuOpen(false);
            }}
            className={`relative h-14 inline-flex items-center whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeTab === 'architecture'
                ? 'text-[#0C4B33] font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Архитектура
            {activeTab === 'architecture' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0C4B33]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('quickstart');
              setMobileMenuOpen(false);
            }}
            className={`relative h-14 inline-flex items-center whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeTab === 'quickstart'
                ? 'text-[#0C4B33] font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Быстрый старт
            {activeTab === 'quickstart' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0C4B33]" />
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 h-9 px-4 text-[13px] font-semibold text-white bg-[#0C4B33] rounded-md hover:bg-[#093A27] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C4B33]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Скачать ZIP</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex min-h-0 relative">
        {activeTab === 'files' && (
          <>
            {/* Desktop sidebar */}
            <aside className="hidden md:block w-[272px] shrink-0 h-full">
              <FileTree
                files={DJANGO_FILES}
                selectedPath={selectedFile.path}
                onSelectFile={handleOpenFile}
              />
            </aside>

            {/* Mobile drawer sidebar */}
            {mobileMenuOpen && (
              <div className="md:hidden absolute inset-0 z-30 flex">
                <div className="w-72 max-w-[85vw] h-full shadow-lg">
                  <FileTree
                    files={DJANGO_FILES}
                    selectedPath={selectedFile.path}
                    onSelectFile={handleOpenFile}
                  />
                </div>
                <button
                  type="button"
                  aria-label="Закрыть меню"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 bg-slate-900/30"
                />
              </div>
            )}

            {/* Editor viewport */}
            <section className="flex-1 min-w-0 h-full">
              <CodeViewer file={selectedFile} />
            </section>
          </>
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView onOpenFile={handleOpenFile} />
        )}

        {activeTab === 'quickstart' && (
          <QuickstartView onDownloadZip={handleDownloadZip} />
        )}
      </main>
    </div>
  );
}
