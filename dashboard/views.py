from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count
from django.utils import timezone

from devotees.models import Devotee
from events.models import Event
from seva.models import Seva, SevaBooking
from accommodation.models import Room, RoomBooking
from donations.models import Donation
from announcements.models import Announcement
from complaints.models import Complaint
from volunteers.models import Volunteer
from inventory.models import InventoryItem
from poojas.models import Pooja


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.now().date()

        # Devotees
        total_devotees = Devotee.objects.count()
        volunteer_devotees = Devotee.objects.filter(is_volunteer=True).count()

        # Events
        total_events = Event.objects.count()
        upcoming_events = Event.objects.filter(status='upcoming').count()
        ongoing_events = Event.objects.filter(status='ongoing').count()

        # Seva Bookings
        total_seva_bookings = SevaBooking.objects.count()
        pending_seva_bookings = SevaBooking.objects.filter(status='pending').count()

        # Rooms
        total_rooms = Room.objects.count()
        available_rooms = Room.objects.filter(status='available').count()
        occupied_rooms = Room.objects.filter(status='occupied').count()

        # Room Bookings
        total_room_bookings = RoomBooking.objects.count()
        active_room_bookings = RoomBooking.objects.filter(status='checked_in').count()
        pending_room_bookings = RoomBooking.objects.filter(status='pending').count()

        # Donations
        total_donations_count = Donation.objects.count()
        total_donations_amount = Donation.objects.aggregate(total=Sum('amount'))['total'] or 0
        donations_by_type = list(
            Donation.objects.values('type').annotate(
                count=Count('id'),
                total=Sum('amount'),
            ).order_by('type')
        )

        # Announcements
        active_announcements = Announcement.objects.filter(
            is_published=True,
        ).count()

        # Complaints
        total_complaints = Complaint.objects.count()
        open_complaints = Complaint.objects.filter(
            status__in=['submitted', 'under_review', 'assigned']
        ).count()
        resolved_complaints = Complaint.objects.filter(status='resolved').count()

        # Volunteers
        total_volunteers = Volunteer.objects.count()
        active_volunteers = Volunteer.objects.filter(is_active=True).count()
        volunteers_by_dept = list(
            Volunteer.objects.values('department').annotate(count=Count('id')).order_by('department')
        )

        # Inventory
        total_inventory_items = InventoryItem.objects.count()
        low_stock_items = sum(1 for item in InventoryItem.objects.all() if item.is_low_stock)

        # Poojas
        total_poojas = Pooja.objects.count()
        today_poojas = Pooja.objects.filter(date=today).count()
        pending_poojas = Pooja.objects.filter(status='pending').count()
        completed_poojas = Pooja.objects.filter(status='completed').count()

        return Response({
            'devotees': {
                'total': total_devotees,
                'volunteers': volunteer_devotees,
            },
            'events': {
                'total': total_events,
                'upcoming': upcoming_events,
                'ongoing': ongoing_events,
            },
            'seva': {
                'total_bookings': total_seva_bookings,
                'pending_bookings': pending_seva_bookings,
            },
            'rooms': {
                'total': total_rooms,
                'available': available_rooms,
                'occupied': occupied_rooms,
            },
            'room_bookings': {
                'total': total_room_bookings,
                'active': active_room_bookings,
                'pending': pending_room_bookings,
            },
            'donations': {
                'count': total_donations_count,
                'total_amount': float(total_donations_amount),
                'by_type': donations_by_type,
            },
            'announcements': {
                'active': active_announcements,
            },
            'complaints': {
                'total': total_complaints,
                'open': open_complaints,
                'resolved': resolved_complaints,
            },
            'volunteers': {
                'total': total_volunteers,
                'active': active_volunteers,
                'by_department': volunteers_by_dept,
            },
            'inventory': {
                'total_items': total_inventory_items,
                'low_stock_items': low_stock_items,
            },
            'poojas': {
                'total': total_poojas,
                'today': today_poojas,
                'pending': pending_poojas,
                'completed': completed_poojas,
            },
        })
