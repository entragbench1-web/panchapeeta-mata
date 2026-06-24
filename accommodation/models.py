from django.db import models


class Room(models.Model):
    TYPE_CHOICES = [
        ('standard', 'Standard'),
        ('ac', 'AC'),
        ('family', 'Family'),
        ('dormitory', 'Dormitory'),
        ('vip', 'VIP'),
        ('guest_house', 'Guest House'),
        ('marriage_hall', 'Marriage Hall'),
        ('cottage', 'Cottage'),
    ]
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('occupied', 'Occupied'),
        ('maintenance', 'Maintenance'),
        ('cleaning', 'Cleaning'),
    ]

    room_number = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=200)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    description = models.TextField(blank=True)
    capacity = models.IntegerField(default=2)
    beds = models.IntegerField(default=1)
    room_size = models.CharField(max_length=50, blank=True)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2)
    security_deposit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    extra_person_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    floor = models.CharField(max_length=20, blank=True)
    block = models.CharField(max_length=50, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    amenities = models.JSONField(default=list)        # e.g. ["wifi", "ac", "tv"]
    image_urls = models.JSONField(default=list)
    check_in_time = models.CharField(max_length=10, default='12:00')
    check_out_time = models.CharField(max_length=10, default='11:00')
    max_stay_days = models.IntegerField(default=7)
    cancellation_policy = models.TextField(blank=True)
    required_docs = models.JSONField(default=list)   # e.g. ["aadhaar", "passport"]
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'rooms'
        ordering = ['room_number']
        verbose_name = 'Room'
        verbose_name_plural = 'Rooms'

    def __str__(self):
        return f"Room {self.room_number} - {self.name} ({self.type})"


class RoomBooking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('checked_in', 'Checked In'),
        ('checked_out', 'Checked Out'),
        ('cancelled', 'Cancelled'),
    ]
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('refunded', 'Refunded'),
    ]
    ID_PROOF_CHOICES = [
        ('aadhaar', 'Aadhaar'),
        ('passport', 'Passport'),
        ('voter_id', 'Voter ID'),
        ('driving_license', 'Driving License'),
        ('pan', 'PAN'),
    ]

    room = models.ForeignKey(Room, on_delete=models.PROTECT, related_name='bookings')
    room_number = models.CharField(max_length=20)
    room_name = models.CharField(max_length=200)
    guest_name = models.CharField(max_length=200)
    guest_mobile = models.CharField(max_length=20)
    guest_email = models.EmailField()
    id_proof_type = models.CharField(max_length=20, choices=ID_PROOF_CHOICES)
    id_proof_number = models.CharField(max_length=100)
    num_guests = models.IntegerField(default=1)
    check_in = models.DateField()
    check_out = models.DateField()
    purpose = models.TextField(blank=True)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    security_deposit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    transaction_id = models.CharField(max_length=200, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'room_bookings'
        ordering = ['-created_at']
        verbose_name = 'Room Booking'
        verbose_name_plural = 'Room Bookings'

    def __str__(self):
        return f"{self.room_number} - {self.guest_name} ({self.check_in} to {self.check_out})"
