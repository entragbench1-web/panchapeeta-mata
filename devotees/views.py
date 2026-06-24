from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Devotee
from .serializers import DevoteeSerializer
from accounts.permissions import IsAdminOrReadOnly


class DevoteeViewSet(viewsets.ModelViewSet):
    queryset = Devotee.objects.all()
    serializer_class = DevoteeSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['gender', 'is_volunteer', 'gothra', 'nakshatra']
    search_fields = ['name', 'email', 'mobile', 'gothra']
    ordering_fields = ['name', 'created_at', 'donation_total', 'visit_count']
    ordering = ['-created_at']
