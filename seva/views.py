from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Seva, SevaBooking
from .serializers import SevaSerializer, SevaBookingSerializer
from accounts.permissions import IsAdminOrReadOnly


class SevaViewSet(viewsets.ModelViewSet):
    queryset = Seva.objects.all()
    serializer_class = SevaSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'is_active']
    search_fields = ['name', 'description', 'category']
    ordering_fields = ['name', 'price']
    ordering = ['name']


class SevaBookingViewSet(viewsets.ModelViewSet):
    queryset = SevaBooking.objects.all()
    serializer_class = SevaBookingSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_status', 'seva', 'devotee_id', 'date']
    search_fields = ['devotee_name', 'seva_name', 'gothra']
    ordering_fields = ['date', 'created_at', 'amount']
    ordering = ['-created_at']
