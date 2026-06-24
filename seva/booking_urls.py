from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SevaBookingViewSet

router = DefaultRouter()
router.register(r'', SevaBookingViewSet, basename='seva-bookings')

urlpatterns = [
    path('', include(router.urls)),
]
