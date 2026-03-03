import { v4 as uuidv4 } from 'uuid';
import type { User } from '../interfaces/user.ts';
import { UserRepository } from '../repositories/postgres/user.ts';
import { HttpError } from '../exceptions/exception.ts';



export class UserService {
  private repository: UserRepository;

  constructor() {
    this.repository = UserRepository.getInstance();
  }

  async create(name: string, mobile: string): Promise<string> {
    if (!this.isValidMobile(mobile)) {
      throw new HttpError(400, 'Invalid mobile number format');
    }
    
    const id = uuidv4();
    await this.repository.save({ id, name, mobile });
    return id;
  }

  private isValidMobile(mobile: string): boolean {
    const mobileRegex = /^\+[0-9]{1,3}[0-9]{6,14}$/;
    return mobileRegex.test(mobile);
  }

  async get(id: string): Promise<User | undefined> {
    return await this.repository.findById(id);
  }
  async getByMobile(mobile: string): Promise<User | undefined> {
    return await this.repository.findByMobile(mobile);
  }
}

