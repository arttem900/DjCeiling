import os
import re

from django.core.validators import FileExtensionValidator, RegexValidator
from django.db import models


def normalize_phone(value: str) -> str:
    """Очищает номер от пробелов, скобок и дефисов, приводя РФ-номера к формату +7XXXXXXXXXX."""
    raw = (value or '').strip()
    if not raw:
        return ''

    has_plus = raw.startswith('+')
    digits = re.sub(r'\D', '', raw)
    if not digits:
        return raw

    if len(digits) == 11 and digits.startswith('8'):
        return f'+7{digits[1:]}'
    if len(digits) == 11 and digits.startswith('7'):
        return f'+{digits}'
    if len(digits) == 10:
        return f'+7{digits}'
    return f'+{digits}' if has_plus else digits


def site_image_upload_to(instance: 'SiteImage', filename: str) -> str:
    """Сохраняет загруженные изображения в media/<категория>/<имя_файла> без обхода путей."""
    allowed_folders = {'banner', 'master', 'ceiling_types', 'works'}
    folder = instance.category if instance.category in allowed_folders else 'uploads'
    safe_name = os.path.basename(filename)
    return f'{folder}/{safe_name}'


class ContactRequest(models.Model):
    # Валидатор разрешает только цифры и необязательный знак '+' (от 9 до 15 цифр)
    phone_regex = RegexValidator(
        regex=r'^\+?\d{9,15}$',
        message="Номер телефона должен быть в формате: '+79991234567'. Допускается от 9 до 15 цифр.",
    )

    name = models.CharField(
        max_length=100,
        verbose_name='Имя',
    )
    phone = models.CharField(
        validators=[phone_regex],
        max_length=20,
        verbose_name='Номер телефона',
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания',
    )

    class Meta:
        verbose_name = 'Заявка'
        verbose_name_plural = 'Заявки'
        ordering = ['-created_at']

    def clean(self) -> None:
        super().clean()
        self.name = ' '.join((self.name or '').split())
        self.phone = normalize_phone(self.phone)

    def save(self, *args, **kwargs):
        self.name = ' '.join((self.name or '').split())
        self.phone = normalize_phone(self.phone)
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f'{self.name} ({self.phone})'


class SiteImage(models.Model):
    """Хранение имён и файлов изображений сайта (баннер, исполнитель, виды потолков, работы)."""

    class Category(models.TextChoices):
        BANNER = 'banner', 'Изображение баннера'
        MASTER = 'master', 'Фото исполнителя'
        CEILING_TYPE = 'ceiling_types', 'Фото видов потолков'
        WORK = 'works', 'Фото моих работ'

    key = models.SlugField(
        max_length=64,
        unique=True,
        verbose_name='Ключ слота',
        help_text='Уникальный ключ для вывода изображения в шаблоне (например, hero_banner).',
    )
    title = models.CharField(
        max_length=150,
        verbose_name='Название',
    )
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        db_index=True,
        verbose_name='Раздел сайта',
    )
    image = models.ImageField(
        upload_to=site_image_upload_to,
        validators=[FileExtensionValidator(['jpg', 'jpeg', 'png', 'webp'])],
        verbose_name='Файл изображения',
    )
    image_name = models.CharField(
        max_length=255,
        blank=True,
        verbose_name='Имя файла изображения',
    )
    alt_text = models.CharField(
        max_length=255,
        blank=True,
        verbose_name='Alt-описание',
    )
    sort_order = models.PositiveSmallIntegerField(
        default=0,
        verbose_name='Порядок отображения',
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления',
    )

    class Meta:
        verbose_name = 'Изображение сайта'
        verbose_name_plural = 'Изображения сайта'
        ordering = ['category', 'sort_order', 'id']

    def save(self, *args, **kwargs):
        if self.image and self.image.name:
            self.image_name = os.path.basename(self.image.name)
        return super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f'{self.title} — {self.image_name or self.key}'
