document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const micBtn = document.getElementById('mic-btn');
    const clearBtn = document.getElementById('clear-btn');
    const typingIndicator = document.getElementById('typing-indicator');
    const recordingPulse = micBtn.querySelector('.recording-pulse');
    const languageRadios = document.querySelectorAll('input[name="language"]');
    const greetingText = document.getElementById('greeting-text');

    let currentLang = 'en';

    // Update greeting when language changes
    languageRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentLang = e.target.value;
            if (currentLang === 'ta') {
                greetingText.textContent = "வணக்கம்! நான் உங்கள் விவசாய உதவியாளர். மண், பயிர்கள், உரங்கள், பூச்சிக் கட்டுப்பாடு அல்லது இயற்கை விவசாயம் பற்றி என்னிடம் கேளுங்கள்!";
                userInput.placeholder = "பயிர்கள், மண் பற்றி கேளுங்கள்...";
            } else {
                greetingText.textContent = "Hello! I am your Smart Farming Assistant. Ask me anything about soil, crops, fertilizers, pest control, or organic farming!";
                userInput.placeholder = "Ask about crops, soil, pests...";
            }
        });
    });

    // Helper: Get Current Time
    function getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // Helper: Format Bot Response (Basic Markdown to HTML)
    function formatBotResponse(text) {
        let html = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
            .replace(/\n/g, '<br>'); // Newlines

        // Handle simple lists
        if (html.includes('- ')) {
            html = html.replace(/(?:<br>)?- (.*?)(?=<br>- |$)/g, '<li>$1</li>');
            html = `<ul>${html}</ul>`;
            // Cleanup stray <br> inside ul
            html = html.replace(/<ul><br>/g, '<ul>').replace(/<\/li><br>/g, '</li>');
        }
        return html;
    }

    // Add Message to DOM
    function addMessage(sender, text) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');

        const textP = document.createElement('div');
        if (sender === 'bot') {
            textP.innerHTML = formatBotResponse(text);
        } else {
            textP.textContent = text;
        }

        const timeSpan = document.createElement('span');
        timeSpan.classList.add('timestamp');
        timeSpan.textContent = getCurrentTime();

        contentDiv.appendChild(textP);
        contentDiv.appendChild(timeSpan);
        messageDiv.appendChild(contentDiv);

        chatBox.appendChild(messageDiv);
        scrollToBottom();
    }

    // Scroll to bottom
    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Show/Hide Typing Indicator
    function showTyping() {
        typingIndicator.classList.remove('hidden');
        scrollToBottom();
    }

    function hideTyping() {
        typingIndicator.classList.add('hidden');
    }

    // Send Message Logic
    async function sendMessage() {
        const text = userInput.value.trim();
        if (!text) return;

        // Add user message to UI
        addMessage('user', text);
        userInput.value = '';
        
        // Show typing indicator
        showTyping();

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    message: text,
                    language: currentLang
                })
            });

            const data = await response.json();
            
            hideTyping();

            if (data.status === 'ok') {
                addMessage('bot', data.response);
            } else {
                addMessage('bot', data.response || "Sorry, an error occurred.");
            }
        } catch (error) {
            console.error("Chat error:", error);
            hideTyping();
            addMessage('bot', "Network error. Please try again later.");
        }
    }

    // Clear Chat Logic
    async function clearChat() {
        if (!confirm("Are you sure you want to clear the chat history?")) return;
        
        try {
            await fetch('/clear', { method: 'POST' });
            // Remove all messages except the first greeting
            while (chatBox.children.length > 1) {
                chatBox.removeChild(chatBox.lastChild);
            }
        } catch (error) {
            console.error("Clear error:", error);
        }
    }

    // Event Listeners for standard input
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    clearBtn.addEventListener('click', clearChat);

    // ==========================================
    // Web Speech API Logic (Speech-to-Text)
    // ==========================================
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = function() {
            micBtn.classList.add('active');
            recordingPulse.classList.remove('hidden');
            userInput.placeholder = currentLang === 'ta' ? "கேட்கிறேன்..." : "Listening...";
        };

        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            // Optionally auto-send: sendMessage();
        };

        recognition.onerror = function(event) {
            console.error("Speech recognition error", event.error);
            stopRecordingUI();
        };

        recognition.onend = function() {
            stopRecordingUI();
        };

        micBtn.addEventListener('click', () => {
            if (micBtn.classList.contains('active')) {
                recognition.stop();
            } else {
                // Set language for speech recognition
                recognition.lang = currentLang === 'ta' ? 'ta-IN' : 'en-US';
                recognition.start();
            }
        });
    } else {
        // Browser doesn't support Speech API
        micBtn.addEventListener('click', () => {
            alert("Sorry, your browser doesn't support voice input. Please type your message instead.");
        });
    }

    function stopRecordingUI() {
        micBtn.classList.remove('active');
        recordingPulse.classList.add('hidden');
        userInput.placeholder = currentLang === 'ta' ? "பயிர்கள், மண் பற்றி கேளுங்கள்..." : "Ask about crops, soil, pests...";
    }
});
