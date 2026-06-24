from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PoojaViewSet

router = DefaultRouter()
router.register(r'', PoojaViewSet, basename='pooja')

urlpatterns = [
    path('', include(router.urls)),
]
