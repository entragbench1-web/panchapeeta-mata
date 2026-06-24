from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from .models import Complaint
from .serializers import ComplaintSerializer
from accounts.permissions import IsOwnerOrAdmin


class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all()
    serializer_class = ComplaintSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'type', 'status', 'priority', 'submitted_by', 'assigned_to']
    search_fields = ['title', 'description']
    ordering_fields = ['priority', 'status', 'created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        user = self.request.user
        # Admins see all; regular users see only their own
        if user.role in ('super_admin', 'admin', 'manager'):
            return Complaint.objects.all()
        return Complaint.objects.filter(submitted_by=user)
