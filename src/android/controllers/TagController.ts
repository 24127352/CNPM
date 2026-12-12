import { TagService } from '../services/TagService';

export class TagController {
  constructor(private readonly tags: TagService) {}

  getTags(): Promise<string[]> {
    return this.tags.getTags();
  }

  addTag(name: string): Promise<string> {
    return this.tags.addTag(name);
  }

  renameTag(currentName: string, nextName: string): Promise<void> {
    return this.tags.renameTag(currentName, nextName);
  }

  deleteTag(name: string): Promise<string> {
    return this.tags.deleteTag(name);
  }
}
