from rest_framework import serializers
from .models import Category, Listing, SellerRating, BusinessProfile
from apps.users.serializers import UserSerializer

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'icon', 'slug')

class BusinessProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessProfile
        fields = ('id', 'business_name', 'description', 'logo', 'location', 'phone', 'is_verified', 'created_at')

class ListingSerializer(serializers.ModelSerializer):
    seller = UserSerializer(read_only=True)
    business = BusinessProfileSerializer(read_only=True)
    category_name = serializers.ReadOnlyField(source='category.name')

    class Meta:
        model = Listing
        fields = (
            'id', 'seller', 'business', 'category', 'category_name', 
            'title', 'description', 'price', 'location', 
            'status', 'is_safepay_supported', 'image', 
            'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'seller', 'business', 'created_at', 'updated_at')

class SellerRatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerRating
        fields = ('id', 'seller', 'buyer', 'rating', 'comment', 'created_at')
