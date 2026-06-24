from django.db import models


class Volunteer(models.Model):
    DEPARTMENT_CHOICES = [
        ('temple', 'Temple'),
        ('kitchen', 'Kitchen'),
        ('reception', 'Reception'),
        ('parking', 'Parking'),
        ('medical', 'Medical'),
        ('security', 'Security'),
        ('library', 'Library'),
    ]

    devotee = models.OneToOneField(
        'devotees.Devotee',
        on_delete=models.CASCADE,
        related_name='volunteer_profile',
    )
    name = models.CharField(max_length=200)
    department = models.CharField(max_length=20, choices=DEPARTMENT_CHOICES)
    skills = models.JSONField(default=list)       # e.g. ["cooking", "first_aid"]
    attendance_count = models.IntegerField(default=0)
    duties = models.JSONField(default=list)       # list of duty description strings
    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'volunteers'
        ordering = ['-joined_at']
        verbose_name = 'Volunteer'
        verbose_name_plural = 'Volunteers'

    def __str__(self):
        return f"{self.name} ({self.department})"
