import { APP_CONFIG } from "../config.js";
import { sendMessage, synthesizeSpeech } from "../services/chatApi.js";
import { getSessionId, resetSessionId } from "../utils/session.js";
import { createSpeechRecognition, playAudio, speakInBrowser } from "../utils/voice.js";

export function initializeChatView(documentRef = document) {
  const chat = documentRef.querySelector("#chat");
  const form = documentRef.querySelector("#messageForm");
  const input = documentRef.querySelector("#userInput");
  const sendButton = documentRef.querySelector("#sendButton");
  const voiceButton = documentRef.querySelector("#voiceButton");
  const resetButton = documentRef.querySelector("#resetChat");
  const status = documentRef.querySelector("#chatStatus");
  const languageLabel = documentRef.querySelector("#languageLabel");
  const languageToggle = documentRef.querySelector("#languageToggle");
  let sessionId = getSessionId();
  let voiceLanguage = APP_CONFIG.defaultVoiceLanguage;

  function appendMessage(text, sender) {
    const message = documentRef.createElement("article");
    const label = documentRef.createElement("span");
    const content = documentRef.createElement("p");
    message.className = `message message-${sender}`;
    label.className = "message-label";
    label.textContent = sender === "user" ? "You" : "SaarthiBot";
    content.textContent = text;
    message.append(label, content);
    chat.append(message);
    chat.scrollTop = chat.scrollHeight;
  }

  function setLoading(isLoading) {
    input.disabled = isLoading;
    sendButton.disabled = isLoading;
    voiceButton.disabled = isLoading;
    resetButton.disabled = isLoading;
    sendButton.querySelector("span").textContent = isLoading ? "Sending..." : "Send";
  }

  async function playResponse(answer) {
    try {
      await playAudio(await synthesizeSpeech(answer));
    } catch (error) {
      console.warn("Polly voice playback failed; using browser speech.", error);
      try {
        speakInBrowser(answer, voiceLanguage);
      } catch (fallbackError) {
        status.textContent = fallbackError.message;
      }
    }
  }

  async function submitMessage(rawMessage) {
    const message = rawMessage.trim();
    if (
      !message ||
      message.length > APP_CONFIG.maxMessageLength ||
      sendButton.disabled
    ) {
      if (message.length > APP_CONFIG.maxMessageLength) {
        status.textContent = `Please keep your message under ${APP_CONFIG.maxMessageLength} characters.`;
      }
      return;
    }

    appendMessage(message, "user");
    input.value = "";
    status.textContent = "SaarthiBot is thinking...";
    setLoading(true);

    const typing = documentRef.createElement("article");
    typing.className = "message message-bot message-typing";
    typing.setAttribute("aria-label", "SaarthiBot is preparing a response");
    typing.textContent = "Thinking…";
    chat.append(typing);

    try {
      const answer = await sendMessage({ message, sessionId });
      typing.remove();
      appendMessage(answer, "bot");
      status.textContent = "";
      await playResponse(answer);
    } catch (error) {
      typing.remove();
      status.textContent = error.message;
      appendMessage(
        "I couldn't connect just now. Please try again in a moment.",
        "bot",
      );
      console.error("Chat request failed.", error);
    } finally {
      setLoading(false);
      input.focus();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submitMessage(input.value);
  });

  chat.addEventListener("click", (event) => {
    const promptButton = event.target.closest("[data-prompt]");
    if (promptButton) {
      input.value = promptButton.dataset.prompt;
      void submitMessage(input.value);
    }
  });

  voiceButton.addEventListener("click", () => {
    try {
      const recognition = createSpeechRecognition(voiceLanguage);
      status.textContent = "Listening...";
      voiceButton.disabled = true;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          input.value = transcript;
          void submitMessage(transcript);
        }
      };
      recognition.onerror = (event) => {
        status.textContent =
          event.error === "not-allowed"
            ? "Allow microphone access in your browser to use voice input."
            : "Voice input stopped. You can type your message instead.";
      };
      recognition.onend = () => {
        voiceButton.disabled = sendButton.disabled;
        if (status.textContent === "Listening...") {
          status.textContent = "";
        }
      };
      try {
        recognition.start();
      } catch (error) {
        voiceButton.disabled = false;
        throw error;
      }
    } catch (error) {
      status.textContent = error.message;
    }
  });

  resetButton.addEventListener("click", () => {
    sessionId = resetSessionId();
    const welcome = documentRef.createElement("article");
    const label = documentRef.createElement("p");
    const greeting = documentRef.createElement("p");
    welcome.className = "welcome-message";
    label.className = "message-label";
    label.textContent = "Namaste! 🙏";
    greeting.textContent =
      "I'm here to help you find your way through public services. What would you like to know?";
    welcome.append(label, greeting);
    chat.replaceChildren(welcome);
    status.textContent = "A new conversation is ready.";
    input.focus();
  });

  languageToggle.addEventListener("click", () => {
    const isHindi = voiceLanguage === APP_CONFIG.defaultVoiceLanguage;
    voiceLanguage = isHindi
      ? APP_CONFIG.alternateVoiceLanguage
      : APP_CONFIG.defaultVoiceLanguage;
    languageLabel.textContent = `Voice input: ${isHindi ? "English" : "Hindi"}`;
    languageToggle.textContent = `Switch to ${isHindi ? "Hindi" : "English"}`;
  });

  return { submitMessage };
}
