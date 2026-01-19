import json
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import Group
from django.contrib import messages
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.views.decorators.http import require_POST
from .models import Room
from account.models import User
from account.forms import AddUserForm,  EditUserForm    

@require_POST
def create_room(request, uuid):
    name = request.POST.get("name", "")
    url = request.POST.get("url", "")
    Room.objects.create(uuid=uuid,client=name,url=url)

    return JsonResponse({"message": "room created"})

@login_required
def admin(request):
    rooms= Room.objects.all()
    users=User.objects.filter(is_staff=True)
    return render(request, "chat/admin.html", {"rooms": rooms, "users": users})

@login_required
def room(request, uuid):
    room = Room.objects.get(uuid=uuid)

    if room.status == Room.WAITING:
        room.status = Room.ACTIVE
        room.agent = request.user
        room.save()

    return render(request, "chat/room.html", {"room": room})

@login_required
def user_detail(request, uuid):
    user = User.objects.get(pk=uuid)
    rooms = user.rooms.all()
    return render(request, "chat/user_detail.html", 
                  {"user": user, "rooms": rooms})

@login_required
def delete_room(request, uuid):
    if request.user.has_perm("room.delete_room"):
        room= Room.objects.get(uuid=uuid)
        room.delete()
        messages.success(request, "Room deleted!")
        return redirect("/chat-admin/")
    else:
        messages.error(request, "You don’t have permission to delete rooms.")
    return redirect("/chat-admin/")


@login_required
def edit_user(request,uuid):
    if request.user.has_perm("user.edit_user"):
        user = User.objects.get(pk=uuid)
        if request.method== 'POST':
            form =EditUserForm(request.POST,instance=user)
            if form.is_valid():
                form.save()
                messages.success(request, "The Changes was added!")
                return redirect("/chat-admin/")
        else:
            form= EditUserForm(instance=user)
        return render(request, 'chat/edit_user.html'),{
            'user':user,
            'form':form
        }
    else:
        messages.error(request,'You don\'t have access to edit users!')
        return redirect("/chat-admin/")



@login_required
def add_user(request):
    if request.user.has_perm("user.add_user"):
        if request.method == "POST":
            form = AddUserForm(request.POST)
            if form.is_valid():
                user = form.save(commit=False)
                user.is_staff = True
                user.set_password(request.POST.get("password"))
                user.save()

                if user.role ==user.MANAGER:
                    group =Group.objects.get(name='Managers')
                    group.user_set.add(user)
                    messages.success(request, "User added!")

                    return redirect("/chat-admin/")
        else:
            form = AddUserForm()
        return render(request, "chat/add_user.html", {"form": form})
    else:
        messages.error(request,'You don\'t have access to add users!')
        return redirect("/chat-admin/")
# import json
# import uuid as uuid_lib
# from django.contrib.auth.decorators import login_required
# from django.contrib import messages
# from django.contrib.auth.models import Group
# from django.contrib.auth import login, logout
# from django.http import JsonResponse
# from django.shortcuts import redirect, render
# from django.views.decorators.http import require_POST
# from django.core.files.storage import default_storage
# from .models import Room
# from account.models import User
# from account.forms import LoginForm, SignupForm, AddUserForm, EditUserForm
# from django.core.mail import send_mail
# from django.conf import settings
# from django.views.decorators.csrf import csrf_exempt


# # --------------------------------------
# # EMAIL API
# # --------------------------------------
# # @require_POST
# # def send_join_email(request):
# #     try:
# #         data = json.loads(request.body)
# #     except Exception:
# #         return JsonResponse({"status": "invalid json"}, status=400)

# #     name = data.get("name")
# #     email = data.get("email")
# #     room_uuid = data.get("room_uuid")

# #     if not email:
# #         return JsonResponse({"status": "missing email"}, status=400)

# #     try:
# #         send_mail(
# #             subject="Welcome to the chat!",
# #             message=f"Hi {name},\n\nYour chat room is ready.\nRoom ID: {room_uuid}",
# #             from_email=settings.EMAIL_HOST_USER,
# #             recipient_list=[email],
# #         )
# #         return JsonResponse({"status": "ok"})
# #     except Exception as e:
# #         return JsonResponse({"status": "error", "error": str(e)}, status=500)


# # --------------------------------------
# # CREATE CHAT ROOM
# # --------------------------------------
# @require_POST
# def create_room(request, uuid):
#     name = request.POST.get("name", "")
#     url = request.POST.get("url", "")

#     Room.objects.create(
#         uuid=uuid,
#         client=name,
#         url=url,  
#     )

#     return JsonResponse({"message": "room created"})


# # --------------------------------------
# # ADMIN
# # --------------------------------------
# @login_required
# def admin(request):
#     rooms = Room.objects.all()
#     users = User.objects.filter(is_staff=True)
#     return render(request, "chat/admin.html", {"rooms": rooms, "users": users})


# @login_required
# def room(request, uuid):
#     room = Room.objects.get(uuid=uuid)

#     if room.status == Room.WAITING:
#         room.status = Room.ACTIVE
#         room.agent = request.user
#         room.save()

#     return render(request, "chat/room.html", {"room": room})


# @login_required
# def delete_room(request, uuid):
#     if request.user.has_perm("room.delete_room"):
#         room= Room.objects.get(uuid=uuid)
#         room.delete()
#         messages.success(request, "Room deleted!")
#         return redirect("chat:admin")

#     else:
#         messages.error(request, "You don’t have permission to delete rooms.")
#     return redirect("chat:admin")


# # --------------------------------------
# # USER MANAGEMENT
# # --------------------------------------
# @login_required
# def user_detail(request, uuid):
#     user = User.objects.get(pk=uuid)
#     rooms = user.rooms.all()
#     return render(request, "chat/user_detail.html", {"user": user, "rooms": rooms})


# @login_required
# def edit_user(request, uuid):
#     if request.user.has_perm("user.edit_user"):
#         user = User.objects.get(pk=uuid)

#         if request.method== 'POST':
#             form =EditUserForm(request.POST,instance=user)
#             if form.is_valid():
#                 form.save()
#                 messages.success(request, "The Changes was added!")

#                 return redirect("chat:admin")


#         else:
#             form =EditUserForm(instance=user)
#         return render(request, 'chat/edit_user.html',{
#             'user':user,
#             'form':form
#         })
#     else:
#         messages.error(request,'You don\'t have access to edit users!')
#         return redirect("chat:admin")


# @login_required
# def add_user(request):
#     if request.user.has_perm("user.add_user"):

#         if request.method == "POST":
#             form = AddUserForm(request.POST)
#             if form.is_valid():
#                 user = form.save(commit=False)
#                 user.is_staff = True
#                 user.set_password(request.POST.get("password"))
#                 user.save()

#                 if user.role ==user.MANAGER:
#                     group =Group.objects.get(name='Managers')
#                     group.user_set.add(user)
#                     messages.success(request, "User added!")

#                     return redirect("chat:admin")


#             else:
#                 form = AddUserForm()
#             return render(request, "chat/add_user.html", {"form": form})
#     else:
#         messages.error(request,'You don\'t have access to add users!')
        
#         return redirect("chat:admin")



# # --------------------------------------
# # AUTH
# # --------------------------------------
# def user_login(request):
#     if request.user.is_authenticated:
#         return redirect("chat:admin")


#     if request.method == "POST":
#         form = LoginForm(request, data=request.POST)
#         if form.is_valid():
#             login(request, form.get_user())
#             return redirect("chat:admin")

#     else:
#         form = LoginForm()

#     return render(request, "account/login.html", {"form": form})


# def user_signup(request):
#     if request.user.is_authenticated:
#         return redirect("chat:admin")


#     if request.method == "POST":
#         form = SignupForm(request.POST)
#         if form.is_valid():
#             login(request, form.save())
#             return redirect("chat:admin")

#     else:
#         form = SignupForm()

#     return render(request, "account/signup.html", {"form": form})


# @login_required
# def user_logout(request):
#     logout(request)
#     return redirect("/login/")


# # --------------------------------------
# # FILE UPLOAD
# # --------------------------------------
# # @require_POST
# # @csrf_exempt
# # def chat_file_upload(request, uuid):
# #     uploaded_file = request.FILES.get("file")

# #     if not uploaded_file:
# #         return JsonResponse({"error": "No file"}, status=400)

# #     if uploaded_file.size > 5 * 1024 * 1024:
# #         return JsonResponse({"error": "Max 5MB"}, status=400)

# #     try:
# #         room = Room.objects.get(uuid=uuid)
# #     except Room.DoesNotExist:
# #         return JsonResponse({"error": "Room not found"}, status=404)

# #     filename = f"{uuid}/{uuid_lib.uuid4().hex}_{uploaded_file.name}"

# #     try:
# #         path = default_storage.save(f"chat_uploads/{filename}", uploaded_file)
# #     except Exception as e:
# #         return JsonResponse({"error": f"Error saving file: {str(e)}"}, status=500)

# #     return JsonResponse({
# #         "file_name": uploaded_file.name,
# #         "file_url": default_storage.url(path),
# #         "file_type": uploaded_file.content_type
# #     })
