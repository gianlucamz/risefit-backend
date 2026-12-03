import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { WorkoutController } from './workout.controller.js';
import { WorkoutService } from './workout.service.js';

@Module({
    imports: [PrismaModule],
    controllers: [WorkoutController],
    providers: [WorkoutService],
})
export class WorkoutModule { }