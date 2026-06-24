from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DevoteeViewSet

router = DefaultRouter()
router.register(r'', DevoteeViewSet, basename='devotee')

urlpatterns = [
    path('', include(router.urls)),
]
