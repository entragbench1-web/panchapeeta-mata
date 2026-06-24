from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SevaViewSet, SevaBookingViewSet

router = DefaultRouter()
router.register(r'bookings', SevaBookingViewSet, basename='seva-booking')
router.register(r'', SevaViewSet, basename='seva')

urlpatterns = [
    path('', include(router.urls)),
]
