from django.db import models
from django.conf import settings


class Pooja(models.Model):
    TIME_CHOICES = [
        ('morning', 'Morning'),
        ('afternoon', 'Afternoon'),
        ('evening', 'Evening'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    name = models.CharField(max_length=200)
    time = models.CharField(max_length=20, choices=TIME_CHOICES)
    scheduled_time = models.TimeField()
    assigned_priests = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        blank=True,
        related_name='assigned_poojas',
        limit_choices_to={'role': 'priest'},
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    date = models.DateField()
    notes = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'poojas'
        ordering = ['-date', 'scheduled_time']
        verbose_name = 'Pooja'
        verbose_name_plural = 'Poojas'

    def __str__(self):
        return f"{self.name} - {self.date} ({self.time})"
