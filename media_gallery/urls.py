from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MediaPostViewSet, upload_file

router = DefaultRouter()
router.register(r'', MediaPostViewSet, basename='media-post')

urlpatterns = [
    path('upload/', upload_file, name='media-upload'),
    path('', include(router.urls)),
]
