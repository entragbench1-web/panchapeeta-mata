from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Pooja
from .serializers import PoojaSerializer
from accounts.permissions import IsAdminOrReadOnly


class PoojaViewSet(viewsets.ModelViewSet):
    queryset = Pooja.objects.all()
    serializer_class = PoojaSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['time', 'status', 'date']
    search_fields = ['name', 'notes']
    ordering_fields = ['date', 'scheduled_time', 'status']
    ordering = ['-date', 'scheduled_time']
