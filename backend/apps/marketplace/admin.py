from django.contrib import admin
from django.utils import timezone
from .models import Category, Listing, SellerRating, BusinessProfile

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(BusinessProfile)
class BusinessProfileAdmin(admin.ModelAdmin):
    list_display = ('business_name', 'user', 'is_verified', 'created_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('business_name', 'user__phone', 'user__name')
    actions = ['verify_businesses']

    def verify_businesses(self, request, queryset):
        queryset.update(is_verified=True, verified_at=timezone.now())
    verify_businesses.short_description = "Mark selected businesses as verified"

@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ('title', 'seller', 'business', 'category', 'price', 'status', 'created_at')
    list_filter = ('status', 'category', 'is_safepay_supported')
    search_fields = ('title', 'description', 'seller__name', 'business__business_name')

@admin.register(SellerRating)
class SellerRatingAdmin(admin.ModelAdmin):
    list_display = ('seller', 'buyer', 'rating', 'created_at')
    list_filter = ('rating',)
