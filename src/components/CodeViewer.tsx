import { Fragment, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Eye, Code2 } from 'lucide-react';
import {
  FileLanguage,
  LEAFLET_CSS,
  LEAFLET_IMAGE_URLS,
  LEAFLET_JS,
  MAIN_SCRIPT_JS,
  MAIN_STYLE_CSS,
  MEDIA_IMAGE_URLS,
  ProjectFile,
  SUCCESS_MODAL_HTML,
  countLines,
  formatBytes,
} from '../data/djangoProject';

interface CodeViewerProps {
  file: ProjectFile;
}

interface Token {
  text: string;
  className?: string;
}

const PYTHON_KEYWORDS = new Set([
  'from',
  'import',
  'def',
  'class',
  'return',
  'if',
  'elif',
  'else',
  'try',
  'except',
  'raise',
  'as',
  'for',
  'in',
  'not',
  'and',
  'or',
  'True',
  'False',
  'None',
  'pass',
]);

const JS_KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'while',
  'try',
  'catch',
  'throw',
  'new',
  'typeof',
  'instanceof',
  'true',
  'false',
  'null',
  'undefined',
  'void',
]);

function tokenizeLine(line: string, language: FileLanguage): Token[] {
  if (!line) return [{ text: ' ' }];
  if (line.length > 2000) return [{ text: line }];

  if (language === 'python') {
    const tokens: Token[] = [];
    const regex =
      /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b([A-Za-z_][A-Za-z0-9_]*)\b|(\b\d+\b)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: line.slice(lastIndex, match.index) });
      }
      if (match[1]) {
        tokens.push({ text: match[1], className: 'text-slate-400 italic' });
      } else if (match[2]) {
        tokens.push({ text: match[2], className: 'text-[#0C4B33]' });
      } else if (match[3]) {
        const word = match[3];
        if (PYTHON_KEYWORDS.has(word)) {
          tokens.push({ text: word, className: 'text-indigo-700 font-medium' });
        } else if (/^[A-Z][A-Z0-9_]+$/.test(word)) {
          tokens.push({ text: word, className: 'text-sky-800 font-medium' });
        } else {
          tokens.push({ text: word });
        }
      } else if (match[4]) {
        tokens.push({ text: match[4], className: 'text-amber-700' });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push({ text: line.slice(lastIndex) });
    }
    return tokens;
  }

  if (language === 'html') {
    const tokens: Token[] = [];
    const regex = /(\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\})|(<\/?[a-zA-Z0-9-]+|\s*\/?>)|("[^"]*"|'[^']*')/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: line.slice(lastIndex, match.index) });
      }
      if (match[1]) {
        tokens.push({
          text: match[1],
          className: 'text-[#0C4B33] font-medium bg-[#0C4B33]/8 rounded px-0.5',
        });
      } else if (match[2]) {
        tokens.push({ text: match[2], className: 'text-indigo-700' });
      } else if (match[3]) {
        tokens.push({ text: match[3], className: 'text-sky-700' });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push({ text: line.slice(lastIndex) });
    }
    return tokens;
  }

  if (language === 'css') {
    const tokens: Token[] = [];
    const regex = /(\/\*[\s\S]*?\*\/)|([a-z-]+(?=\s*:))|(#[0-9a-fA-F]{3,6}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%)?)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: line.slice(lastIndex, match.index) });
      }
      if (match[1]) {
        tokens.push({ text: match[1], className: 'text-slate-400 italic' });
      } else if (match[2]) {
        tokens.push({ text: match[2], className: 'text-indigo-700' });
      } else if (match[3]) {
        tokens.push({ text: match[3], className: 'text-[#0C4B33]' });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push({ text: line.slice(lastIndex) });
    }
    return tokens;
  }

  if (language === 'javascript') {
    const tokens: Token[] = [];
    const regex =
      /(\/\/.*$|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b([A-Za-z_$][A-Za-z0-9_$]*)\b|(\b\d+(?:\.\d+)?\b)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ text: line.slice(lastIndex, match.index) });
      }
      if (match[1]) {
        tokens.push({ text: match[1], className: 'text-slate-400 italic' });
      } else if (match[2]) {
        tokens.push({ text: match[2], className: 'text-[#0C4B33]' });
      } else if (match[3]) {
        const word = match[3];
        if (JS_KEYWORDS.has(word)) {
          tokens.push({ text: word, className: 'text-indigo-700 font-medium' });
        } else if (/^[A-Z][A-Z0-9_]+$/.test(word)) {
          tokens.push({ text: word, className: 'text-sky-800 font-medium' });
        } else {
          tokens.push({ text: word });
        }
      } else if (match[4]) {
        tokens.push({ text: match[4], className: 'text-amber-700' });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push({ text: line.slice(lastIndex) });
    }
    return tokens;
  }

  if (language === 'env' || language === 'text') {
    if (line.trim().startsWith('#')) {
      return [{ text: line, className: 'text-slate-400 italic' }];
    }
    const eqIndex = line.indexOf('=');
    if (language === 'env' && eqIndex > 0) {
      return [
        { text: line.slice(0, eqIndex), className: 'text-sky-800 font-medium' },
        { text: '=', className: 'text-slate-400' },
        { text: line.slice(eqIndex + 1), className: 'text-[#0C4B33]' },
      ];
    }
  }

  return [{ text: line }];
}

export function CodeViewer({ file }: CodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'code' | 'preview'>('code');

  const canPreviewTemplate = file.path === 'main/templates/main/base.html';

  useEffect(() => {
    setCopied(false);
    setMode('code');
  }, [file.path]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const area = document.createElement('textarea');
      area.value = file.content;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const isImage = file.language === 'image';

  const tokenizedLines = useMemo(() => {
    if (isImage) return [];
    const rawLines = file.content ? file.content.replace(/\n$/, '').split('\n') : [];
    return rawLines.map((line) => tokenizeLine(line, file.language));
  }, [file.content, file.language, isImage]);
  const lineCount = isImage ? 0 : countLines(file.content);

  const previewHtml = useMemo(() => {
    if (!canPreviewTemplate) return '';
    const resolvedLeafletCss = LEAFLET_CSS.replace(
      /url\(images\/([^)]+)\)/g,
      (match, filename: string) => {
        const assetUrl = LEAFLET_IMAGE_URLS[filename];
        return assetUrl ? `url("${assetUrl}")` : match;
      }
    );
    const resolvedSuccessModal = SUCCESS_MODAL_HTML.replace(
      /\{%\s*if\s+show_success_modal\s*%\}[\s\S]*?\{%\s*endif\s*%\}/g,
      ''
    ).replace(/\{%[\s\S]*?%\}/g, '');
    const safeLeafletJs = LEAFLET_JS.replace(/<\/script>/gi, '<\\/script>');
    const safeMainJs = MAIN_SCRIPT_JS.replace(
      /\/media\/([a-zA-Z0-9_/-]+\.(?:jpg|jpeg|png|webp))/g,
      (match, relPath: string) => MEDIA_IMAGE_URLS[relPath] ?? match
    ).replace(/<\/script>/gi, '<\\/script>');
    const previewAjaxFetchMock = `<script>
      (function () {
        var nativeFetch = window.fetch ? window.fetch.bind(window) : null;
        window.fetch = function (input, init) {
          var url = typeof input === 'string' ? input : (input && input.url) || '';
          var method = (init && init.method ? String(init.method) : 'GET').toUpperCase();
          if (method === 'POST' && url.indexOf('/api/contact/') !== -1) {
            var body = init && init.body;
            var nameVal = body instanceof FormData ? String(body.get('send_name') || body.get('name') || '').trim() : '';
            var phoneVal = body instanceof FormData ? String(body.get('send_phone') || body.get('phone') || '').trim() : '';
            var digits = phoneVal.replace(/\\D/g, '');
            if (nameVal.length < 2 || digits.length < 10) {
              return Promise.resolve(
                new Response(
                  JSON.stringify({
                    ok: false,
                    message: 'Проверьте правильность заполнения полей формы.',
                    errors: {
                      name: nameVal.length < 2 ? ['Укажите имя (минимум 2 символа).'] : [],
                      phone: digits.length < 10 ? ['Введите корректный номер телефона.'] : []
                    }
                  }),
                  { status: 400, headers: { 'Content-Type': 'application/json' } }
                )
              );
            }
            return new Promise(function (resolve) {
              window.setTimeout(function () {
                resolve(
                  new Response(
                    JSON.stringify({
                      ok: true,
                      id: 1,
                      message: 'Заявка успешно отправлена! Мы перезвоним в течение 5 минут.'
                    }),
                    { status: 201, headers: { 'Content-Type': 'application/json' } }
                  )
                );
              }, 220);
            });
          }
          return nativeFetch ? nativeFetch(input, init) : Promise.reject(new Error('Fetch unavailable'));
        };
      })();
    </script>`;

    return file.content
      .replace(/\{%\s*load\s+static\s*%\}\s*/g, '')
      .replace(/\{%\s*url\s+['"]main:submit_contact['"]\s*%\}/g, '/api/contact/')
      .replace(/\{%\s*url\s+['"]main:index['"]\s*%\}/g, '#')
      .replace(
        /\{%\s*if\s+site_images\.[^%]+%\}\s*\{\{\s*site_images\.[^}]+\}\}\s*\{%\s*else\s*%\}\s*\{\{\s*MEDIA_URL\s*\}\}([^%{}\s"']+)\s*\{%\s*endif\s*%\}/g,
        (_match, relPath: string) => MEDIA_IMAGE_URLS[relPath] ?? `/media/${relPath}`
      )
      .replace(
        /\{%\s*include\s+['"]main\/success_modal\/success_modal\.html['"]\s*%\}/g,
        resolvedSuccessModal
      )
      .replace(
        /\{%\s*csrf_token\s*%\}/g,
        '<input type="hidden" name="csrfmiddlewaretoken" value="preview" />'
      )
      .replace(
        /<link[^>]*main\/vendor\/leaflet\.css[^>]*>/g,
        `<style>${resolvedLeafletCss}</style>`
      )
      .replace(
        /<link[^>]*main\/css\/style\.css[^>]*>/g,
        `<style>${MAIN_STYLE_CSS}</style>`
      )
      .replace(/<link[^>]*\{%\s*static[^%]*%\}[^>]*>/g, '')
      .replace(
        /<script[^>]*main\/vendor\/leaflet\.js[^>]*><\/script>/g,
        `<script>${safeLeafletJs}</script>`
      )
      .replace(
        /<script[^>]*main\/js\/script\.js[^>]*><\/script>/g,
        `${previewAjaxFetchMock}<script>${safeMainJs}</script>`
      )
      .replace(/<script[^>]*\{%\s*static[^%]*%\}[^>]*><\/script>/g, '');
  }, [canPreviewTemplate, file.content]);

  const sizeLabel = formatBytes(file.byteSize ?? file.content);

  return (
    <div className="flex flex-col h-full bg-white min-w-0">
      {/* File header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5 border-b border-slate-200 bg-white">
        <div className="min-w-0">
          <div className="font-mono text-[14px] font-semibold text-slate-900 truncate">
            {file.path}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[12px] text-slate-500 tabular-nums">
            <span>{file.languageLabel}</span>
            {!isImage && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {lineCount} {lineCount === 1 ? 'строка' : lineCount < 5 && lineCount > 1 ? 'строки' : 'строк'}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{sizeLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canPreviewTemplate && (
            <div className="flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200">
              <button
                type="button"
                onClick={() => setMode('code')}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium rounded whitespace-nowrap transition-colors duration-150 ${
                  mode === 'code'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Код</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium rounded whitespace-nowrap transition-colors duration-150 ${
                  mode === 'preview'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Превью</span>
              </button>
            </div>
          )}

          {!isImage && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-[12.5px] font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C4B33]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0C4B33]" />
                  <span className="text-[#0C4B33]">Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Копировать</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Architectural purpose note */}
      <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 text-[13px] text-slate-600">
        {file.role}
      </div>

      {/* Main editor / template preview / image preview viewport */}
      {isImage && file.imageUrl ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 bg-slate-50/60 overflow-auto">
          <div className="bg-checkerboard flex items-center justify-center min-w-[240px] min-h-[180px] max-w-2xl p-6 rounded-lg border border-slate-200 shadow-xs">
            <img
              src={file.imageUrl}
              alt={file.name}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[420px] rounded object-contain"
            />
          </div>
          <div className="mt-4 font-mono text-[12.5px] text-slate-600">
            {file.path}
          </div>
          <div className="mt-1 text-[12px] text-slate-500 tabular-nums">
            {file.languageLabel} · {sizeLabel}
          </div>
        </div>
      ) : canPreviewTemplate && mode === 'preview' ? (
        <div className="flex-1 flex flex-col bg-slate-50/50 min-h-0">
          <div className="flex items-center justify-between px-6 py-2 bg-slate-50 border-b border-slate-200 text-[12px] text-slate-500 font-mono shrink-0">
            <span>http://127.0.0.1:8000/ · main/templates/main/base.html</span>
            <span>HTTP 200 OK · main:index</span>
          </div>
          <iframe
            title="Превью шаблона main/templates/main/base.html"
            srcDoc={previewHtml}
            sandbox="allow-scripts allow-same-origin"
            className="flex-1 w-full bg-white border-0"
          />
        </div>
      ) : tokenizedLines.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
          <p className="font-mono text-[13px] text-slate-500">Пустой файл (0 байт)</p>
          <p className="mt-1.5 text-[13px] text-slate-500 max-w-md">
            Это стандартный пустой файл <code className="font-mono text-slate-700">__init__.py</code>,
            необходимый Python и Django для распознавания директории как пакета.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-auto bg-white">
          <table className="w-full border-collapse font-mono text-[13px] leading-[1.65]">
            <tbody>
              {tokenizedLines.map((tokens, index) => (
                <tr key={index} className="hover:bg-slate-50/80">
                  <td className="w-14 py-0 pr-4 pl-5 text-right select-none text-slate-400 text-[12px] tabular-nums align-top border-r border-slate-100">
                    {index + 1}
                  </td>
                  <td className="py-0 pl-5 pr-6 text-slate-800 whitespace-pre">
                    {tokens.map((token, tIdx) => (
                      <Fragment key={tIdx}>
                        {token.className ? (
                          <span className={token.className}>{token.text}</span>
                        ) : (
                          token.text
                        )}
                      </Fragment>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
