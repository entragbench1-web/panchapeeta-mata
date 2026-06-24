from django.db import models


class Seva(models.Model):
    CATEGORY_CHOICES = [
        ('archana', 'Archana'),
        ('abhisheka', 'Abhisheka'),
        ('rudrabhisheka', 'Rudrabhisheka'),
        ('homa', 'Homa'),
        ('annadana', 'Annadana'),
        ('festival', 'Festival'),
        ('other', 'Other'),
    ]

    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    duration = models.CharField(max_length=100)
    available_days = models.JSONField(default=list)   # e.g. ["monday", "tuesday"]
    time_slots = models.JSONField(default=list)        # e.g. ["06:00", "08:00"]
    max_bookings = models.IntegerField(default=10)
    image_url = models.URLField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'seva'
        ordering = ['name']
        verbose_name = 'Seva'
        verbose_name_plural = 'Sevas'

    def __str__(self):
        return f"{self.name} ({self.category})"


class SevaBooking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('refunded', 'Refunded'),
    ]

    seva = models.ForeignKey(Seva, on_delete=models.PROTECT, related_name='bookings')
    seva_name = models.CharField(max_length=200)
    devotee_id = models.IntegerField()
    devotee_name = models.CharField(max_length=200)
    gothra = models.CharField(max_length=100, blank=True, null=True)
    raashi = models.CharField(max_length=100, blank=True, null=True)
    nakshatra = models.CharField(max_length=100, blank=True, null=True)
    family_members = models.JSONField(default=list)  # list of SevaFamilyMember dicts
    date = models.DateField()
    slot = models.CharField(max_length=50)
    purpose = models.TextField(blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'seva_bookings'
        ordering = ['-created_at']
        verbose_name = 'Seva Booking'
        verbose_name_plural = 'Seva Bookings'

    def __str__(self):
        return f"{self.seva_name} - {self.devotee_name} ({self.date})"
