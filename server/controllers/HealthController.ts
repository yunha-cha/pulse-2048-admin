import { Controller, Get, Route } from 'tsoa';

@Route('health')
export class HealthController extends Controller {
  @Get()
  public status(): { status: string } {
    return { status: 'ok' };
  }
}
