export function createSpeechRecognition(language) {
  const Recognition =
    globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;

  if (!Recognition) {
    throw new Error("Speech recognition is not supported in this browser.");
  }

  const recognition = new Recognition();
  recognition.lang = language;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  return recognition;
}

export function playAudio(blob) {
  return new Promise((resolve, reject) => {
    const audio = new Audio(URL.createObjectURL(blob));
    audio.onended = () => {
      URL.revokeObjectURL(audio.src);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(audio.src);
      reject(new Error("The voice response could not be played."));
    };
    audio.play().catch((error) => {
      URL.revokeObjectURL(audio.src);
      reject(error);
    });
  });
}

export function speakInBrowser(text, language) {
  if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) {
    throw new Error("Voice playback is not supported in this browser.");
  }

  globalThis.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  globalThis.speechSynthesis.speak(utterance);
}
