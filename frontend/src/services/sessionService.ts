// src/services/sessionService.ts
import api from "./api";
import { CreateSessionPayload, Session } from "../types/session";

export const getSessions = async (): Promise<Session[]> => {
  const response = await api.get("/sessions");
  return response.data;
};

export const createSession = async (
  payload: CreateSessionPayload
): Promise<Session> => {
  const response = await api.post("/sessions", payload);
  return response.data;
};

export const updateSession = async (
  sessionId: number,
  title: string | null
): Promise<Session> => {
  const response = await api.put(`/sessions/${sessionId}`, {
    title: title || null,
  });
  return response.data;
};

export const deleteSession = async (sessionId: number): Promise<void> => {
  await api.delete(`/sessions/${sessionId}`);
};
