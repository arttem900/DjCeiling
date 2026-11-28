import json
import logging

from django.conf import settings
from django.core.mail import send_mail
from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.http import require_POST

from .forms import ContactRequestForm
from .models import ContactRequest, SiteImage

logger = logging.getLogger(__name__)


def _is_ajax_request(request: HttpRequest) -> bool:
    """Определяет, является ли запрос асинхронным (AJAX / Fetch JSON)."""
    requested_with = request.headers.get('X-Requested-With', '')
    accept = request.headers.get('Accept', '')
    return requested_with == 'XMLHttpRequest' or 'application/json' in accept


def _extract_contact_payload(request: HttpRequest) -> dict[str, str]:
    """Извлекает имя и телефон из FormData/POST или JSON-тела запроса."""
    content_type = request.content_type or ''
    if content_type.startswith('application/json'):
        try:
            parsed = json.loads(request.body.decode('utf-8'))
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError):
            parsed = {}
        if not isinstance(parsed, dict):
            parsed = {}
        name = parsed.get('send_name') or parsed.get('name') or ''
        phone = parsed.get('send_phone') or parsed.get('phone') or ''
    else:
        name = request.POST.get('send_name') or request.POST.get('name', '')
        phone = request.POST.get('send_phone') or request.POST.get('phone', '')

    return {
        'name': str(name) if name is not None else '',
        'phone': str(phone) if phone is not None else '',
    }


def _send_contact_notification(contact_request: ContactRequest) -> bool:
    """Отправляет уведомление о новой заявке на почту получателя."""
    recipient = getattr(settings, 'CONTACT_RECIPIENT_EMAIL', 'ap9828758@gmail.com')
    created_local = timezone.localtime(contact_request.created_at).strftime('%d.%m.%Y %H:%M')
    subject = f'Новая заявка с сайта «Горизонт»: {contact_request.name}'
    body = (
        'Поступила новая заявка с сайта «Горизонт».\n\n'
        f'Имя: {contact_request.name}\n'
        f'Телефон: {contact_request.phone}\n'
        f'Дата и время: {created_local}\n'
        f'ID заявки в базе данных: {contact_request.pk}\n'
    )
    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient],
            fail_silently=False,
        )
        return True
    except Exception:
        logger.exception(
            'Не удалось отправить письмо по заявке #%s на %s',
            contact_request.pk,
            recipient,
        )
        return False


def _format_form_errors(form: ContactRequestForm) -> dict[str, list[str]]:
    """Преобразует ошибки Django-формы в словарь для JSON-ответа."""
    return {
        field: [str(msg) for msg in error_list]
        for field, error_list in form.errors.items()
    }


def _process_contact_submission(
    request: HttpRequest,
) -> tuple[ContactRequest | None, ContactRequestForm, bool]:
    """Валидирует заявку, сохраняет её в БД и отправляет уведомление на почту."""
    form = ContactRequestForm(_extract_contact_payload(request))
    if form.is_valid():
        contact_request = form.save()
        email_sent = _send_contact_notification(contact_request)
        return contact_request, form, email_sent
    return None, form, False


def _json_contact_response(
    contact_request: ContactRequest | None,
    form: ContactRequestForm,
    email_sent: bool,
) -> JsonResponse:
    """Формирует JSON-ответ для AJAX-отправки форм."""
    if contact_request is not None:
        return JsonResponse(
            {
                'ok': True,
                'id': contact_request.pk,
                'email_sent': email_sent,
                'message': 'Заявка успешно отправлена! Мы перезвоним в течение 5 минут.',
            },
            status=201,
        )

    errors = _format_form_errors(form)
    first_error = next(
        (messages_list[0] for messages_list in errors.values() if messages_list),
        'Проверьте правильность заполнения полей формы.',
    )
    return JsonResponse(
        {
            'ok': False,
            'message': first_error,
            'errors': errors,
        },
        status=400,
    )


@require_POST
def submit_contact(request: HttpRequest) -> JsonResponse:
    """AJAX-эндпоинт для отправки заявок со всех форм сайта без перезагрузки страницы."""
    contact_request, form, email_sent = _process_contact_submission(request)
    return _json_contact_response(contact_request, form, email_sent)


def index(request: HttpRequest) -> HttpResponse:
    """Главная страница приложения main (лендинг «Горизонт») и приём заявок со всех форм."""
    form_errors = None

    if request.method == 'POST':
        contact_request, form, email_sent = _process_contact_submission(request)
        if _is_ajax_request(request):
            return _json_contact_response(contact_request, form, email_sent)

        if contact_request is not None:
            return redirect(f"{reverse('main:index')}?submitted=1")
        form_errors = form.errors

    show_success_modal = request.GET.get('submitted') == '1'

    site_images = {
        item.key: item
        for item in SiteImage.objects.all()
    }

    return render(
        request,
        'main/base.html',
        {
            'show_success_modal': show_success_modal,
            'form_errors': form_errors,
            'site_images': site_images,
        },
    )
