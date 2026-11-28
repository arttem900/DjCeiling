from django.db import migrations


def switch_hero_master_to_png(apps, schema_editor):
    SiteImage = apps.get_model('main', 'SiteImage')
    SiteImage.objects.filter(key='hero_master').update(
        image='master/hero_master.png',
        image_name='hero_master.png',
    )


def revert_hero_master_to_jpg(apps, schema_editor):
    SiteImage = apps.get_model('main', 'SiteImage')
    SiteImage.objects.filter(key='hero_master').update(
        image='master/hero_master.jpg',
        image_name='hero_master.jpg',
    )


class Migration(migrations.Migration):

    dependencies = [
        ('main', '0003_seed_site_images'),
    ]

    operations = [
        migrations.RunPython(switch_hero_master_to_png, revert_hero_master_to_jpg),
    ]
