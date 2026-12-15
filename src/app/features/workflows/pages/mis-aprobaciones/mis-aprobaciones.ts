import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { TooltipModule } from 'primeng/tooltip';
import {
  PageHeaderComponent,
  PageToolbarComponent,
  PageContentComponent,
  Toast,
  Loader
} from '@rassini/rassini-ui';
import { WorkflowsService } from '../../services/workflows.service';
import { WorkflowDecisionDto, WorkflowTaskDto } from '../../models/workflow.model';

@Component({
  selector: 'app-mis-aprobaciones',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    TagModule,
    DialogModule,
    TextareaModule,
    TabsModule,
    TooltipModule,
    PageHeaderComponent,
    PageToolbarComponent,
    PageContentComponent
  ],
  templateUrl: './mis-aprobaciones.html',
  styleUrl: './mis-aprobaciones.scss'
})
export class MisAprobacionesPage implements OnInit {
  private readonly workflowsService = inject(WorkflowsService);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(Toast);
  private readonly loader = inject(Loader);

  readonly tasks = signal<WorkflowTaskDto[]>([]);
  readonly decisions = signal<WorkflowDecisionDto[]>([]);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly focusedTaskId = signal<string | null>(null);

  actionDialogVisible = false;
  selectedTask: WorkflowTaskDto | null = null;
  selectedAction: 'APPROVE' | 'REJECT' | 'RETURN' = 'APPROVE';
  actionComment = '';

  ngOnInit(): void {
    const requestedTaskId = this.route.snapshot.queryParamMap.get('taskId');
    if (requestedTaskId && requestedTaskId.trim()) {
      this.focusedTaskId.set(requestedTaskId.trim());
    }
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    const appFilter = this.route.snapshot.queryParamMap.get('app') || undefined;
    this.workflowsService.getMyTasks(appFilter).subscribe({
      next: (data) => {
        const list = data || [];
        const targetId = this.focusedTaskId();
        if (targetId) {
          const matched = list.find(t => t.taskId === targetId);
          if (matched) {
            const ordered = [matched, ...list.filter(t => t.taskId !== targetId)];
            this.tasks.set(ordered);
            this.selectedTask = matched;
          } else {
            this.tasks.set(list);
            this.toast.error('La tarea solicitada no está disponible, ya fue atendida o no tienes autorización.');
          }
        } else {
          this.tasks.set(list);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.tasks.set([]);
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'No se pudieron cargar tus aprobaciones pendientes');
      }
    });

    this.workflowsService.getMyDecisions().subscribe({
      next: (data) => this.decisions.set(data || []),
      error: () => this.decisions.set([])
    });
  }

  openAction(task: WorkflowTaskDto, action: 'APPROVE' | 'REJECT' | 'RETURN'): void {
    this.selectedTask = task;
    this.selectedAction = action;
    this.actionComment = '';
    this.actionDialogVisible = true;
  }

  confirmAction(): void {
    if (!this.selectedTask || this.submitting()) return;
    if ((this.selectedAction === 'REJECT' || this.selectedAction === 'RETURN') && !this.actionComment.trim()) {
      this.toast.error('Debes ingresar un comentario para rechazar o devolver la tarea');
      return;
    }

    this.submitting.set(true);
    this.loader.show();
    this.workflowsService.completeTask(this.selectedTask.taskId, {
      action: this.selectedAction,
      comment: this.actionComment.trim() || undefined
    }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.actionDialogVisible = false;
        this.loader.hide();
        this.toast.success('Acción registrada correctamente');
        this.loadAll();
      },
      error: (err) => {
        this.submitting.set(false);
        this.loader.hide();
        this.toast.error(err?.error?.message || 'No se pudo completar la tarea');
      }
    });
  }

  getActionLabel(action: string): string {
    switch (action) {
      case 'APPROVE': return 'Aprobar';
      case 'REJECT': return 'Rechazar';
      case 'RETURN': return 'Devolver';
      default: return action;
    }
  }
}
