import express, { Router } from 'express';
import { UserController } from '../controllers/user.ts';

export class UserRouter {
  public router: Router;
  private controller: UserController;

  constructor() {
    this.router = express.Router();
    this.controller = new UserController();
    this.router.post('/', this.controller.createUser);
    this.router.get('/', this.controller.getUserByQuery);
    this.router.get('/:id', this.controller.getUserByPath);
  }
}
