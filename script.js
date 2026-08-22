// Conversation history (full context)
const messages = [];

const chatDisplay = document.getElementById("chatDisplay");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");

/**
 * Render a message bubble in the chat display
 */
function renderMessage(role, content) {
    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message", role);
    messageDiv.textContent = content;

    chatDisplay.appendChild(messageDiv);

    // Auto-scroll to bottom
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
}

/**
 * Handle sending the message
 */
async function sendMessage() {
    const text = messageInput.value.trim();

    // Don't send an empty message
    if (!text) return;

    // 1. Add user message to conversation history
    messages.push({
        role: "user",
        content: text
    });

    // 2. Render user message
    renderMessage("user", text);

    // 3. Clear input
    messageInput.value = "";

    try {
        // 4. Send the full conversation history to backend
        const response = await fetch("http://localhost:3000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: messages
            })
        });

        // Convert backend response to JSON
        const data = await response.json();

        // Check if backend returned an error
        if (!response.ok) {
            throw new Error(
                data.error || "Failed to get AI response"
            );
        }

        // 5. Get AI response
        const reply = data.reply;

        // 6. Add AI response to conversation history
        messages.push({
            role: "assistant",
            content: reply
        });

        // 7. Display AI response
        renderMessage("assistant", reply);

    } catch (error) {
        console.error("Error:", error);

        // Show error message to user
        renderMessage(
            "assistant",
            "Sorry, something went wrong. Please try again."
        );
    }
}

// Send message when button is clicked
sendBtn.addEventListener("click", sendMessage);

// Send message when Enter key is pressed
messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});