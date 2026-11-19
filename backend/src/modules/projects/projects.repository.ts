import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateProjectDto,
  UpdateProjectDto,
  CreateTaskDto,
  UpdateTaskDto,
  CreateMilestoneDto,
  CreateTimesheetDto,
} from './dto';
import { Prisma, ProjectStatus } from '@prisma/client';

@Injectable()
export class ProjectsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createProject(companyId: string, data: CreateProjectDto) {
    return this.prisma.project.create({
      data: {
        companyId,
        name: data.name,
        code: data.code,
        description: data.description,
        partyId: data.partyId,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        budget: data.budget ? new Prisma.Decimal(data.budget) : undefined,
        currency: data.currency || 'INR',
        managerId: data.managerId,
      },
    });
  }

  async findAllProjects(companyId: string, status?: string) {
    return this.prisma.project.findMany({
      where: {
        companyId,
        deletedAt: null,
        ...(status ? { status: status as ProjectStatus } : {}),
      },
      include: {
        _count: {
          select: { tasks: true, milestones: true, timesheets: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findProjectById(companyId: string, id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        tasks: { orderBy: { createdAt: 'asc' } },
        milestones: { orderBy: { dueDate: 'asc' } },
        _count: { select: { timesheets: true } },
      },
    });

    if (!project) throw new NotFoundException(`Project with ID ${id} not found`);
    return project;
  }

  async updateProject(companyId: string, id: string, data: UpdateProjectDto) {
    await this.findProjectById(companyId, id);

    return this.prisma.project.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        partyId: data.partyId,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        budget: data.budget ? new Prisma.Decimal(data.budget) : undefined,
        managerId: data.managerId,
      },
    });
  }

  async createTask(companyId: string, projectId: string, data: CreateTaskDto) {
    await this.findProjectById(companyId, projectId);

    return this.prisma.projectTask.create({
      data: {
        projectId,
        title: data.title,
        description: data.description,
        assignedToId: data.assignedToId,
        status: data.status,
        priority: data.priority,
        estimatedHours: data.estimatedHours ? new Prisma.Decimal(data.estimatedHours) : undefined,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    });
  }

  async updateTask(companyId: string, projectId: string, taskId: string, data: UpdateTaskDto) {
    await this.findProjectById(companyId, projectId);

    const task = await this.prisma.projectTask.findFirst({
      where: { id: taskId, projectId },
    });
    if (!task) throw new NotFoundException(`Task with ID ${taskId} not found`);

    return this.prisma.projectTask.update({
      where: { id: taskId },
      data: {
        title: data.title,
        description: data.description,
        assignedToId: data.assignedToId,
        status: data.status,
        priority: data.priority,
        estimatedHours: data.estimatedHours ? new Prisma.Decimal(data.estimatedHours) : undefined,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    });
  }

  async createMilestone(companyId: string, projectId: string, data: CreateMilestoneDto) {
    await this.findProjectById(companyId, projectId);

    return this.prisma.projectMilestone.create({
      data: {
        projectId,
        title: data.title,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        isReached: data.isReached ?? false,
      },
    });
  }

  async updateMilestone(
    companyId: string,
    projectId: string,
    milestoneId: string,
    data: { isReached?: boolean; title?: string },
  ) {
    await this.findProjectById(companyId, projectId);

    return this.prisma.projectMilestone.update({
      where: { id: milestoneId },
      data,
    });
  }

  async createTimesheet(companyId: string, projectId: string, data: CreateTimesheetDto) {
    await this.findProjectById(companyId, projectId);

    return this.prisma.projectTimesheet.create({
      data: {
        companyId,
        projectId,
        taskId: data.taskId,
        employeeId: data.employeeId,
        date: new Date(data.date),
        hours: new Prisma.Decimal(data.hours),
        description: data.description,
        isBillable: data.isBillable ?? true,
      },
    });
  }

  async findTimesheets(companyId: string, projectId: string) {
    await this.findProjectById(companyId, projectId);

    return this.prisma.projectTimesheet.findMany({
      where: { companyId, projectId },
      include: {
        task: { select: { id: true, title: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async getProfitability(companyId: string, projectId: string) {
    const project = await this.findProjectById(companyId, projectId);
    const timesheets = await this.prisma.projectTimesheet.findMany({
      where: { companyId, projectId },
    });

    const totalHours = timesheets.reduce((acc: number, t) => acc + Number(t.hours), 0);
    const billableHours = timesheets
      .filter((t) => t.isBillable)
      .reduce((acc: number, t) => acc + Number(t.hours), 0);

    const budget = Number(project.budget || 0);

    return {
      projectId: project.id,
      name: project.name,
      code: project.code,
      budget,
      currency: project.currency,
      totalHoursLogged: totalHours,
      billableHoursLogged: billableHours,
      nonBillableHours: totalHours - billableHours,
      timesheetCount: timesheets.length,
    };
  }
}
