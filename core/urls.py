from django.urls import path
from . import views

# This is the namespace
app_name = 'core'

urlpatterns = [
    path('index/', views.index, name='index'),
    path('about/', views.about, name='about'),
]