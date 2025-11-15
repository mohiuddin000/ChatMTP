const input = document.querySelector("#input");
const chatContainer = document.querySelector("#chat-container");
const askButton = document.querySelector("#ask-button");

const threadId =
    Date.now().toString(36) + Math.random().toString(36).substring(2);

input?.addEventListener("keyup", handleEnter);

askButton?.addEventListener("click", handleAsk);

const loadingDiv = document.createElement("div");
loadingDiv.className = `my-6  p-3 rounded-xl max-w-fit`;
//loadingDiv.textContent = "Thinking...";

loadingDiv.innerHTML = `
<div class="flex items-center space-x-1 my-4">
  <div class="w-1 h-1 bg-white/50 rounded-full animate-bounce"></div>
  <div class="w-1 h-1 bg-white/50 rounded-full animate-bounce [animation-delay:0.2s]"></div>
  <div class="w-1 h-1 bg-white/50 rounded-full animate-bounce [animation-delay:0.4s]"></div>
</div>`;

async function generate(question) {
    /* Append user message to chat container
    sent it to LLM
    get response
    append response to chat container
     */

    const userMessage = document.createElement("div");
    userMessage.className = `my-6 bg-neutral-800 p-3 rounded-xl ml-auto max-w-fit`;
    userMessage.textContent = question;
    chatContainer?.appendChild(userMessage);

    input.value = "";

    chatContainer?.appendChild(loadingDiv);
    //call server

    const assistantMessage = await callServer(question);

    const assistantMessageDiv = document.createElement("div");
    assistantMessageDiv.className = `my-6 p-3 rounded-xl max-w-fit`;
    assistantMessageDiv.textContent = assistantMessage;

    loadingDiv.remove();
    chatContainer?.appendChild(assistantMessageDiv);
}

async function callServer(question) {
    const response = await fetch("http://localhost:3001/chat", {
        method: "POST",
        headers: {
            "content-type": "application/json",
        },

        body: JSON.stringify({ threadId, message: question }),
    });

    if (!response.ok) {
        console.error("Error calling server:", response.statusText);
        return;
    }

    const result = await response.json();

    return result.Message;
}

async function handleAsk(event) {
    const question = input.value.trim();
    if (!question) {
        return;
    }

    await generate(question);
}

async function handleEnter(event) {
    if (event.key === "Enter") {
        const question = input.value.trim();

        if (!question) {
            return;
        }

        await generate(question);
    }
}
