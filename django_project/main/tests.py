from django.core import mail
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import ContactRequest, SiteImage


@override_settings(
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
    CONTACT_RECIPIENT_EMAIL='arttem.900@mail.ru',
)
class MainViewsTests(TestCase):
    def test_index_page_returns_200(self):
        response = self.client.get(reverse('main:index'))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'main/base.html')
        self.assertTemplateUsed(response, 'main/success_modal/success_modal.html')
        self.assertIn('site_images', response.context)

    def test_seeded_site_images_exist_with_media_paths(self):
        self.assertTrue(SiteImage.objects.filter(key='hero_banner').exists())
        banner = SiteImage.objects.get(key='hero_banner')
        self.assertEqual(banner.image_name, 'hero_banner.jpg')
        self.assertTrue(banner.image.url.startswith('/media/'))

    def test_contact_form_saves_to_db_sends_email_and_redirects(self):
        response = self.client.post(
            reverse('main:index'),
            {'send_name': 'Дмитрий', 'send_phone': '+7 (999) 123-45-67'},
        )
        self.assertRedirects(response, f"{reverse('main:index')}?submitted=1")
        self.assertEqual(ContactRequest.objects.count(), 1)

        saved = ContactRequest.objects.first()
        self.assertIsNotNone(saved)
        self.assertEqual(saved.name, 'Дмитрий')
        self.assertEqual(saved.phone, '+79991234567')

        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ['arttem.900@mail.ru'])
        self.assertIn('Дмитрий', mail.outbox[0].body)
        self.assertIn('+79991234567', mail.outbox[0].body)

    def test_invalid_phone_is_rejected(self):
        response = self.client.post(
            reverse('main:index'),
            {'send_name': 'Иван', 'send_phone': '123'},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(ContactRequest.objects.count(), 0)
        self.assertEqual(len(mail.outbox), 0)

    def test_ajax_contact_submission_saves_to_db_sends_email_and_returns_json(self):
        response = self.client.post(
            reverse('main:submit_contact'),
            {'send_name': 'Алексей', 'send_phone': '+7 (926) 480-19-20'},
            HTTP_X_REQUESTED_WITH='XMLHttpRequest',
        )
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertTrue(data['ok'])
        self.assertEqual(ContactRequest.objects.count(), 1)

        saved = ContactRequest.objects.first()
        self.assertIsNotNone(saved)
        self.assertEqual(saved.name, 'Алексей')
        self.assertEqual(saved.phone, '+79264801920')

        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ['arttem.900@mail.ru'])

    def test_ajax_contact_submission_invalid_data_returns_400_json(self):
        response = self.client.post(
            reverse('main:submit_contact'),
            {'send_name': 'А', 'send_phone': '123'},
            HTTP_X_REQUESTED_WITH='XMLHttpRequest',
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertFalse(data['ok'])
        self.assertIn('errors', data)
        self.assertIn('name', data['errors'])
        self.assertIn('phone', data['errors'])
        self.assertEqual(ContactRequest.objects.count(), 0)
        self.assertEqual(len(mail.outbox), 0)

    def test_index_post_with_ajax_header_returns_json(self):
        response = self.client.post(
            reverse('main:index'),
            {'send_name': 'Сергей', 'send_phone': '+7 (916) 555-44-33'},
            HTTP_X_REQUESTED_WITH='XMLHttpRequest',
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.json()['ok'])
        self.assertEqual(ContactRequest.objects.count(), 1)
