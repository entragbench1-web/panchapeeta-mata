from django.db import models
from django.conf import settings


class Announcement(models.Model):
    TYPE_CHOICES = [
        ('general', 'General'),
        ('festival', 'Festival'),
        ('emergency', 'Emergency'),
    ]

    title = models.CharField(max_length=300)
    content = models.TextField()
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='general')
    publish_at = models.DateTimeField()
    expires_at = models.DateTimeField(blank=True, null=True)
    is_published = models.BooleanField(default=False)
    send_notification = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='announcements',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'announcements'
        ordering = ['-created_at']
        verbose_name = 'Announcement'
        verbose_name_plural = 'Announcements'

    def __str__(self):
        return f"{self.title} ({self.type})"
