import managePy from '/django_project/manage.py?raw';
import requirementsTxt from '/django_project/requirements.txt?raw';
import envExample from '/django_project/.env.example?raw';
import gitignore from '/django_project/.gitignore?raw';

import configInitPy from '/django_project/config/__init__.py?raw';
import configSettingsPy from '/django_project/config/settings.py?raw';
import configUrlsPy from '/django_project/config/urls.py?raw';
import configWsgiPy from '/django_project/config/wsgi.py?raw';
import configAsgiPy from '/django_project/config/asgi.py?raw';

import mainInitPy from '/django_project/main/__init__.py?raw';
import mainAdminPy from '/django_project/main/admin.py?raw';
import mainAppsPy from '/django_project/main/apps.py?raw';
import mainFormsPy from '/django_project/main/forms.py?raw';
import mainModelsPy from '/django_project/main/models.py?raw';
import mainTestsPy from '/django_project/main/tests.py?raw';
import mainUrlsPy from '/django_project/main/urls.py?raw';
import mainViewsPy from '/django_project/main/views.py?raw';
import mainMigrationsInitPy from '/django_project/main/migrations/__init__.py?raw';
import mainMigration0001Py from '/django_project/main/migrations/0001_initial.py?raw';
import mainMigration0002Py from '/django_project/main/migrations/0002_siteimage.py?raw';
import mainMigration0003Py from '/django_project/main/migrations/0003_seed_site_images.py?raw';
import mainMigration0004Py from '/django_project/main/migrations/0004_update_hero_master_png.py?raw';
import mainBaseHtml from '/django_project/main/templates/main/base.html?raw';
import mainSuccessModalHtml from '/django_project/main/templates/main/success_modal/success_modal.html?raw';
import mainStyleCss from '/django_project/main/static/main/css/style.css?raw';
import mainFaviconIcoUrl from '/django_project/main/static/main/favicon/favicon.ico?url';
import mainScriptJs from '/django_project/main/static/main/js/script.js?raw';
import leafletCss from '/django_project/main/static/main/vendor/leaflet.css?raw';
import leafletJs from '/django_project/main/static/main/vendor/leaflet.js?raw';
import layersPngUrl from '/django_project/main/static/main/vendor/images/layers.png?url';
import layers2xPngUrl from '/django_project/main/static/main/vendor/images/layers-2x.png?url';
import markerIconPngUrl from '/django_project/main/static/main/vendor/images/marker-icon.png?url';
import markerIcon2xPngUrl from '/django_project/main/static/main/vendor/images/marker-icon-2x.png?url';
import markerShadowPngUrl from '/django_project/main/static/main/vendor/images/marker-shadow.png?url';

import mediaHeroBannerUrl from '/django_project/media/banner/hero_banner.jpg?url';
import mediaHeroMasterUrl from '/django_project/media/master/hero_master.png?url';
import mediaCeilingMatteUrl from '/django_project/media/ceiling_types/ceiling_matte.jpg?url';
import mediaCeilingGlossUrl from '/django_project/media/ceiling_types/ceiling_gloss.jpg?url';
import mediaCeilingSatinUrl from '/django_project/media/ceiling_types/ceiling_satin.jpg?url';
import mediaCeilingTwoLevelUrl from '/django_project/media/ceiling_types/ceiling_two_level.jpg?url';
import mediaCeilingPrintUrl from '/django_project/media/ceiling_types/ceiling_print.jpg?url';
import mediaWorkShadowLivingUrl from '/django_project/media/works/work_shadow_living.jpg?url';
import mediaWorkFloatingBedroomUrl from '/django_project/media/works/work_floating_bedroom.jpg?url';
import mediaWorkLightlinesKitchenUrl from '/django_project/media/works/work_lightlines_kitchen.jpg?url';
import mediaWorkTrackHallwayUrl from '/django_project/media/works/work_track_hallway.jpg?url';
import mediaWorkDescorStudioUrl from '/django_project/media/works/work_descor_studio.jpg?url';

export const MAIN_STYLE_CSS = mainStyleCss;
export const MAIN_SCRIPT_JS = mainScriptJs;
export const SUCCESS_MODAL_HTML = mainSuccessModalHtml;
export const LEAFLET_CSS = leafletCss;
export const LEAFLET_JS = leafletJs;
export const LEAFLET_IMAGE_URLS: Record<string, string> = {
  'layers.png': layersPngUrl,
  'layers-2x.png': layers2xPngUrl,
  'marker-icon.png': markerIconPngUrl,
  'marker-icon-2x.png': markerIcon2xPngUrl,
  'marker-shadow.png': markerShadowPngUrl,
};
export const MEDIA_IMAGE_URLS: Record<string, string> = {
  'banner/hero_banner.jpg': mediaHeroBannerUrl,
  'master/hero_master.png': mediaHeroMasterUrl,
  'ceiling_types/ceiling_matte.jpg': mediaCeilingMatteUrl,
  'ceiling_types/ceiling_gloss.jpg': mediaCeilingGlossUrl,
  'ceiling_types/ceiling_satin.jpg': mediaCeilingSatinUrl,
  'ceiling_types/ceiling_two_level.jpg': mediaCeilingTwoLevelUrl,
  'ceiling_types/ceiling_print.jpg': mediaCeilingPrintUrl,
  'works/work_shadow_living.jpg': mediaWorkShadowLivingUrl,
  'works/work_floating_bedroom.jpg': mediaWorkFloatingBedroomUrl,
  'works/work_lightlines_kitchen.jpg': mediaWorkLightlinesKitchenUrl,
  'works/work_track_hallway.jpg': mediaWorkTrackHallwayUrl,
  'works/work_descor_studio.jpg': mediaWorkDescorStudioUrl,
};

export type FileLanguage = 'python' | 'html' | 'css' | 'javascript' | 'env' | 'text' | 'image';

export interface ProjectFile {
  path: string;
  name: string;
  language: FileLanguage;
  languageLabel: string;
  role: string;
  group: 'root' | 'config' | 'main' | 'templates' | 'media';
  content: string;
  imageUrl?: string;
  byteSize?: number;
}

export interface TreeNode {
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: TreeNode[];
  file?: ProjectFile;
}

export const DJANGO_FILES: ProjectFile[] = [
  {
    path: 'config/__init__.py',
    name: '__init__.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Обозначает директорию config как Python-пакет конфигурации проекта.',
    group: 'config',
    content: configInitPy,
  },
  {
    path: 'config/asgi.py',
    name: 'asgi.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Точка входа для асинхронных серверов (Uvicorn, Daphne, Hypercorn).',
    group: 'config',
    content: configAsgiPy,
  },
  {
    path: 'config/settings.py',
    name: 'settings.py',
    language: 'python',
    languageLabel: 'Python',
    role: "Главные настройки Django: приложение 'main' в INSTALLED_APPS, шаблоны, статика, русская локаль и чтение .env.",
    group: 'config',
    content: configSettingsPy,
  },
  {
    path: 'config/urls.py',
    name: 'urls.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Корневая таблица маршрутов: подключает админку и делегирует корневой путь в main.urls.',
    group: 'config',
    content: configUrlsPy,
  },
  {
    path: 'config/wsgi.py',
    name: 'wsgi.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Точка входа для синхронных production-серверов (Gunicorn, uWSGI).',
    group: 'config',
    content: configWsgiPy,
  },
  {
    path: 'main/__init__.py',
    name: '__init__.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Обозначает директорию main как Python-пакет Django-приложения.',
    group: 'main',
    content: mainInitPy,
  },
  {
    path: 'main/admin.py',
    name: 'admin.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Регистрация модели ContactRequest в административной панели Django с поиском и фильтром по дате.',
    group: 'main',
    content: mainAdminPy,
  },
  {
    path: 'main/apps.py',
    name: 'apps.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Конфигурация приложения MainConfig, подключённая в INSTALLED_APPS.',
    group: 'main',
    content: mainAppsPy,
  },
  {
    path: 'main/forms.py',
    name: 'forms.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Серверная форма ContactRequestForm: нормализация и валидация имени и телефона перед сохранением в БД.',
    group: 'main',
    content: mainFormsPy,
  },
  {
    path: 'main/migrations/__init__.py',
    name: '__init__.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Хранилище файлов миграций схемы базы данных для приложения main.',
    group: 'main',
    content: mainMigrationsInitPy,
  },
  {
    path: 'main/migrations/0001_initial.py',
    name: '0001_initial.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Начальная миграция Django, создающая таблицу ContactRequest в базе данных.',
    group: 'main',
    content: mainMigration0001Py,
  },
  {
    path: 'main/migrations/0002_siteimage.py',
    name: '0002_siteimage.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Миграция Django, создающая таблицу SiteImage для хранения имён и файлов изображений сайта.',
    group: 'main',
    content: mainMigration0002Py,
  },
  {
    path: 'main/migrations/0003_seed_site_images.py',
    name: '0003_seed_site_images.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Миграция данных: автоматически заполняет таблицу SiteImage записями баннера, исполнителя, видов потолков и работ.',
    group: 'main',
    content: mainMigration0003Py,
  },
  {
    path: 'main/migrations/0004_update_hero_master_png.py',
    name: '0004_update_hero_master_png.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Миграция данных: обновляет запись SiteImage(key="hero_master") на PNG-версию с прозрачным фоном.',
    group: 'main',
    content: mainMigration0004Py,
  },
  {
    path: 'main/models.py',
    name: 'models.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Модели ContactRequest (заявки с сайта) и SiteImage (имена и файлы изображений из media/).',
    group: 'main',
    content: mainModelsPy,
  },
  {
    path: 'main/static/main/css/style.css',
    name: 'style.css',
    language: 'css',
    languageLabel: 'CSS',
    role: 'Интегрированная таблица стилей «Горизонт» (пути к шрифтам адаптированы под Django static: ../fonts/).',
    group: 'main',
    content: mainStyleCss,
  },
  {
    path: 'main/static/main/favicon/favicon.ico',
    name: 'favicon.ico',
    language: 'image',
    languageLabel: 'ICO',
    role: 'Фавикон сайта (16×16, 32×32, 48×48) — подключён в base.html и по корневому маршруту /favicon.ico. Замените файл на свой .ico при необходимости.',
    group: 'main',
    content: '',
    imageUrl: mainFaviconIcoUrl,
    byteSize: 516,
  },
  {
    path: 'main/static/main/js/script.js',
    name: 'script.js',
    language: 'javascript',
    languageLabel: 'JavaScript',
    role: 'Клиентский скрипт «Горизонт»: маска телефона, параллакс, слайдер работ, калькулятор, модалки и карта Leaflet.',
    group: 'main',
    content: mainScriptJs,
  },
  {
    path: 'main/static/main/vendor/leaflet.css',
    name: 'leaflet.css',
    language: 'css',
    languageLabel: 'CSS',
    role: 'Стили библиотеки карт Leaflet, подключённые в main/templates/main/base.html (изображения загружаются из images/).',
    group: 'main',
    content: leafletCss,
  },
  {
    path: 'main/static/main/vendor/leaflet.js',
    name: 'leaflet.js',
    language: 'javascript',
    languageLabel: 'JavaScript',
    role: 'Локальная библиотека интерактивных карт Leaflet, подключённая в base.html перед main/js/script.js.',
    group: 'main',
    content: leafletJs,
  },
  {
    path: 'main/static/main/vendor/images/layers.png',
    name: 'layers.png',
    language: 'image',
    languageLabel: 'PNG',
    role: 'Иконка переключателя слоёв карты Leaflet (подключается через url(images/layers.png) в leaflet.css).',
    group: 'main',
    content: '',
    imageUrl: layersPngUrl,
    byteSize: 696,
  },
  {
    path: 'main/static/main/vendor/images/layers-2x.png',
    name: 'layers-2x.png',
    language: 'image',
    languageLabel: 'PNG',
    role: 'Retina-иконка переключателя слоёв карты Leaflet (подключается через url(images/layers-2x.png) в leaflet.css).',
    group: 'main',
    content: '',
    imageUrl: layers2xPngUrl,
    byteSize: 1259,
  },
  {
    path: 'main/static/main/vendor/images/marker-icon.png',
    name: 'marker-icon.png',
    language: 'image',
    languageLabel: 'PNG',
    role: 'Стандартный маркер карты Leaflet (подключается из vendor/images/ через leaflet.css и L.Icon.Default).',
    group: 'main',
    content: '',
    imageUrl: markerIconPngUrl,
    byteSize: 1466,
  },
  {
    path: 'main/static/main/vendor/images/marker-icon-2x.png',
    name: 'marker-icon-2x.png',
    language: 'image',
    languageLabel: 'PNG',
    role: 'Retina-маркер карты Leaflet (2x) для экранов высокой плотности.',
    group: 'main',
    content: '',
    imageUrl: markerIcon2xPngUrl,
    byteSize: 2464,
  },
  {
    path: 'main/static/main/vendor/images/marker-shadow.png',
    name: 'marker-shadow.png',
    language: 'image',
    languageLabel: 'PNG',
    role: 'Тень стандартного маркера карты Leaflet (используется совместно с marker-icon.png).',
    group: 'main',
    content: '',
    imageUrl: markerShadowPngUrl,
    byteSize: 618,
  },
  {
    path: 'main/templates/main/base.html',
    name: 'base.html',
    language: 'html',
    languageLabel: 'Django HTML',
    role: 'Интегрированный шаблон главной страницы («Горизонт») с подключением Leaflet, CSS/JS, форм и {% include success_modal %}.',
    group: 'main',
    content: mainBaseHtml,
  },
  {
    path: 'main/templates/main/success_modal/success_modal.html',
    name: 'success_modal.html',
    language: 'html',
    languageLabel: 'Django HTML',
    role: 'Очищенный фрагмент модального окна «Заявка отправлена», подключаемый в base.html через {% include %}.',
    group: 'main',
    content: mainSuccessModalHtml,
  },
  {
    path: 'main/tests.py',
    name: 'tests.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Тесты доступности страницы, сохранения заявки ContactRequest в БД, отправки письма на arttem.900@mail.ru и редиректа.',
    group: 'main',
    content: mainTestsPy,
  },
  {
    path: 'main/urls.py',
    name: 'urls.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Внутренняя маршрутизация приложения main с пространством имён app_name = "main".',
    group: 'main',
    content: mainUrlsPy,
  },
  {
    path: 'main/views.py',
    name: 'views.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Контроллер main:index: сохраняет заявки в БД, отправляет письмо на arttem.900@mail.ru и передаёт site_images из media/.',
    group: 'main',
    content: mainViewsPy,
  },
  {
    path: 'media/banner/hero_banner.jpg',
    name: 'hero_banner.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Изображение главного баннера (#hero), привязано к записи SiteImage(key="hero_banner").',
    group: 'media',
    content: '',
    imageUrl: mediaHeroBannerUrl,
    byteSize: 806656,
  },
  {
    path: 'media/master/hero_master.png',
    name: 'hero_master.png',
    language: 'image',
    languageLabel: 'PNG',
    role: 'Фото исполнителя с прозрачным фоном (только человек), запись SiteImage(key="hero_master").',
    group: 'media',
    content: '',
    imageUrl: mediaHeroMasterUrl,
    byteSize: 553929,
  },
  {
    path: 'media/ceiling_types/ceiling_matte.jpg',
    name: 'ceiling_matte.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото вида потолка «Матовые», запись SiteImage(key="ceiling_matte").',
    group: 'media',
    content: '',
    imageUrl: mediaCeilingMatteUrl,
    byteSize: 797346,
  },
  {
    path: 'media/ceiling_types/ceiling_gloss.jpg',
    name: 'ceiling_gloss.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото вида потолка «Глянцевые», запись SiteImage(key="ceiling_gloss").',
    group: 'media',
    content: '',
    imageUrl: mediaCeilingGlossUrl,
    byteSize: 685350,
  },
  {
    path: 'media/ceiling_types/ceiling_satin.jpg',
    name: 'ceiling_satin.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото вида потолка «Сатиновые», запись SiteImage(key="ceiling_satin").',
    group: 'media',
    content: '',
    imageUrl: mediaCeilingSatinUrl,
    byteSize: 666886,
  },
  {
    path: 'media/ceiling_types/ceiling_two_level.jpg',
    name: 'ceiling_two_level.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото вида потолка «Двухуровневые», запись SiteImage(key="ceiling_two_level").',
    group: 'media',
    content: '',
    imageUrl: mediaCeilingTwoLevelUrl,
    byteSize: 741040,
  },
  {
    path: 'media/ceiling_types/ceiling_print.jpg',
    name: 'ceiling_print.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото вида потолка «Фотопечать», запись SiteImage(key="ceiling_print").',
    group: 'media',
    content: '',
    imageUrl: mediaCeilingPrintUrl,
    byteSize: 694044,
  },
  {
    path: 'media/works/work_shadow_living.jpg',
    name: 'work_shadow_living.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото работы: гостиная с теневым профилем EuroKRAAB и магнитным треком (34 м²).',
    group: 'media',
    content: '',
    imageUrl: mediaWorkShadowLivingUrl,
    byteSize: 706011,
  },
  {
    path: 'media/works/work_floating_bedroom.jpg',
    name: 'work_floating_bedroom.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото работы: спальня с парящим контуром 3000K и скрытой нишей (21 м²).',
    group: 'media',
    content: '',
    imageUrl: mediaWorkFloatingBedroomUrl,
    byteSize: 734572,
  },
  {
    path: 'media/works/work_lightlines_kitchen.jpg',
    name: 'work_lightlines_kitchen.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото работы: кухня-столовая со световыми линиями Slott (28 м²).',
    group: 'media',
    content: '',
    imageUrl: mediaWorkLightlinesKitchenUrl,
    byteSize: 699698,
  },
  {
    path: 'media/works/work_track_hallway.jpg',
    name: 'work_track_hallway.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото работы: коридор и прихожая с осевым треком (16 м²).',
    group: 'media',
    content: '',
    imageUrl: mediaWorkTrackHallwayUrl,
    byteSize: 715714,
  },
  {
    path: 'media/works/work_descor_studio.jpg',
    name: 'work_descor_studio.jpg',
    language: 'image',
    languageLabel: 'JPEG',
    role: 'Фото работы: квартира-студия с тканевым полотном Descor (42 м²).',
    group: 'media',
    content: '',
    imageUrl: mediaWorkDescorStudioUrl,
    byteSize: 718799,
  },
  {
    path: '.env.example',
    name: '.env.example',
    language: 'env',
    languageLabel: 'ENV',
    role: 'Шаблон переменных окружения (SECRET_KEY, DEBUG, ALLOWED_HOSTS) для локального .env.',
    group: 'root',
    content: envExample,
  },
  {
    path: '.gitignore',
    name: '.gitignore',
    language: 'text',
    languageLabel: 'Git',
    role: 'Исключает кэш Python, venv, SQLite-базу, .env и собранную статику из Git.',
    group: 'root',
    content: gitignore,
  },
  {
    path: 'manage.py',
    name: 'manage.py',
    language: 'python',
    languageLabel: 'Python',
    role: 'Командная утилита Django для запуска сервера, миграций, тестов и создания суперпользователя.',
    group: 'root',
    content: managePy,
  },
  {
    path: 'requirements.txt',
    name: 'requirements.txt',
    language: 'text',
    languageLabel: 'Pip',
    role: 'Список зависимостей Python: Django 5.1 и python-dotenv для загрузки .env.',
    group: 'root',
    content: requirementsTxt,
  },
];

export function buildFileTree(files: ProjectFile[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const file of files) {
    const segments = file.path.split('/');
    let currentLevel = root;

    for (let i = 0; i < segments.length; i += 1) {
      const segment = segments[i];
      const currentPath = segments.slice(0, i + 1).join('/');
      const isFile = i === segments.length - 1;

      if (isFile) {
        currentLevel.push({
          name: segment,
          path: currentPath,
          type: 'file',
          file,
        });
      } else {
        let folder = currentLevel.find(
          (node) => node.type === 'folder' && node.name === segment
        );
        if (!folder) {
          folder = {
            name: segment,
            path: currentPath,
            type: 'folder',
            children: [],
          };
          currentLevel.push(folder);
        }
        currentLevel = folder.children!;
      }
    }
  }

  const sortNodes = (nodes: TreeNode[]): TreeNode[] => {
    return nodes
      .sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'folder' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      })
      .map((node) =>
        node.children ? { ...node, children: sortNodes(node.children) } : node
      );
  };

  return sortNodes(root);
}

export const ASCII_PROJECT_TREE = `django_project/
├── config/
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── main/
│   ├── migrations/
│   │   ├── __init__.py
│   │   ├── 0001_initial.py
│   │   ├── 0002_siteimage.py
│   │   ├── 0003_seed_site_images.py
│   │   └── 0004_update_hero_master_png.py
│   ├── static/
│   │   └── main/
│   │       ├── css/
│   │       │   └── style.css
│   │       ├── favicon/
│   │       │   └── favicon.ico
│   │       ├── js/
│   │       │   └── script.js
│   │       └── vendor/
│   │           ├── images/
│   │           │   ├── layers-2x.png
│   │           │   ├── layers.png
│   │           │   ├── marker-icon-2x.png
│   │           │   ├── marker-icon.png
│   │           │   └── marker-shadow.png
│   │           ├── leaflet.css
│   │           └── leaflet.js
│   ├── templates/
│   │   └── main/
│   │       ├── success_modal/
│   │       │   └── success_modal.html
│   │       └── base.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── forms.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── media/
│   ├── banner/
│   │   └── hero_banner.jpg
│   ├── ceiling_types/
│   │   ├── ceiling_gloss.jpg
│   │   ├── ceiling_matte.jpg
│   │   ├── ceiling_print.jpg
│   │   ├── ceiling_satin.jpg
│   │   └── ceiling_two_level.jpg
│   ├── master/
│   │   └── hero_master.png
│   └── works/
│       ├── work_descor_studio.jpg
│       ├── work_floating_bedroom.jpg
│       ├── work_lightlines_kitchen.jpg
│       ├── work_shadow_living.jpg
│       └── work_track_hallway.jpg
├── .env.example
├── .gitignore
├── manage.py
└── requirements.txt`;

export function formatBytes(textOrBytes: string | number): string {
  const bytes =
    typeof textOrBytes === 'number'
      ? textOrBytes
      : new TextEncoder().encode(textOrBytes).length;
  if (bytes === 0) return '0 Б';
  if (bytes < 1024) return `${bytes} Б`;
  return `${(bytes / 1024).toFixed(1)} КБ`;
}

export function countLines(text: string): number {
  if (!text) return 0;
  return text.replace(/\n$/, '').split('\n').length;
}
