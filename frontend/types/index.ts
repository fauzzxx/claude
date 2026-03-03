export type GenerationMode = 'text' | 'image' | 'voice';

export interface GenerateRequest {
  mode: GenerationMode;
  prompt: string;
  style?: string;
  render_preset?: string;
}

export interface GenerateResponse {
  project_id: string;
}

export interface ModifyRequest {
  modification_prompt: string;
}

export interface Asset {
  id: string;
  project_id: string;
  type: 'blend' | 'glb' | 'render' | 'animation';
  url: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface JobStatus {
  id: string;
  project_id: string;
  current_stage: string;
  progress_percent: number;
  updated_at: string;
}

export interface Project {
  id: string;
  parent_project_id?: string;
  original_prompt: string;
  mode: string;
  style?: string;
  render_preset?: string;
  created_at: string;
  assets: Asset[];
  job_status?: JobStatus;
}

export interface ProjectListItem {
  id: string;
  original_prompt: string;
  mode: string;
  style?: string;
  created_at: string;
  thumbnail_url?: string;
  latest_progress?: number;
  latest_stage?: string;
}

export interface ProjectListResponse {
  projects: ProjectListItem[];
  total: number;
}

export interface WsProgressMessage {
  stage: string;
  progress: number;
}
