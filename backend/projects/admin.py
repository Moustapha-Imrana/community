from django.contrib import admin
from .models import CommunityProject

@admin.register(CommunityProject)
class CommunityProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'status', 'created_by', 'contributorsCount', 'needsContributors', 'created_at')
    list_filter = ('category', 'status', 'needsContributors', 'created_at')
    search_fields = ('title', 'tagline', 'description', 'created_by__username', 'created_by__email')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('id', 'created_at', 'updated_at')
    ordering = ('-created_at',)