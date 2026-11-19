import { Injectable, Logger } from '@nestjs/common';
import { ProjectsRepository } from './projects.repository';
import { AuditService } from '@/core/audit/audit.service';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import {
  CreateProjectDto,
  UpdateProjectDto,
  CreateTaskDto,
  UpdateTaskDto,
  CreateMilestoneDto,
  CreateTimesheetDto,
} from './dto';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(
    private readonly repository: ProjectsRepository,
    private readonly audit: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  async createProject(companyId: string, userId: string, dto: CreateProjectDto) {
    const project = await this.repository.createProject(companyId, dto);

    await this.audit.log({
      companyId,
      actorId: userId,
      action: 'projects.project.created',
      entity: 'Project',
      entityId: project.id,
      after: project as unknown as Record<string, unknown>,
    });

    await this.eventBus.emit(
      new GenericDomainEvent({
        eventType: 'project.created',
        aggregateType: 'Project',
        aggregateId: project.id,
        companyId,
        payload: { projectId: project.id, code: project.code, name: project.name },
      }),
    );

    return project;
  }

  async findAllProjects(companyId: string, status?: string) {
    return this.repository.findAllProjects(companyId, status);
  }

  async findProjectById(companyId: string, id: string) {
    return this.repository.findProjectById(companyId, id);
  }

  async updateProject(companyId: string, userId: string, id: string, dto: UpdateProjectDto) {
    const before = await this.repository.findProjectById(companyId, id);
    const updated = await this.repository.updateProject(companyId, id, dto);

    await this.audit.log({
      companyId,
      actorId: userId,
      action: 'projects.project.updated',
      entity: 'Project',
      entityId: id,
      before: before as unknown as Record<string, unknown>,
      after: updated as unknown as Record<string, unknown>,
    });

    return updated;
  }

  async createTask(companyId: string, userId: string, projectId: string, dto: CreateTaskDto) {
    const task = await this.repository.createTask(companyId, projectId, dto);

    await this.audit.log({
      companyId,
      actorId: userId,
      action: 'projects.task.created',
      entity: 'ProjectTask',
      entityId: task.id,
      after: task as unknown as Record<string, unknown>,
    });

    return task;
  }

  async updateTask(
    companyId: string,
    userId: string,
    projectId: string,
    taskId: string,
    dto: UpdateTaskDto,
  ) {
    const updated = await this.repository.updateTask(companyId, projectId, taskId, dto);

    await this.audit.log({
      companyId,
      actorId: userId,
      action: 'projects.task.updated',
      entity: 'ProjectTask',
      entityId: taskId,
      after: updated as unknown as Record<string, unknown>,
    });

    return updated;
  }

  async createMilestone(
    companyId: string,
    userId: string,
    projectId: string,
    dto: CreateMilestoneDto,
  ) {
    return this.repository.createMilestone(companyId, projectId, dto);
  }

  async updateMilestone(
    companyId: string,
    userId: string,
    projectId: string,
    milestoneId: string,
    data: { isReached?: boolean; title?: string },
  ) {
    return this.repository.updateMilestone(companyId, projectId, milestoneId, data);
  }

  async createTimesheet(
    companyId: string,
    userId: string,
    projectId: string,
    dto: CreateTimesheetDto,
  ) {
    const timesheet = await this.repository.createTimesheet(companyId, projectId, dto);

    await this.audit.log({
      companyId,
      actorId: userId,
      action: 'projects.timesheet.created',
      entity: 'ProjectTimesheet',
      entityId: timesheet.id,
      after: timesheet as unknown as Record<string, unknown>,
    });

    return timesheet;
  }

  async findTimesheets(companyId: string, projectId: string) {
    return this.repository.findTimesheets(companyId, projectId);
  }

  async getProfitability(companyId: string, projectId: string) {
    return this.repository.getProfitability(companyId, projectId);
  }
}
