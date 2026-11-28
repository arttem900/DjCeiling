from django.db import migrations


INITIAL_SITE_IMAGES = [
    # 1. Изображение баннера
    {
        'key': 'hero_banner',
        'title': 'Главный баннер',
        'category': 'banner',
        'image': 'banner/hero_banner.jpg',
        'image_name': 'hero_banner.jpg',
        'alt_text': 'Современная гостиная с теневым натяжным потолком и магнитным треком',
        'sort_order': 1,
    },
    # 2. Фото исполнителя (PNG с прозрачным фоном)
    {
        'key': 'hero_master',
        'title': 'Алексей Соколов — мастер-технолог',
        'category': 'master',
        'image': 'master/hero_master.png',
        'image_name': 'hero_master.png',
        'alt_text': 'Алексей Соколов — мастер по монтажу натяжных потолков с лазерным дальномером',
        'sort_order': 1,
    },
    # 3. Фото видов потолков (9 видов)
    {
        'key': 'ceiling_matte',
        'title': 'Матовые потолки',
        'category': 'ceiling_types',
        'image': 'ceiling_types/ceiling_matte.jpg',
        'image_name': 'ceiling_matte.jpg',
        'alt_text': 'Матовые натяжные потолки в скандинавской гостиной',
        'sort_order': 1,
    },
    {
        'key': 'ceiling_gloss',
        'title': 'Глянцевые потолки',
        'category': 'ceiling_types',
        'image': 'ceiling_types/ceiling_gloss.jpg',
        'image_name': 'ceiling_gloss.jpg',
        'alt_text': 'Глянцевые натяжные потолки с зеркальным отражением',
        'sort_order': 2,
    },
    {
        'key': 'ceiling_satin',
        'title': 'Сатиновые потолки',
        'category': 'ceiling_types',
        'image': 'ceiling_types/ceiling_satin.jpg',
        'image_name': 'ceiling_satin.jpg',
        'alt_text': 'Сатиновые натяжные потолки с мягким перламутровым блеском',
        'sort_order': 3,
    },
    {
        'key': 'ceiling_fabric',
        'title': 'Тканевые потолки',
        'category': 'ceiling_types',
        'image': 'works/work_descor_studio.jpg',
        'image_name': 'work_descor_studio.jpg',
        'alt_text': 'Тканевые натяжные потолки Descor в студии',
        'sort_order': 4,
    },
    {
        'key': 'ceiling_backlit',
        'title': 'Потолки с подсветкой',
        'category': 'ceiling_types',
        'image': 'works/work_floating_bedroom.jpg',
        'image_name': 'work_floating_bedroom.jpg',
        'alt_text': 'Натяжные потолки с парящей светодиодной подсветкой',
        'sort_order': 5,
    },
    {
        'key': 'ceiling_two_level',
        'title': 'Двухуровневые потолки',
        'category': 'ceiling_types',
        'image': 'ceiling_types/ceiling_two_level.jpg',
        'image_name': 'ceiling_two_level.jpg',
        'alt_text': 'Двухуровневые натяжные потолки с контурной подсветкой',
        'sort_order': 6,
    },
    {
        'key': 'ceiling_shadow',
        'title': 'Теневые потолки',
        'category': 'ceiling_types',
        'image': 'works/work_shadow_living.jpg',
        'image_name': 'work_shadow_living.jpg',
        'alt_text': 'Теневые натяжные потолки на профиле EuroKRAAB',
        'sort_order': 7,
    },
    {
        'key': 'ceiling_gapless',
        'title': 'Бесщелевые потолки',
        'category': 'ceiling_types',
        'image': 'works/work_lightlines_kitchen.jpg',
        'image_name': 'work_lightlines_kitchen.jpg',
        'alt_text': 'Бесщелевые натяжные потолки KRAAB в кухне-столовой',
        'sort_order': 8,
    },
    {
        'key': 'ceiling_print',
        'title': 'Потолки с фотопечатью',
        'category': 'ceiling_types',
        'image': 'ceiling_types/ceiling_print.jpg',
        'image_name': 'ceiling_print.jpg',
        'alt_text': 'Натяжные потолки с УФ-фотопечатью неба и контурным светом',
        'sort_order': 9,
    },
    # 4. Фото моих работ (5 проектов)
    {
        'key': 'work_shadow_living',
        'title': 'Гостиная с теневым профилем и магнитным треком',
        'category': 'works',
        'image': 'works/work_shadow_living.jpg',
        'image_name': 'work_shadow_living.jpg',
        'alt_text': 'Гостиная с теневым профилем EuroKRAAB и магнитным треком — 34 м²',
        'sort_order': 1,
    },
    {
        'key': 'work_floating_bedroom',
        'title': 'Спальня с парящим контуром и скрытой нишей',
        'category': 'works',
        'image': 'works/work_floating_bedroom.jpg',
        'image_name': 'work_floating_bedroom.jpg',
        'alt_text': 'Спальня с парящим контуром и скрытой нишей — 21 м²',
        'sort_order': 2,
    },
    {
        'key': 'work_lightlines_kitchen',
        'title': 'Кухня-столовая со световыми линиями Slott',
        'category': 'works',
        'image': 'works/work_lightlines_kitchen.jpg',
        'image_name': 'work_lightlines_kitchen.jpg',
        'alt_text': 'Кухня-столовая со световыми линиями Slott — 28 м²',
        'sort_order': 3,
    },
    {
        'key': 'work_track_hallway',
        'title': 'Коридор и прихожая с осевым треком',
        'category': 'works',
        'image': 'works/work_track_hallway.jpg',
        'image_name': 'work_track_hallway.jpg',
        'alt_text': 'Коридор и прихожая с осевым треком — 16 м²',
        'sort_order': 4,
    },
    {
        'key': 'work_descor_studio',
        'title': 'Квартира-студия с тканевым полотном Descor',
        'category': 'works',
        'image': 'works/work_descor_studio.jpg',
        'image_name': 'work_descor_studio.jpg',
        'alt_text': 'Квартира-студия с тканевым полотном Descor — 42 м²',
        'sort_order': 5,
    },
]


def seed_site_images(apps, schema_editor):
    SiteImage = apps.get_model('main', 'SiteImage')
    for item in INITIAL_SITE_IMAGES:
        SiteImage.objects.update_or_create(
            key=item['key'],
            defaults={
                'title': item['title'],
                'category': item['category'],
                'image': item['image'],
                'image_name': item['image_name'],
                'alt_text': item['alt_text'],
                'sort_order': item['sort_order'],
            },
        )


def unseed_site_images(apps, schema_editor):
    SiteImage = apps.get_model('main', 'SiteImage')
    keys = [item['key'] for item in INITIAL_SITE_IMAGES]
    SiteImage.objects.filter(key__in=keys).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('main', '0002_siteimage'),
    ]

    operations = [
        migrations.RunPython(seed_site_images, unseed_site_images),
    ]
