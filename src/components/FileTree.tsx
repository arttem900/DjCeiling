import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  Image as ImageIcon,
  Search,
  X,
} from 'lucide-react';
import { ProjectFile, TreeNode, buildFileTree } from '../data/djangoProject';

interface FileTreeProps {
  files: ProjectFile[];
  selectedPath: string;
  onSelectFile: (path: string) => void;
}

const DEFAULT_EXPANDED = new Set([
  'config',
  'main',
  'main/migrations',
  'main/static',
  'main/static/main',
  'main/static/main/css',
  'main/static/main/js',
  'main/static/main/vendor',
  'main/static/main/vendor/images',
  'main/templates',
  'main/templates/main',
  'main/templates/main/success_modal',
  'media',
  'media/banner',
  'media/master',
  'media/ceiling_types',
  'media/works',
  'templates',
]);

export function FileTree({ files, selectedPath, onSelectFile }: FileTreeProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(DEFAULT_EXPANDED));

  const filteredFiles = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return files;
    return files.filter(
      (f) =>
        f.path.toLowerCase().includes(trimmed) ||
        f.role.toLowerCase().includes(trimmed)
    );
  }, [files, query]);

  const tree = useMemo(() => buildFileTree(filteredFiles), [filteredFiles]);

  const toggleFolder = (folderPath: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(folderPath)) {
        next.delete(folderPath);
      } else {
        next.add(folderPath);
      }
      return next;
    });
  };

  const renderNode = (node: TreeNode, depth: number) => {
    const paddingLeft = 12 + depth * 16;

    if (node.type === 'folder') {
      const isSearching = query.trim().length > 0;
      const isOpen = isSearching || expanded.has(node.path);

      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => toggleFolder(node.path)}
            style={{ paddingLeft }}
            className="w-full flex items-center gap-1.5 pr-3 py-1.5 text-left text-[13px] font-medium text-slate-700 hover:bg-slate-200/60 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0C4B33]"
          >
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            {isOpen ? (
              <FolderOpen className="w-4 h-4 text-[#0C4B33] shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-slate-500 shrink-0" />
            )}
            <span className="truncate font-mono text-[12.5px]">{node.name}/</span>
          </button>
          {isOpen && node.children && (
            <div>{node.children.map((child) => renderNode(child, depth + 1))}</div>
          )}
        </div>
      );
    }

    const isSelected = node.path === selectedPath;
    const isImage = node.file?.language === 'image';
    const isCode =
      node.file?.language === 'python' ||
      node.file?.language === 'html' ||
      node.file?.language === 'css' ||
      node.file?.language === 'javascript';

    return (
      <button
        key={node.path}
        type="button"
        onClick={() => onSelectFile(node.path)}
        style={{ paddingLeft: paddingLeft + 18 }}
        aria-current={isSelected ? 'page' : undefined}
        className={`w-full flex items-center gap-2 pr-3 py-1.5 text-left text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0C4B33] ${
          isSelected
            ? 'bg-[#0C4B33]/10 text-[#092E20] font-semibold'
            : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
        }`}
      >
        {isImage ? (
          <ImageIcon
            className={`w-3.5 h-3.5 shrink-0 ${
              isSelected ? 'text-[#0C4B33]' : 'text-slate-400'
            }`}
          />
        ) : isCode ? (
          <FileCode2
            className={`w-3.5 h-3.5 shrink-0 ${
              isSelected ? 'text-[#0C4B33]' : 'text-slate-400'
            }`}
          />
        ) : (
          <FileText
            className={`w-3.5 h-3.5 shrink-0 ${
              isSelected ? 'text-[#0C4B33]' : 'text-slate-400'
            }`}
          />
        )}
        <span className="truncate font-mono text-[12.5px]">{node.name}</span>
      </button>
    );
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/80 border-r border-slate-200 select-none">
      <div className="p-3 border-b border-slate-200">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск файла..."
            aria-label="Поиск файла в проекте"
            className="w-full h-9 pl-8 pr-8 text-[13px] bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0C4B33] focus:ring-1 focus:ring-[#0C4B33]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск"
              className="absolute right-2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <div className="px-3 pb-1.5 text-[12px] font-medium text-slate-500 font-mono">
          django_project/
        </div>
        {tree.length > 0 ? (
          tree.map((node) => renderNode(node, 0))
        ) : (
          <div className="px-4 py-8 text-center">
            <p className="text-[13px] text-slate-500">Файлы не найдены</p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-2 text-[12px] font-medium text-[#0C4B33] hover:underline"
            >
              Сбросить фильтр
            </button>
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-slate-200 text-[12px] text-slate-500 flex items-center gap-1.5 tabular-nums">
        <span>{files.length} файлов</span>
        <span aria-hidden="true">·</span>
        <span>Приложение main</span>
      </div>
    </div>
  );
}
