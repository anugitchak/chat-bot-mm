/**
 * Variable
 */
let chatName = '';
let chatSocket = null;
let chatWindowUrl = window.location.href;
let chatRoomUuid = Math.random().toString(36).slice(2, 12);

/**
 * Elements
 */
const chatElement = document.querySelector('#chat');
const chatOpenElement = document.querySelector('#chat_open');
const chatJoinElement = document.querySelector('#chat_join');
const chatIconElement = document.querySelector('#chat_icon');
const chatWelcomeElement = document.querySelector('#chat_welcome');
const chatRoomElement = document.querySelector('#chat_room');
const chatNameElement = document.querySelector('#chat_name');
const chatLogElement = document.querySelector('#chat_log');
const chatInputElement = document.querySelector('#chat_message_input');
const chatSubmitElement = document.querySelector('#chat_message_submit');
const chatFileElement = document.querySelector('#chat_file_input');

/**
 * Functions
 */
function scrollToBottom() {
    chatLogElement.scrollTop = chatLogElement.scrollHeight;
}

function getCookie(name) {
    var cookieValue = null;
    if (document.cookie && document.cookie != '') {
        var cookies = document.cookie.split(';');
        for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

function getFileType(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    if (['mp4', 'webm', 'mov', 'avi'].includes(ext)) return 'video';
    return 'file';
}

function sendMessage() {
    // Check if socket is open (state 1)
    if (!chatSocket || chatSocket.readyState !== WebSocket.OPEN) {
        console.warn("WebSocket is not connected yet. Current State:", chatSocket ? chatSocket.readyState : 'null');
        return;
    }

    const messageValue = chatInputElement.value.trim();
    const file = chatFileElement.files[0];

    if (messageValue === "" && !file) {
        return;
    }

    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const fileData = e.target.result;
            const fileType = getFileType(file);

            chatSocket.send(JSON.stringify({
                'type': 'file_message',
                'message': messageValue,
                'file': fileData,
                'file_name': file.name,
                'file_type': fileType,
                'name': chatName
            }));

            chatInputElement.value = '';
            chatFileElement.value = '';
        };
        reader.readAsDataURL(file);
    } else {
        chatSocket.send(JSON.stringify({
            'type': 'message',
            'message': messageValue,
            'name': chatName
        }));
        chatInputElement.value = '';
    }
}

function onChatMessage(data) {
    console.log('onChatMessage', data);

    if (data.type == 'chat_message') {
        let tmpInfo = document.querySelector('.tmp-info');
        if (tmpInfo) tmpInfo.remove();
        
        if (data.agent) {
            chatLogElement.innerHTML += `
            <div class="flex w-full mt-2 space-x-3 max-w-md">
                <div class="flex-shrink-0 h-10 w-10 rounded-full bg-gray-300 text-center pt-2">${data.initials}</div>
                <div>
                    <div class="bg-gray-300 p-3 rounded-l-lg rounded-br-lg">
                        <p class="text-sm">${data.message}</p>
                    </div>
                    <span class="text-xs text-gray-500 leading-none">${data.created_at} ago</span>
                </div>
            </div>`;
        } else {
            chatLogElement.innerHTML += `
            <div class="flex w-full mt-2 space-x-3 max-w-md ml-auto justify-end">
                <div class="flex flex-col items-end">
                    <div class="bg-blue-300 p-3 rounded-l-lg rounded-br-lg">
                        <p class="text-sm">${data.message}</p>
                    </div>
                    <span class="text-xs text-gray-500 mt-1">${data.created_at}</span>
                </div>
                <div class="flex-shrink-0 h-10 w-10 rounded-full bg-blue-600 text-center pt-2 font-bold text-white">${data.initials}</div>
            </div>`;
        }
    } else if (data.type == 'file_message') {
        let tmpInfo = document.querySelector('.tmp-info');
        if (tmpInfo) tmpInfo.remove();

        const timestamp = data.created_at ? `${data.created_at} ago` : 'Just now';
        const initials = data.initials || "U";
        let fileHtml = '';

        if (data.file_type === 'image') {
            fileHtml = `<img src="${data.file_url}" class="max-w-[250px] h-auto rounded-lg shadow-md" alt="Image">`;
        } else if (data.file_type === 'video') {
            fileHtml = `<video controls class="max-w-[250px] h-auto rounded-lg shadow-md"><source src="${data.file_url}" type="video/mp4"></video>`;
        } else if (data.file_type === 'pdf') {
            fileHtml = `<a href="${data.file_url}" target="_blank" class="inline-block bg-white p-3 rounded-lg shadow-md hover:shadow-lg">📄 ${data.file_name}</a>`;
        }

        if (data.agent) {
            chatLogElement.innerHTML += `
            <div class="flex w-full mt-2 space-x-3 max-w-md">
                <div class="flex-shrink-0 h-10 w-10 rounded-full bg-gray-300 text-center pt-2 font-bold text-white">${initials}</div>
                <div class="flex flex-col">
                    <div class="bg-gray-200 p-2 rounded-lg rounded-tl-none max-w-xs">${fileHtml}</div>
                    <span class="text-xs text-gray-500 mt-1">${timestamp}</span>
                </div>
            </div>`;
        } else {
            chatLogElement.innerHTML += `
            <div class="flex w-full mt-2 space-x-3 max-w-md ml-auto justify-end">
                <div class="flex flex-col items-end">
                    <div class="bg-blue-500 p-2 rounded-lg rounded-tr-none max-w-xs">${fileHtml}</div>
                    <span class="text-xs text-gray-500 mt-1">${timestamp}</span>
                </div>
                <div class="flex-shrink-0 h-10 w-10 rounded-full bg-blue-600 text-center pt-2 font-bold text-white">${initials}</div>
            </div>`;
        }
    } else if (data.type == 'users_update') {
        chatLogElement.innerHTML += `<p class="mt-2 text-xs text-gray-400 italic text-center">The admin/agent has joined the chat!</p>`;
    } else if (data.type == 'writing_active') {
        if (data.agent) {
            let tmpInfo = document.querySelector('.tmp-info');
            if (tmpInfo) tmpInfo.remove();
            chatLogElement.innerHTML += `
            <div class="tmp-info flex w-full mt-2 space-x-3 max-w-md">
                <div class="flex-shrink-0 h-10 w-10 rounded-full bg-gray-300 text-center pt-2">${data.initials}</div>
                <div>
                    <div class="bg-gray-300 p-3 rounded-l-lg rounded-br-lg">
                        <p class="text-sm">The agent/admin is typing...</p>
                    </div>
                </div>
            </div>`;
        }
    }
    scrollToBottom();
}

async function joinChatRoom() {
    chatName = chatNameElement.value;

    const data = new FormData();
    data.append('name', chatName);
    data.append('url', chatWindowUrl);

    await fetch(`/chat/api/create-room/${chatRoomUuid}/`, {
            method: 'POST',
            headers: { "X-CSRFToken": getCookie("csrftoken") },
            body: data
        })
        .then(res => res.json())
        .then(data => console.log('API Response:', data));

    const ws_scheme = window.location.protocol == "https:" ? "wss" : "ws";
    chatSocket = new WebSocket(`${ws_scheme}://${window.location.host}/ws/${chatRoomUuid}/`);

    chatSocket.onmessage = function(e) {
        onChatMessage(JSON.parse(e.data));
    };

    chatSocket.onopen = function(e) {
        console.log('onOpen - chat socket was opened');
        scrollToBottom();
    };

    chatSocket.onclose = function(e) {
        console.log('onClose - chat socket was closed', e.code, e.reason);
    };

    chatSocket.onerror = function(e) {
        console.error('WebSocket Error:', e);
    };
}

/**
 * Event Listeners
 */
chatOpenElement.onclick = function(e) {
    e.preventDefault();
    chatIconElement.classList.add("hidden");
    chatWelcomeElement.classList.remove("hidden");
    return false;
};

chatJoinElement.onclick = function(e) {
    e.preventDefault();
    chatWelcomeElement.classList.add("hidden");
    chatRoomElement.classList.remove("hidden");
    joinChatRoom();
    return false;
};

chatSubmitElement.onclick = function(e) {
    e.preventDefault();
    sendMessage();
};

chatInputElement.onkeyup = function(e) {
    if (e.keyCode === 13) sendMessage();
};