from django.shortcuts import render, redirect
from django.contrib.auth import login
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.admin.views.decorators import staff_member_required
from .forms import SignUpForm

# ONLY an Admin who is already logged in can reach this
@staff_member_required(login_url='login') 
def signup_view(request):
    if request.method == 'POST':
        form = SignUpForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('account:signup')
    else:
        form = SignUpForm()
    return render(request, 'account/signup.html', {'form': form})

# The front landing page login logic
def login_view(request):
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            # Redirect to your chat app home page
            return redirect('chat:admin') 
    else:
        form = AuthenticationForm()
    return render(request, 'account/login.html', {'form': form})