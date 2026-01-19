
const chatRoom = document.querySelector('#room_uuid').textContent.replaceAll('"', '')
let chatSocket = null
const chatLogElement = document.querySelector('#chat_log')
const chatInputElement = document.querySelector('#chat_message_input')
const chatSubmitElement = document.querySelector('#chat_message_submit')
const chatFileElement = document.querySelector('#chat_file_input')

function scrollToBottom() {
    chatLogElement.scrollTop = chatLogElement.scrollHeight;
}

function getFileType(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    if (['mp4', 'webm', 'mov', 'avi'].includes(ext)) return 'video';
    return 'file';
}

function sendMessage() {
    const messageValue = chatInputElement.value.trim();
    const file = chatFileElement.files[0];
    if (messageValue === "" && !file) return;

    const name = document.querySelector('#user_name').textContent.replaceAll('"', '');
    const agent = document.querySelector('#user_id').textContent.replaceAll('"', '');

    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            chatSocket.send(JSON.stringify({
                'type': 'file_message',
                'message': messageValue,
                'file': e.target.result,
                'file_name': file.name,
                'file_type': getFileType(file),
                'name': name, 'agent': agent
            }));
            chatInputElement.value = '';
            chatFileElement.value = '';
        };
        reader.readAsDataURL(file);
    } else {
        chatSocket.send(JSON.stringify({
            'type': 'message', 'message': messageValue, 'name': name, 'agent': agent
        }));
        chatInputElement.value = '';
    }
}

function onChatMessage(data) {
    // Remove "No messages" text and Typing indicators
    const hint = document.querySelector('.no-messages-hint');
    if (hint) hint.remove();
    const tmp = document.querySelector('.tmp-info');
    if (tmp && data.type !== 'writing_active') tmp.remove();

    if (data.type === 'chat_message' || data.type === 'file_message') {
        const isAgent = data.agent !== "";
        const sideClass = isAgent ? "ml-auto justify-end" : "";
        const bubbleClass = isAgent ? "bg-blue-600 text-white" : "bg-white text-gray-700 shadow-sm";
        let content = `<p class="text-sm">${data.message}</p>`;

        if (data.type === 'file_message') {
            if (data.file_type === 'image') content = `<img src="${data.file_url}" class="max-w-[200px] rounded">`;
            else if (data.file_type === 'video') content = `<video controls class="max-w-[200px]"><source src="${data.file_url}"></video>`;
            else if (data.file_type === 'pdf') content = `<a href="${data.file_url}" target="_blank" class="underline">📄 ${data.file_name}</a>`;
        }

        chatLogElement.innerHTML += `
            <div class="flex w-full mt-2 space-x-3 max-w-md ${sideClass}">
                ${!isAgent ? `<div class="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 text-center pt-2">${data.initials}</div>` : ''}
                <div>
                    <div class="p-4 rounded-xl ${bubbleClass}">${content}</div>
                    <span class="text-xs text-gray-500">${data.created_at} ago</span>
                </div>
                ${isAgent ? `<div class="flex-shrink-0 h-10 w-10 rounded-full bg-gray-100 text-center pt-2">${data.initials}</div>` : ''}
            </div>`;
    } else if (data.type === 'writing_active' && !data.agent) {
        if (!document.querySelector('.tmp-info')) {
            chatLogElement.innerHTML += `<div class="tmp-info text-xs text-gray-400 mt-1">Client is typing...</div>`;
        }
    }
    scrollToBottom();
}

chatSocket = new WebSocket(`ws://${window.location.host}/ws/${chatRoom}/`);
chatSocket.onmessage = (e) => onChatMessage(JSON.parse(e.data));
chatSocket.onopen = () => scrollToBottom();

chatSubmitElement.onclick = (e) => { e.preventDefault(); sendMessage(); };
chatInputElement.onkeyup = (e) => { if (e.keyCode === 13) sendMessage(); };
window.onload = scrollToBottom;