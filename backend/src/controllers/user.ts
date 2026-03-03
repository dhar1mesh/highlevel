import type { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.ts';
import type { User } from '../interfaces/user.ts';

export class UserController {
  private service: UserService;

  constructor() {
    this.service = new UserService();
  }

  createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, mobile } = req.body;
      const id = await this.service.create(name, mobile);
      return res.status(201).json({ id });
    } catch (err: any) {
      return next(err);
    }
  };

  getUserByQuery = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.query.id as string;
      const mobile = req.query.mobile as string;
      if (!id && !mobile) {
        return res.status(400).json({ error: 'id or mobile query parameter required' });
      }
      let user: User | undefined;
      if (id) {
        user = await this.service.get(id);
      }
      if (!user && mobile) {
        user = await this.service.getByMobile(mobile);
      }
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json(user);
    } catch (err: any) {
      return next(err);
    }
  };

  getUserByPath = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const user: User | undefined = await this.service.get(id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json(user);
    } catch (err: any) {
      return next(err);
    }
  };

}
