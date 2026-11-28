from django import forms

from .models import ContactRequest, normalize_phone


class ContactRequestForm(forms.ModelForm):
    # Переопределяем поле phone без модельного phone_regex на «сыром» вводе,
    # чтобы номера с маской «+7 (999) 123-45-67» сначала нормализовались в clean_phone(),
    # а затем проверялись регулярным выражением ContactRequest.phone_regex.
    phone = forms.CharField(
        max_length=30,
        label='Номер телефона',
    )

    class Meta:
        model = ContactRequest
        fields = ['name', 'phone']

    def clean_name(self) -> str:
        raw_name = self.cleaned_data.get('name', '')
        cleaned = ' '.join(raw_name.split())
        if len(cleaned) < 2:
            raise forms.ValidationError('Укажите имя (минимум 2 символа).')
        return cleaned

    def clean_phone(self) -> str:
        raw_phone = self.cleaned_data.get('phone', '')
        normalized = normalize_phone(raw_phone)
        ContactRequest.phone_regex(normalized)
        return normalized
