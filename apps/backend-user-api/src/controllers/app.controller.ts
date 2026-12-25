import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'

@Controller()
export class AppController {
  @Post('health')
  @HttpCode(HttpStatus.OK)
  health() {
    return { status: 'ok' }
  }

  @Post('echo')
  @HttpCode(HttpStatus.OK)
  echo(@Body() body: unknown) {
    return { data: body }
  }
}
