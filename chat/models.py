from django.db import models
from account.models import User

class Room(models.Model):
    WAITING = "waiting"
    ACTIVE = "active"
    CLOSED = "closed"

    CHOICES_STATUS = (
        (WAITING, "Waiting"),
        (ACTIVE, "Active"),
        (CLOSED, "Closed"),
    )

    uuid = models.CharField(max_length=255)
    client = models.CharField(max_length=255)
    agent = models.ForeignKey(User, related_name="rooms", blank=True, null=True, on_delete=models.SET_NULL)
    url = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(max_length=20, choices=CHOICES_STATUS, default=WAITING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.client} - {self.uuid}"

class Message(models.Model):
    MESSAGE = 'message'
    IMAGE = 'image'
    PDF = 'pdf'
    VIDEO = 'video'
    
    TYPE_CHOICES = [
        (MESSAGE, 'Text Message'),
        (IMAGE, 'Image'),
        (PDF, 'PDF'),
        (VIDEO, 'Video'),
    ]
    
    # --- FIXED: Added the room relationship here ---
    room = models.ForeignKey(Room, related_name='messages', on_delete=models.CASCADE, null=True, blank=True)
    # -----------------------------------------------
    
    body = models.TextField()
    sent_by = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, blank=True, null=True, on_delete=models.SET_NULL)
    file = models.FileField(upload_to="files/", blank=True, null=True)
    message_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default=MESSAGE)

    class Meta:
        ordering = ("created_at",)

    def __str__(self):
        return f'{self.sent_by}'



# from django.db import models
# from account.models import User


# class Message(models.Model):
#     body = models.TextField()
#     sent_by = models.CharField(max_length=255)
#     created_at = models.DateTimeField(auto_now_add=True)

#     created_by = models.ForeignKey(
#         User,
#         blank=True,
#         null=True,
#         on_delete=models.SET_NULL
#     )

#     file = models.FileField(
#         upload_to="files/",
#         blank=True,
#         null=True
#     )

#     class Meta:
#         ordering = ("created_at",)

#     def __str__(self):
#         return self.sent_by


# class Room(models.Model):
#     WAITING = "waiting"
#     ACTIVE = "active"
#     CLOSED = "closed"

#     CHOICES_STATUS = (
#         (WAITING, "Waiting"),
#         (ACTIVE, "Active"),
#         (CLOSED, "Closed"),
#     )

#     uuid = models.CharField(max_length=255, unique=True)
#     client = models.CharField(max_length=255)
#     email = models.EmailField(blank=True, null=True)

#     # Assigned agent (optional)
#     agent = models.ForeignKey(
#         User,
#         related_name="rooms",
#         blank=True,
#         null=True,
#         on_delete=models.SET_NULL
#     )

#     messages = models.ManyToManyField(
#         Message,
#         blank=True,
#         related_name="rooms"
#     )

#     url = models.CharField(max_length=255, blank=True, null=True)

#     status = models.CharField(
#         max_length=20,
#         choices=CHOICES_STATUS,
#         default=WAITING
#     )
#     # Used by WebSocket to ensure
#     # "The admin/agent has joined!" is sent only once
#     admin_connected = models.BooleanField(default=False)

#     created_at = models.DateTimeField(auto_now_add=True)

#     class Meta:
#         ordering = ("-created_at",)

#     def __str__(self):
#         return f"{self.client} - {self.uuid}"
