from django.db import models


class Devotee(models.Model):
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]

    name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    mobile = models.CharField(max_length=20)
    address = models.TextField()
    dob = models.DateField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    photo_url = models.URLField(blank=True, null=True)
    gothra = models.CharField(max_length=100, blank=True, null=True)
    nakshatra = models.CharField(max_length=100, blank=True, null=True)
    is_volunteer = models.BooleanField(default=False)
    donation_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    visit_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'devotees'
        ordering = ['-created_at']
        verbose_name = 'Devotee'
        verbose_name_plural = 'Devotees'

    def __str__(self):
        return f"{self.name} ({self.email})"
