"""
Корневая маршрутизация URL проекта.
Все маршруты приложения main подключаются с корневого пути.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.contrib.staticfiles.storage import staticfiles_storage
from django.urls import include, path
from django.views.generic.base import RedirectView
from django.views.generic import TemplateView

urlpatterns = [
    path('admin/', admin.site.urls),
    # path(
    #     'favicon.ico',
    #     RedirectView.as_view(
    #         url=staticfiles_storage.url('main/favicon/favicon.ico'),
    #         permanent=True,
    #     ),
    #     name='favicon',
    # ),
    path('', include('main.urls')),
    path(
        "sitemap.xml",
        TemplateView.as_view(
            template_name="sitemap.xml",
            content_type="application/xml",
        ),
        name="sitemap",
    ),
    path(
        "robots.txt",
        TemplateView.as_view(
            template_name="robots.txt",
            content_type="text/plain",
        ),
        name="robots",
    ),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
