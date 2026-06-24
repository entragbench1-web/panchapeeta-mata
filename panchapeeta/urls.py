from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),

    # JWT auth endpoints
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # App endpoints
    path('api/auth/', include('accounts.urls')),
    path('api/devotees/', include('devotees.urls')),
    path('api/events/', include('events.urls')),
    path('api/seva/', include('seva.urls')),
    path('api/seva-bookings/', include('seva.booking_urls')),
    path('api/accommodation/', include('accommodation.urls')),
    path('api/donations/', include('donations.urls')),
    path('api/announcements/', include('announcements.urls')),
    path('api/media/', include('media_gallery.urls')),
    path('api/complaints/', include('complaints.urls')),
    path('api/volunteers/', include('volunteers.urls')),
    path('api/inventory/', include('inventory.urls')),
    path('api/poojas/', include('poojas.urls')),
    path('api/dashboard/', include('dashboard.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
