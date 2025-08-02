// DOM Elements
const loginPage = document.getElementById('loginPage');
const chatApp = document.getElementById('chatApp');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const currentUserSpan = document.getElementById('currentUser');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const messagesContainer = document.getElementById('messagesContainer');
const activeChatName = document.getElementById('activeChatName');
let chatItems = document.querySelectorAll('.chat-item');

// Chat data - starts empty, only real users will be added
const chatData = {};

// Auto-responses for mock conversation
const autoResponses = [
    "That's interesting!",
    "I see what you mean",
    "Absolutely!",
    "Tell me more about that",
    "That sounds great!",
    "I agree with you",
    "Really? That's cool!",
    "Thanks for sharing",
    "I understand",
    "That makes sense",
    "Wow, that's awesome!",
    "I'm glad to hear that",
    "That's a good point",
    "Exactly my thoughts!",
    "I couldn't agree more"
];

let currentChat = '';
let currentUser = '';
let currentUserId = '';
let userProfiles = new Set(); // Track registered users
let allUsers = {}; // Store all user profiles globally - starts empty
let messagePollingInterval;
let userPollingInterval;

// Initialize localStorage if not exists
if (!localStorage.getItem('instagram_users')) {
    localStorage.setItem('instagram_users', JSON.stringify({}));
}
if (!localStorage.getItem('instagram_messages')) {
    localStorage.setItem('instagram_messages', JSON.stringify({}));
}

// Initialize the application
function init() {
    // Handle login form submission
    loginForm.addEventListener('submit', handleLogin);
    
    // Handle message sending
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Handle chat item clicks
    chatItems.forEach(item => {
        item.addEventListener('click', function() {
            switchChat(this.dataset.user);
        });
    });
    
    // Enable/disable send button based on input
    messageInput.addEventListener('input', function() {
        sendButton.disabled = this.value.trim() === '';
    });
    
    // Initial state
    sendButton.disabled = true;
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    const username = usernameInput.value.trim();
    
    if (username) {
        currentUser = username;
        currentUserId = generateUserId(username);
        currentUserSpan.textContent = username;
        
        // Load existing users and messages from localStorage
        loadFromLocalStorage();
        
        // Check if this is a new user and add their profile
        if (!userProfiles.has(username)) {
            addUserProfile(username);
            userProfiles.add(username);
        } else {
            // Existing user - load their chat list
            loadExistingUserChats();
        }
        
        // Mark user as online
        setUserOnlineStatus(currentUserId, true);
        
        // Start real-time polling
        startRealTimePolling();
        
        // Hide login page and show chat app
        loginPage.classList.add('hidden');
        chatApp.classList.remove('hidden');
        
        // Focus on message input
        messageInput.focus();
    }
}

// Switch between different chats
function switchChat(userId) {
    // Update active chat item
    chatItems.forEach(item => item.classList.remove('active'));
    document.querySelector(`[data-user="${userId}"]`).classList.add('active');
    
    // Update current chat
    currentChat = userId;
    const chat = chatData[userId];
    
    // Update chat header
    activeChatName.textContent = chat.name;
    document.querySelector('.chat-header .avatar').textContent = chat.avatar;
    
    // Load messages for this chat
    loadMessages(userId);
}

// Load messages for a specific chat
function loadMessages(userId) {
    const chat = chatData[userId];
    messagesContainer.innerHTML = '';
    
    chat.messages.forEach(message => {
        addMessageToDOM(message.content, message.type, message.time);
    });
    
    // Scroll to bottom
    scrollToBottom();
}

// Send a new message
function sendMessage() {
    const messageText = messageInput.value.trim();
    
    if (messageText) {
        const currentTime = getCurrentTime();
        
        // Add user message to current chat data
        chatData[currentChat].messages.push({
            type: 'user',
            content: messageText,
            time: currentTime
        });
        
        // Add message to DOM
        addMessageToDOM(messageText, 'user', currentTime);
        
        // Clear input
        messageInput.value = '';
        sendButton.disabled = true;
        
        // Scroll to bottom
        scrollToBottom();
        
        // Simulate friend response after a delay
        setTimeout(() => {
            sendAutoResponse();
        }, 1000 + Math.random() * 2000); // Random delay between 1-3 seconds
    }
}

// Send automatic response from friend
function sendAutoResponse() {
    const randomResponse = autoResponses[Math.floor(Math.random() * autoResponses.length)];
    const currentTime = getCurrentTime();
    
    // Add friend message to current chat data
    chatData[currentChat].messages.push({
        type: 'friend',
        content: randomResponse,
        time: currentTime
    });
    
    // Add message to DOM
    addMessageToDOM(randomResponse, 'friend', currentTime);
    
    // Scroll to bottom
    scrollToBottom();
    
    // Update last message in sidebar
    updateLastMessage(currentChat, randomResponse);
}

// Add message to DOM
function addMessageToDOM(content, type, time) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    messageDiv.innerHTML = `
        <div class="message-content">${escapeHtml(content)}</div>
        <div class="message-time">${time}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
}

// Update last message in sidebar
function updateLastMessage(userId, message) {
    const chatItem = document.querySelector(`[data-user="${userId}"]`);
    const lastMessageElement = chatItem.querySelector('.last-message');
    lastMessageElement.textContent = message.length > 30 ? message.substring(0, 30) + '...' : message;
    
    // Update time
    const timeElement = chatItem.querySelector('.chat-time');
    timeElement.textContent = 'now';
}

// Scroll messages container to bottom
function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Get current time in format HH:MM AM/PM
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Generate avatar initials from username
function generateAvatar(username) {
    const words = username.split(/[\s_-]+/);
    if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    } else {
        return username.substring(0, 2).toUpperCase();
    }
}

// Generate user ID from username
function generateUserId(username) {
    return username.toLowerCase().replace(/[^a-z0-9]/g, '_');
}

// Add new user profile to global system
function addUserProfile(username) {
    const userId = generateUserId(username);
    const avatar = generateAvatar(username);
    const currentTime = getCurrentTime();
    
    // Add to global users list
    allUsers[userId] = {
        name: username,
        avatar: avatar,
        joinTime: currentTime,
        isOnline: true
    };
    
    // Create chat data for this user with welcome message
    chatData[userId] = {
        name: username,
        avatar: avatar,
        messages: [
            { type: 'system', content: `${username} joined Instagram Direct!`, time: currentTime }
        ]
    };
    
    // Add this new user to everyone's chat list
    addNewUserToAllChats(userId, username, avatar);
    
    // Simulate the new user appearing in everyone's sidebar
    simulateUserJoining(userId, username, avatar);
}

// Add new user to all existing users' chat lists
function addNewUserToAllChats(newUserId, newUsername, newAvatar) {
    // For each existing user, create a chat with the new user
    Object.keys(allUsers).forEach(existingUserId => {
        if (existingUserId !== newUserId) {
            // Create a chat between existing user and new user
            const chatId = `chat_${existingUserId}_${newUserId}`;
            chatData[chatId] = {
                name: newUsername,
                avatar: newAvatar,
                messages: [
                    { type: 'system', content: `${newUsername} is now available to chat!`, time: getCurrentTime() }
                ]
            };
        }
    });
}

// Simulate new user appearing in everyone's chat list
function simulateUserJoining(userId, username, avatar) {
    // Add to current user's sidebar
    addUserToSidebar(userId, username, avatar);
    
    // Show notification that new user joined
    showNewUserNotification(username);
    
    // Update chat items reference
    chatItems = document.querySelectorAll('.chat-item');
    attachChatItemListeners();
}

// Show notification when new user joins
function showNewUserNotification(username) {
    const notification = document.createElement('div');
    notification.className = 'user-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">👋</span>
            <span class="notification-text">${escapeHtml(username)} joined Instagram Direct!</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 5000);
    
    // Manual close
    notification.querySelector('.notification-close').addEventListener('click', () => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    });
}

// Add user to sidebar
function addUserToSidebar(userId, username, avatar) {
    const chatList = document.querySelector('.chat-list');
    
    const chatItem = document.createElement('div');
    chatItem.className = 'chat-item new-user';
    chatItem.setAttribute('data-user', userId);
    
    chatItem.innerHTML = `
        <div class="avatar">${avatar}</div>
        <div class="chat-info">
            <div class="chat-name">${escapeHtml(username)}</div>
            <div class="last-message">Welcome to Instagram Direct!</div>
        </div>
        <div class="chat-time">now</div>
    `;
    
    // Add event listener to the new chat item
    chatItem.addEventListener('click', handleChatItemClick);
    
    // Add to top of chat list (after existing users)
    chatList.appendChild(chatItem);
}

// Attach event listeners to chat items
function attachChatItemListeners() {
    chatItems.forEach(item => {
        // Remove existing listeners to avoid duplicates
        item.removeEventListener('click', handleChatItemClick);
        item.addEventListener('click', handleChatItemClick);
    });
}

// Handle chat item click
function handleChatItemClick() {
    switchChat(this.dataset.user);
}

// Show user profile in a modal or dedicated area
function showUserProfile(username) {
    const userId = generateUserId(username);
    const userData = chatData[userId];
    
    if (userData) {
        // Create profile modal
        const profileModal = document.createElement('div');
        profileModal.className = 'profile-modal';
        profileModal.innerHTML = `
            <div class="profile-content">
                <div class="profile-header">
                    <button class="close-profile">&times;</button>
                    <h2>User Profile</h2>
                </div>
                <div class="profile-info">
                    <div class="profile-avatar">${userData.avatar}</div>
                    <h3>${escapeHtml(userData.name)}</h3>
                    <p>Username: ${escapeHtml(username)}</p>
                    <p>Joined: ${getCurrentTime()}</p>
                    <p>Messages: ${userData.messages.length}</p>
                </div>
                <div class="profile-actions">
                    <button class="start-chat-btn" onclick="startChatWithUser('${userId}')">Start Chat</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(profileModal);
        
        // Close profile modal
        profileModal.querySelector('.close-profile').addEventListener('click', () => {
            document.body.removeChild(profileModal);
        });
        
        // Close on outside click
        profileModal.addEventListener('click', (e) => {
            if (e.target === profileModal) {
                document.body.removeChild(profileModal);
            }
        });
    }
}

// Start chat with specific user
function startChatWithUser(userId) {
    switchChat(userId);
    // Close profile modal if open
    const profileModal = document.querySelector('.profile-modal');
    if (profileModal) {
        document.body.removeChild(profileModal);
    }
}

// Real-time communication functions using localStorage as "socket"

// Load data from localStorage
function loadFromLocalStorage() {
    try {
        const storedUsers = localStorage.getItem('instagram_users');
        const storedMessages = localStorage.getItem('instagram_messages');
        
        if (storedUsers) {
            allUsers = JSON.parse(storedUsers);
        }
        
        if (storedMessages) {
            Object.assign(chatData, JSON.parse(storedMessages));
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

// Save data to localStorage
function saveToLocalStorage() {
    try {
        localStorage.setItem('instagram_users', JSON.stringify(allUsers));
        localStorage.setItem('instagram_messages', JSON.stringify(chatData));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

// Set user online status
function setUserOnlineStatus(userId, isOnline) {
    if (allUsers[userId]) {
        allUsers[userId].isOnline = isOnline;
        allUsers[userId].lastSeen = getCurrentTime();
        saveToLocalStorage();
    }
}

// Start real-time polling for new messages and users
function startRealTimePolling() {
    // Poll for new messages every 2 seconds
    messagePollingInterval = setInterval(() => {
        checkForNewMessages();
    }, 2000);
    
    // Poll for new users every 3 seconds
    userPollingInterval = setInterval(() => {
        checkForNewUsers();
    }, 3000);
    
    // Update user's online status every 10 seconds
    setInterval(() => {
        setUserOnlineStatus(currentUserId, true);
    }, 10000);
}

// Check for new messages from other users
function checkForNewMessages() {
    try {
        // Check conversations for new messages
        const conversations = JSON.parse(localStorage.getItem('instagram_conversations') || '{}');
        
        Object.keys(conversations).forEach(conversationId => {
            const conversation = conversations[conversationId];
            
            // Check if current user is part of this conversation
            if (conversation.participants.includes(currentUserId)) {
                const otherUserId = conversation.participants.find(id => id !== currentUserId);
                
                // Get current messages for this user
                if (!chatData[otherUserId]) {
                    chatData[otherUserId] = {
                        name: allUsers[otherUserId]?.name || otherUserId,
                        avatar: allUsers[otherUserId]?.avatar || 'UN',
                        messages: []
                    };
                }
                
                const currentMessages = chatData[otherUserId].messages;
                const conversationMessages = conversation.messages;
                
                // Find new messages
                conversationMessages.forEach(message => {
                    const messageExists = currentMessages.some(m => m.id === message.id);
                    
                    if (!messageExists) {
                        // Determine message type based on sender
                        const messageType = message.senderId === currentUserId ? 'user' : 'friend';
                        
                        const newMessage = {
                            id: message.id,
                            type: messageType,
                            content: message.content,
                            time: message.time,
                            senderId: message.senderId
                        };
                        
                        chatData[otherUserId].messages.push(newMessage);
                        
                        // If this is the current chat and message is from other user, show it
                        if (currentChat === otherUserId && message.senderId !== currentUserId) {
                            addMessageToDOM(message.content, 'friend', message.time);
                            scrollToBottom();
                            
                            // Show message notification
                            showMessageNotification(message.senderName, message.content);
                        }
                        
                        // Update last message in sidebar if from other user
                        if (message.senderId !== currentUserId) {
                            updateLastMessage(otherUserId, message.content);
                        }
                    }
                });
            }
        });
        
        // Check for notifications
        checkForNotifications();
        
    } catch (error) {
        console.error('Error checking for new messages:', error);
    }
}

// Check for notifications
function checkForNotifications() {
    try {
        const notifications = JSON.parse(localStorage.getItem('instagram_notifications') || '[]');
        
        notifications.forEach(notification => {
            if (notification.targetUserId === currentUserId && !notification.read) {
                // Mark as read
                notification.read = true;
                
                // Show notification if not in current chat
                if (currentChat !== notification.senderId) {
                    showMessageNotification(notification.senderName, notification.content);
                }
            }
        });
        
        // Save updated notifications
        localStorage.setItem('instagram_notifications', JSON.stringify(notifications));
        
    } catch (error) {
        console.error('Error checking notifications:', error);
    }
}

// Show message notification
function showMessageNotification(senderName, messageContent) {
    const notification = document.createElement('div');
    notification.className = 'message-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">💬</span>
            <div class="notification-details">
                <div class="notification-sender">${escapeHtml(senderName)}</div>
                <div class="notification-message">${escapeHtml(messageContent.substring(0, 50))}${messageContent.length > 50 ? '...' : ''}</div>
            </div>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 4000);
    
    // Manual close
    notification.querySelector('.notification-close').addEventListener('click', () => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    });
}

// Check for new users
function checkForNewUsers() {
    try {
        const storedUsers = localStorage.getItem('instagram_users');
        if (storedUsers) {
            const newAllUsers = JSON.parse(storedUsers);
            
            // Check for new users
            Object.keys(newAllUsers).forEach(userId => {
                if (!allUsers[userId] && userId !== currentUserId) {
                    // New user found
                    const newUser = newAllUsers[userId];
                    allUsers[userId] = newUser;
                    
                    // Add to sidebar
                    addUserToSidebar(userId, newUser.name, newUser.avatar);
                    
                    // Show notification
                    showNewUserNotification(newUser.name);
                    
                    // Create chat data for new user
                    if (!chatData[userId]) {
                        chatData[userId] = {
                            name: newUser.name,
                            avatar: newUser.avatar,
                            messages: [
                                { type: 'system', content: `${newUser.name} is now available to chat!`, time: getCurrentTime() }
                            ]
                        };
                    }
                    
                    // Update chat items
                    chatItems = document.querySelectorAll('.chat-item');
                    attachChatItemListeners();
                }
            });
        }
    } catch (error) {
        console.error('Error checking for new users:', error);
    }
}

// Send real message to another user
function sendRealMessage(targetUserId, messageContent) {
    const currentTime = getCurrentTime();
    const messageId = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    const message = {
        id: messageId,
        senderId: currentUserId,
        senderName: currentUser,
        targetId: targetUserId,
        content: messageContent,
        time: currentTime,
        type: 'user',
        timestamp: Date.now()
    };
    
    // Create conversation ID (consistent for both users)
    const conversationId = createConversationId(currentUserId, targetUserId);
    
    // Get or create conversation in localStorage
    let conversations = JSON.parse(localStorage.getItem('instagram_conversations') || '{}');
    
    if (!conversations[conversationId]) {
        conversations[conversationId] = {
            participants: [currentUserId, targetUserId],
            messages: []
        };
    }
    
    // Add message to conversation
    conversations[conversationId].messages.push(message);
    
    // Save conversations to localStorage
    localStorage.setItem('instagram_conversations', JSON.stringify(conversations));
    
    // Update local chat data for current user
    if (!chatData[targetUserId]) {
        chatData[targetUserId] = {
            name: allUsers[targetUserId].name,
            avatar: allUsers[targetUserId].avatar,
            messages: []
        };
    }
    
    chatData[targetUserId].messages.push({
        type: 'user',
        content: messageContent,
        time: currentTime,
        id: messageId
    });
    
    // Update last message in sidebar
    updateLastMessage(targetUserId, messageContent);
    
    // Trigger message notification for other users
    triggerMessageNotification(targetUserId, currentUserId, messageContent);
}

// Create consistent conversation ID for two users
function createConversationId(userId1, userId2) {
    return [userId1, userId2].sort().join('_');
}

// Trigger message notification
function triggerMessageNotification(targetUserId, senderId, messageContent) {
    const notifications = JSON.parse(localStorage.getItem('instagram_notifications') || '[]');
    
    const notification = {
        id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'message',
        targetUserId: targetUserId,
        senderId: senderId,
        senderName: currentUser,
        content: messageContent,
        time: getCurrentTime(),
        timestamp: Date.now(),
        read: false
    };
    
    notifications.push(notification);
    localStorage.setItem('instagram_notifications', JSON.stringify(notifications));
}

// Load existing user chats
function loadExistingUserChats() {
    // Load all users from localStorage and add to sidebar
    Object.keys(allUsers).forEach(userId => {
        if (userId !== currentUserId) {
            const user = allUsers[userId];
            addUserToSidebar(userId, user.name, user.avatar);
        }
    });
    
    // Update chat items
    chatItems = document.querySelectorAll('.chat-item');
    attachChatItemListeners();
}

// Override the original addUserProfile to work with real-time system
function addUserProfile(username) {
    const userId = generateUserId(username);
    const avatar = generateAvatar(username);
    const currentTime = getCurrentTime();
    
    // Add to global users list
    allUsers[userId] = {
        name: username,
        avatar: avatar,
        joinTime: currentTime,
        isOnline: true,
        lastSeen: currentTime
    };
    
    // Create chat data for this user
    chatData[userId] = {
        name: username,
        avatar: avatar,
        messages: [
            { type: 'system', content: `Welcome to Instagram Direct, ${username}!`, time: currentTime }
        ]
    };
    
    // Save to localStorage so other users can see this new user
    saveToLocalStorage();
    
    // Load existing users for this new user
    loadExistingUserChats();
}

// Override sendMessage to work with real-time system
function sendMessage() {
    const messageText = messageInput.value.trim();
    
    if (messageText && currentChat) {
        const currentTime = getCurrentTime();
        
        // Check if chatting with a real user (not default users)
        if (allUsers[currentChat] && currentChat !== currentUserId) {
            // Send real message
            sendRealMessage(currentChat, messageText);
            
            // Add to DOM immediately
            addMessageToDOM(messageText, 'user', currentTime);
        } else {
            // Original behavior for default users
            chatData[currentChat].messages.push({
                type: 'user',
                content: messageText,
                time: currentTime
            });
            
            addMessageToDOM(messageText, 'user', currentTime);
            
            // Auto response for default users
            setTimeout(() => {
                sendAutoResponse();
            }, 1000 + Math.random() * 2000);
        }
        
        // Clear input
        messageInput.value = '';
        sendButton.disabled = true;
        scrollToBottom();
    }
}

// Clean up when user leaves
function cleanup() {
    if (currentUserId) {
        setUserOnlineStatus(currentUserId, false);
    }
    
    if (messagePollingInterval) {
        clearInterval(messagePollingInterval);
    }
    
    if (userPollingInterval) {
        clearInterval(userPollingInterval);
    }
}

// Handle responsive behavior
function handleResize() {
    if (window.innerWidth <= 768) {
        // Mobile view adjustments
        document.body.classList.add('mobile-view');
    } else {
        document.body.classList.remove('mobile-view');
    }
}

// Event listeners
window.addEventListener('resize', handleResize);
window.addEventListener('load', handleResize);
window.addEventListener('beforeunload', cleanup);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);