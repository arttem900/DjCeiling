import { ArrowRight } from 'lucide-react';

interface ArchitectureViewProps {
  onOpenFile: (path: string) => void;
}

const REQUEST_CHAIN = [
  {
    step: '01',
    label: 'Корневые маршруты',
    file: 'config/urls.py',
    detail: "Передаёт запросы с '' в main.urls",
  },
  {
    step: '02',
    label: 'Маршруты приложения',
    file: 'main/urls.py',
    detail: "Сопоставляет '/' с views.index (main:index)",
  },
  {
    step: '03',
    label: 'Контроллер',
    file: 'main/views.py',
    detail: 'Собирает context и вызывает render()',
  },
  {
    step: '04',
    label: 'HTML-шаблон',
    file: 'main/templates/main/base.html',
    detail: 'Рендерит страницу с подключением {% static %} и {% csrf_token %}',
  },
];

const DIRECTORY_GUIDE = [
  {
    entry: 'config/',
    type: 'Пакет проекта',
    purpose: 'Глобальная конфигурация Django: настройки, корневые URL, WSGI и ASGI.',
    openPath: 'config/settings.py',
  },
  {
    entry: 'main/',
    type: 'Приложение',
    purpose: 'Единственное прикладное приложение проекта: модели, представления, маршруты, тесты и админка.',
    openPath: 'main/apps.py',
  },
  {
    entry: 'main/migrations/',
    type: 'Миграции БД',
    purpose: 'Автоматически генерируемые миграции схемы базы данных после makemigrations.',
    openPath: 'main/migrations/__init__.py',
  },
  {
    entry: 'main/templates/main/',
    type: 'Шаблоны приложения',
    purpose: 'Изолированное пространство имён шаблонов приложения main (исключает коллизии имён).',
    openPath: 'main/templates/main/base.html',
  },
  {
    entry: 'main/templates/main/success_modal/',
    type: 'Модалка успеха',
    purpose: 'HTML-компонент окна «Заявка отправлена», подключаемый в base.html через {% include %}.',
    openPath: 'main/templates/main/success_modal/success_modal.html',
  },
  {
    entry: 'main/static/main/',
    type: 'Статика приложения',
    purpose: 'CSS, JavaScript и изображения приложения main с префиксом main/.',
    openPath: 'main/static/main/css/style.css',
  },
  {
    entry: 'main/static/main/vendor/',
    type: 'Библиотеки карты',
    purpose: 'Локальные файлы Leaflet (leaflet.css, leaflet.js) и маркеры/слои в папке images/.',
    openPath: 'main/static/main/vendor/leaflet.css',
  },
  {
    entry: 'media/',
    type: 'Медиафайлы',
    purpose: 'Изображения баннера, мастера, видов потолков и портфолио, связанные с таблицей SiteImage (MEDIA_ROOT).',
    openPath: 'media/banner/hero_banner.jpg',
  },
  {
    entry: 'manage.py',
    type: 'CLI-утилита',
    purpose: 'Точка входа для команд runserver, migrate, makemigrations, test и createsuperuser.',
    openPath: 'manage.py',
  },
  {
    entry: 'requirements.txt',
    type: 'Зависимости',
    purpose: 'Фиксирует Django 5.1 и python-dotenv для воспроизводимой установки через pip.',
    openPath: 'requirements.txt',
  },
  {
    entry: '.env.example',
    type: 'Конфигурация среды',
    purpose: 'Безопасный шаблон секретов и настроек (SECRET_KEY, DEBUG, ALLOWED_HOSTS).',
    openPath: '.env.example',
  },
];

export function ArchitectureView({ onOpenFile }: ArchitectureViewProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
        {/* Intro */}
        <section>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900">
            Архитектура директории проекта
          </h1>
          <p className="mt-2 text-[15px] text-slate-600 max-w-2xl leading-relaxed">
            Конфигурация вынесена в пакет <code className="font-mono text-[13.5px] text-slate-800">config/</code>,
            а бизнес-логика, маршруты, шаблоны и статика сгруппированы внутри единственного приложения{' '}
            <code className="font-mono text-[13.5px] text-slate-800">main/</code> по официальным рекомендациям Django.
          </p>
        </section>

        {/* Request lifecycle flow */}
        <section>
          <h2 className="text-[16px] font-semibold text-slate-900 mb-4">
            Обработка HTTP-запроса по маршруту /
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 border border-slate-200 rounded-lg divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-white">
            {REQUEST_CHAIN.map((item) => (
              <button
                key={item.file}
                type="button"
                onClick={() => onOpenFile(item.file)}
                className="group p-4 text-left hover:bg-slate-50 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0C4B33]"
              >
                <div className="flex items-center justify-between text-[12px] text-slate-400 font-mono tabular-nums">
                  <span>{item.step}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#0C4B33] group-hover:translate-x-0.5 transition-all duration-150" />
                </div>
                <div className="mt-2 text-[14px] font-semibold text-slate-900">
                  {item.label}
                </div>
                <div className="mt-1 font-mono text-[12px] text-[#0C4B33] truncate">
                  {item.file}
                </div>
                <p className="mt-2 text-[12.5px] text-slate-600 leading-snug">
                  {item.detail}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Directory structure reference table */}
        <section>
          <h2 className="text-[16px] font-semibold text-slate-900 mb-4">
            Назначение каталогов и ключевых файлов
          </h2>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[12px] font-semibold text-slate-600">
                    <th className="py-3 px-4 w-56">Путь</th>
                    <th className="py-3 px-4 w-44">Роль</th>
                    <th className="py-3 px-4">Описание</th>
                    <th className="py-3 px-4 w-28 text-right">Код</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-[13.5px]">
                  {DIRECTORY_GUIDE.map((row) => (
                    <tr
                      key={row.entry}
                      className="hover:bg-slate-50/70 transition-colors duration-150"
                    >
                      <td className="py-3 px-4 font-mono text-[13px] font-medium text-slate-900 whitespace-nowrap">
                        {row.entry}
                      </td>
                      <td className="py-3 px-4 text-[13px] text-slate-500 whitespace-nowrap">
                        {row.type}
                      </td>
                      <td className="py-3 px-4 text-slate-700 leading-snug">
                        {row.purpose}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenFile(row.openPath)}
                          className="text-[13px] font-medium text-[#0C4B33] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C4B33]"
                        >
                          Открыть
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
