from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from account.views import login_view # Import your specific login view

urlpatterns = [
    path('admin/', admin.site.urls),

    # ROOT: Point directly to the login view, NOT a redirect
    path('', login_view, name='login'),

    path('account/', include('account.urls')), 
    path('chat/', include('chat.urls')), 
    path('core/', include('core.urls')), 
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)