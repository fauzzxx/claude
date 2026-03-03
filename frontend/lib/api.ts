import axios from 'axios';
import type { GenerateRequest, GenerateResponse, ModifyRequest, Project, ProjectListResponse } from '@/types';

const baseURL = typeof window !== 'undefined'
  ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000')
  : (process.env.NEXT_PUBLIC_API_URL || 'http://backend:8000');

export const api = axios.create({
  baseURL: `${baseURL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

export async function generateProject(body: GenerateRequest): Promise<GenerateResponse> {
  const { data } = await api.post<GenerateResponse>('/projects/generate', body);
  return data;
}

export async function modifyProject(projectId: string, body: ModifyRequest): Promise<GenerateResponse> {
  const { data } = await api.post<GenerateResponse>(`/projects/${projectId}/modify`, body);
  return data;
}

export async function listProjects(params?: {
  search?: string;
  mode?: string;
  style?: string;
  skip?: number;
  limit?: number;
}): Promise<ProjectListResponse> {
  const { data } = await api.get<ProjectListResponse>('/projects', { params });
  return data;
}

export async function getProject(projectId: string): Promise<Project> {
  const { data } = await api.get<Project>(`/projects/${projectId}`);
  return data;
}

export function getWsUrl(projectId: string): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const wsBase = process.env.NEXT_PUBLIC_WS_URL || apiUrl.replace(/^http/, 'ws');
  return `${wsBase}/ws/projects/${projectId}`;
}

export async function uploadImage(file: File): Promise<{ url: string; key: string }> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post<{ url: string; key: string }>('/upload/image', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function transcribeAudio(file: File): Promise<{ transcript: string }> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post<{ transcript: string }>('/voice/transcribe', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
