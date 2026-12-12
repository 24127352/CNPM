export interface TagRepository {
  getTags(): Promise<string[]>;
  add(name: string): Promise<void>;
  rename(currentName: string, nextName: string): Promise<void>;
  delete(name: string): Promise<void>;
}
