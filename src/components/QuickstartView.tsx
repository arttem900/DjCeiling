import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { ASCII_PROJECT_TREE } from '../data/djangoProject';

interface QuickstartViewProps {
  onDownloadZip: () => void;
}

type OsPlatform = 'unix' | 'windows';

interface CommandStep {
  number: string;
  title: string;
  description: string;
  command: string;
}

export function QuickstartView({ onDownloadZip }: QuickstartViewProps) {
  const [os, setOs] = useState<OsPlatform>('unix');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const steps: CommandStep[] = [
    {
      number: '01',
      title: 'Распакуйте архив и перейдите в директорию проекта',
      description: 'Все файлы Django уже организованы в папке django_project.',
      command: 'cd django_project',
    },
    {
      number: '02',
      title: 'Создайте и активируйте виртуальное окружение',
      description: 'Изолирует зависимости Python от системных пакетов.',
      command:
        os === 'unix'
          ? 'python3 -m venv venv\nsource venv/bin/activate'
          : 'python -m venv venv\nvenv\\Scripts\\Activate.ps1',
    },
    {
      number: '03',
      title: 'Установите зависимости и создайте файл .env',
      description: 'Устанавливает Django 5.1 и python-dotenv, копирует шаблон настроек.',
      command:
        os === 'unix'
          ? 'pip install -r requirements.txt\ncp .env.example .env'
          : 'pip install -r requirements.txt\nCopy-Item .env.example .env',
    },
    {
      number: '04',
      title: 'Примените миграции и проверьте проект тестами',
      description: 'Инициализирует базу SQLite и проверяет маршрут main:index.',
      command: 'python manage.py migrate\npython manage.py test',
    },
    {
      number: '05',
      title: 'Запустите сервер разработки',
      description: 'Приложение main откроется по адресу http://127.0.0.1:8000/.',
      command: 'python manage.py runserver',
    },
  ];

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* Header with OS selector */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-slate-900">
              Локальный запуск проекта
            </h1>
            <p className="mt-1.5 text-[15px] text-slate-600">
              Требуется Python 3.10 или новее. Проект готов к запуску сразу после скачивания.
            </p>
          </div>

          <div className="flex items-center p-1 bg-slate-100 rounded-md border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setOs('unix')}
              className={`px-3 py-1.5 text-[12.5px] font-medium rounded whitespace-nowrap transition-colors duration-150 ${
                os === 'unix'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              macOS / Linux
            </button>
            <button
              type="button"
              onClick={() => setOs('windows')}
              className={`px-3 py-1.5 text-[12.5px] font-medium rounded whitespace-nowrap transition-colors duration-150 ${
                os === 'windows'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Windows (PowerShell)
            </button>
          </div>
        </div>

        {/* Two-column layout: steps + ASCII directory tree */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
            {steps.map((step) => {
              const isCopied = copiedId === step.number;
              return (
                <div key={step.number} className="p-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[12px] font-semibold text-[#0C4B33] tabular-nums">
                        {step.number}.
                      </span>
                      <h2 className="text-[14.5px] font-semibold text-slate-900">
                        {step.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(step.number, step.command)}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0C4B33]" />
                          <span className="text-[#0C4B33]">Скопировано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Копировать</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-1 text-[13px] text-slate-500">{step.description}</p>
                  <pre className="mt-3 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-md font-mono text-[12.5px] text-slate-800 overflow-x-auto leading-relaxed">
                    {step.command}
                  </pre>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 border border-slate-200 rounded-lg bg-white overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
              <span className="text-[13px] font-semibold text-slate-900">
                Дерево директории
              </span>
              <button
                type="button"
                onClick={() => copyText('tree', ASCII_PROJECT_TREE)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
              >
                {copiedId === 'tree' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#0C4B33]" />
                    <span className="text-[#0C4B33]">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Копировать схему</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 font-mono text-[12px] leading-[1.6] text-slate-700 overflow-x-auto bg-white">
              {ASCII_PROJECT_TREE}
            </pre>
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={onDownloadZip}
                className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 text-[13.5px] font-semibold text-white bg-[#0C4B33] rounded-md hover:bg-[#093A27] transition-colors duration-150 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Скачать django_project.zip</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
