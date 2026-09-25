import type { LanguageCode, UserProfile, ChatResponse } from "../types";

const BASE_URL = "/api/v1";

export async function sendLiveChat(
  message: string,
  language: LanguageCode,
  profile: UserProfile,
  sessionId?: string | null
): Promise<ChatResponse> {
  const response = await fetch(`${BASE_URL}/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      session_id: sessionId || null,
      message,
      language,
      user_context: {
        ageGroup: profile.ageGroup,
        region: profile.region,
        voiceSpeed: profile.voiceSpeed,
        voiceVolume: profile.voiceVolume,
        voiceGender: profile.voiceGender,
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Chat request failed");
  }

  const data = await response.json();
  return {
    id: data.id,
    session_id: data.session_id,
    answer: data.answer,
    health_card: data.health_card,
    escalationRecommended: data.escalation_recommended,
    followUps: data.follow_ups,
  };
}

export async function sendLiveFeedback(messageId: string, feedback: "up" | "down"): Promise<void> {
  const response = await fetch(`${BASE_URL}/chat/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message_id: messageId,
      feedback,
    }),
  });

  if (!response.ok) {
    throw new Error("Feedback submission failed");
  }
}

export async function getLiveSessions(): Promise<any[]> {
  const response = await fetch(`${BASE_URL}/chat/sessions`);
  if (!response.ok) {
    throw new Error("Failed to load history sessions");
  }
  return await response.json();
}

export async function deleteLiveSession(sessionId: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/chat/sessions/${sessionId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete session");
  }
}

export async function transcribeLiveVoice(audioBase64: string, language: LanguageCode) {
  const response = await fetch(`${BASE_URL}/voice/transcribe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      audio: audioBase64,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error("Transcription failed");
  }

  return await response.json();
}

export async function synthesizeLiveVoice(text: string, language: LanguageCode, gender: "female" | "male"): Promise<Blob> {
  const response = await fetch(`${BASE_URL}/voice/synthesize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      language,
      gender,
    }),
  });

  if (!response.ok) {
    throw new Error("Synthesis failed");
  }

  return await response.blob();
}

export async function getHospitals(city: string = "default"): Promise<any> {
  const response = await fetch(`${BASE_URL}/chat/hospitals?city=${encodeURIComponent(city)}`);
  if (!response.ok) {
    throw new Error("Failed to fetch hospitals");
  }
  return await response.json();
}

export async function uploadPrescriptionOCR(file: File, language: LanguageCode): Promise<{ transcription: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("language", language);

  const response = await fetch(`${BASE_URL}/ocr`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "OCR transcription failed");
  }

  return await response.json();
}

export interface QueuePass {
  pass_id: string;
  token_number: number;
  queue_position: number;
  estimated_wait_minutes: number;
  hospital_name: string;
  city: string;
  patient_name: string;
  rights_broadcast_text: string;
}

export async function bookQueueToken(
  hospitalName: string,
  city: string,
  patientName: string,
  language: LanguageCode
): Promise<QueuePass> {
  const response = await fetch(`${BASE_URL}/queue/book`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      hospital_name: hospitalName,
      city,
      patient_name: patientName,
      language,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Queue token booking failed");
  }

  return await response.json();
}

export interface ConsultResponse {
  transcript: string;
  plain_answer: string;
  escalation_level: "normal" | "urgent";
  language: LanguageCode;
}

export async function sendVoiceConsult(
  audioBlob: Blob,
  language: LanguageCode
): Promise<ConsultResponse> {
  const formData = new FormData();
  formData.append("audio", audioBlob, "user_audio.webm");
  formData.append("language", language);

  const response = await fetch(`${BASE_URL}/consult`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Voice consultation failed");
  }

  return await response.json();
}
