from django.contrib import admin

from .models import ContactRequest, SiteImage


@admin.register(ContactRequest)
class ContactRequestAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'phone', 'created_at')
    list_display_links = ('id', 'name')
    search_fields = ('name', 'phone')
    list_filter = ('created_at',)
    readonly_fields = ('created_at',)


@admin.register(SiteImage)
class SiteImageAdmin(admin.ModelAdmin):
    list_display = ('key', 'title', 'category', 'image_name', 'sort_order', 'updated_at')
    list_display_links = ('key', 'title')
    list_filter = ('category',)
    search_fields = ('key', 'title', 'image_name', 'alt_text')
    ordering = ('category', 'sort_order', 'id')
    readonly_fields = ('image_name', 'updated_at')
