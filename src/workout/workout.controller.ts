import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
    createWorkoutSchema,
    type CreateWorkoutPlanDto,
} from './dto/create-workout.dto.js';
import { WorkoutService } from './workout.service.js';

@Controller('workout-plans')
export class WorkoutController {
    constructor(private readonly workoutService: WorkoutService) { }

    @Post()
    create(
        @Body(new ZodValidationPipe(createWorkoutSchema))
        dto: CreateWorkoutPlanDto,
    ) {
        return this.workoutService.create(dto);
    }

    @Get()
    findAll(@Query('usuarioId') usuarioId?: string) {
        const parsedUserId =
            usuarioId !== undefined && usuarioId.trim() !== ''
                ? Number(usuarioId)
                : undefined;

        return this.workoutService.findAll(
            parsedUserId && Number.isInteger(parsedUserId) && parsedUserId > 0
                ? parsedUserId
                : undefined,
        );
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.workoutService.findOne(id);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.workoutService.remove(id);
    }
}