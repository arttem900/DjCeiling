from django.core.validators import RegexValidator
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name='ContactRequest',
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
                    'name',
                    models.CharField(max_length=100, verbose_name='Имя'),
                ),
                (
                    'phone',
                    models.CharField(
                        max_length=20,
                        validators=[
                            RegexValidator(
                                message="Номер телефона должен быть в формате: '+79991234567'. Допускается от 9 до 15 цифр.",
                                regex='^\\+?\\d{9,15}$',
                            )
                        ],
                        verbose_name='Номер телефона',
                    ),
                ),
                (
                    'created_at',
                    models.DateTimeField(
                        auto_now_add=True,
                        verbose_name='Дата создания',
                    ),
                ),
            ],
            options={
                'verbose_name': 'Заявка',
                'verbose_name_plural': 'Заявки',
                'ordering': ['-created_at'],
            },
        ),
    ]
