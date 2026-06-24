from django.db import models
from django.conf import settings


class Donation(models.Model):
    TYPE_CHOICES = [
        ('general', 'General'),
        ('annadana', 'Annadana'),
        ('construction', 'Construction'),
        ('goshala', 'Goshala'),
        ('education', 'Education'),
        ('medical', 'Medical'),
        ('festival', 'Festival'),
    ]
    PAYMENT_METHOD_CHOICES = [
        ('upi', 'UPI'),
        ('cash', 'Cash'),
        ('bank', 'Bank Transfer'),
        ('razorpay', 'Razorpay'),
    ]

    devotee = models.ForeignKey(
        'devotees.Devotee',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='donations',
    )
    devotee_name = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='general')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES)
    receipt_number = models.CharField(max_length=100, unique=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='recorded_donations',
    )

    class Meta:
        db_table = 'donations'
        ordering = ['-created_at']
        verbose_name = 'Donation'
        verbose_name_plural = 'Donations'

    def __str__(self):
        return f"{self.devotee_name} - ₹{self.amount} ({self.type})"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Update devotee donation total
        if self.devotee:
            from django.db.models import Sum
            total = Donation.objects.filter(devotee=self.devotee).aggregate(Sum('amount'))['amount__sum'] or 0
            self.devotee.donation_total = total
            self.devotee.save(update_fields=['donation_total'])
