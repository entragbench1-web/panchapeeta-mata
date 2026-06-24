from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Room, RoomBooking
from .serializers import RoomSerializer, RoomBookingSerializer
from accounts.permissions import IsAdminOrReadOnly


class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['type', 'status', 'floor', 'block']
    search_fields = ['room_number', 'name', 'description']
    ordering_fields = ['room_number', 'price_per_night', 'capacity']
    ordering = ['room_number']


class RoomBookingViewSet(viewsets.ModelViewSet):
    queryset = RoomBooking.objects.all()
    serializer_class = RoomBookingSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_status', 'room', 'check_in', 'check_out']
    search_fields = ['guest_name', 'guest_mobile', 'guest_email', 'room_number']
    ordering_fields = ['check_in', 'check_out', 'created_at', 'total_amount']
    ordering = ['-created_at']
