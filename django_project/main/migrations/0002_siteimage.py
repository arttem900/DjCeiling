from django.core.validators import FileExtensionValidator
from django.db import migrations, models

import main.models


class Migration(migrations.Migration):

    dependencies = [
        ('main', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='SiteImage',
            fields=[
                (
                    'id',
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name='ID',
                    ),
                ),
                (
                    'key',
                    models.SlugField(
                        help_text='Уникальный ключ для вывода изображения в шаблоне (например, hero_banner).',
                        max_length=64,
                        unique=True,
                        verbose_name='Ключ слота',
                    ),
                ),
                (
                    'title',
                    models.CharField(max_length=150, verbose_name='Название'),
                ),
                (
                    'category',
                    models.CharField(
                        choices=[
                            ('banner', 'Изображение баннера'),
                            ('master', 'Фото исполнителя'),
                            ('ceiling_types', 'Фото видов потолков'),
                            ('works', 'Фото моих работ'),
                        ],
                        db_index=True,
                        max_length=20,
                        verbose_name='Раздел сайта',
                    ),
                ),
                (
                    'image',
                    models.ImageField(
                        upload_to=main.models.site_image_upload_to,
                        validators=[
                            FileExtensionValidator(['jpg', 'jpeg', 'png', 'webp'])
                        ],
                        verbose_name='Файл изображения',
                    ),
                ),
                (
                    'image_name',
                    models.CharField(
                        blank=True,
                        max_length=255,
                        verbose_name='Имя файла изображения',
                    ),
                ),
                (
                    'alt_text',
                    models.CharField(
                        blank=True,
                        max_length=255,
                        verbose_name='Alt-описание',
                    ),
                ),
                (
                    'sort_order',
                    models.PositiveSmallIntegerField(
                        default=0,
                        verbose_name='Порядок отображения',
                    ),
                ),
                (
                    'updated_at',
                    models.DateTimeField(
                        auto_now=True,
                        verbose_name='Дата обновления',
                    ),
                ),
            ],
            options={
                'verbose_name': 'Изображение сайта',
                'verbose_name_plural': 'Изображения сайта',
                'ordering': ['category', 'sort_order', 'id'],
            },
        ),
    ]
