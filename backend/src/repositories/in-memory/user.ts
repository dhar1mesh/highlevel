import type { User } from "../../interfaces/user.ts";


export class UserRepository {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async save(user: User): Promise<User> {
    // Check for unique mobile
    const existing = Array.from(this.users.values()).find(u => u.mobile === user.mobile);
    if (existing) {
      throw new Error('Mobile number already exists');
    }
    this.users.set(user.id, user);
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }
}
