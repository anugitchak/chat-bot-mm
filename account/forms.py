from django import forms
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.hashers import make_password  # optional now, can be removed
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model

from .models import User

User = get_user_model()
class LoginForm(AuthenticationForm):
    """
    Signin / Login form
    Uses Django's AuthenticationForm but tied to your custom User model.
    """
    class Meta:
        model = User
        fields = ('username', 'password',)


class AddUserForm(forms.ModelForm):
    """
    Existing form (probably used by admin / staff to create users).
    Keeping as-is so your current code doesn't break.
    """
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': 'w-full py-4 px-6 rounded-xl border'
        })
    )

    class Meta:
        model = User
        fields = ('email', 'name', 'role', 'password',)
        widgets = {
            'email': forms.TextInput(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            }),
            'name': forms.TextInput(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            }),
            'role': forms.Select(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            })
        }

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password'])  # Hash the password
        if commit:
            user.save()
        return user


class EditUserForm(forms.ModelForm):
    """
    Form to edit user (no password change here).
    """
    class Meta:
        model = User
        fields = ('email', 'name', 'role',)
        widgets = {
            'email': forms.TextInput(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            }),
            'name': forms.TextInput(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            }),
            'role': forms.Select(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            })
        }


class SignupForm(forms.ModelForm):
    """
    Signup / Register form for normal users.
    You can adjust fields (e.g. hide `role`) depending on your flow.
    """
    password1 = forms.CharField(
        label="Password",
        widget=forms.PasswordInput(attrs={
            'class': 'w-full py-4 px-6 rounded-xl border'
        })
    )
    password2 = forms.CharField(
        label="Confirm password",
        widget=forms.PasswordInput(attrs={
            'class': 'w-full py-4 px-6 rounded-xl border'
        })
    )

    class Meta:
        model = User
        # If you don't want users to pick role themselves, remove 'role' here
        fields = ('email', 'name', 'role',)
        widgets = {
            'email': forms.TextInput(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            }),
            'name': forms.TextInput(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            }),
            'role': forms.Select(attrs={
                'class': 'w-full py-4 px-6 rounded-xl border'
            })
        }

    def clean(self):
        cleaned_data = super().clean()
        password1 = cleaned_data.get("password1")
        password2 = cleaned_data.get("password2")

        if password1 and password2 and password1 != password2:
            self.add_error("password2", "Passwords do not match")

        return cleaned_data

    def save(self, commit=True):
        user = super().save(commit=False)
        # Use password1 as the actual password
        user.set_password(self.cleaned_data["password1"])
        if commit:
            user.save()
        return user
    
    
class SignUpForm(UserCreationForm):
    email = forms.EmailField(required=True)

    class Meta:
        model = User
        fields = ("email",)

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data["email"]
        if commit:
            user.save()
        return user