import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import {
  PageHeaderComponent,
  PageToolbarComponent,
  PageContentComponent,
  Toast,
  Loader
} from '@rassini/rassini-ui';
import { WorkflowsService } from '../../services/workflows.service';
import {
  WorkflowApplicationOption,
  WorkflowSubstitutionDto,
  WorkflowUserOption
} from '../../models/workflow.model';

@Component({
  selector: 'app-mis-suplencias',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    TagModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    CheckboxModule,
    TooltipModule,
    SelectModule,
    MultiSelectModule,
    PageHeaderComponent,
    PageToolbarComponent,
    PageContentComponent
  ],
  templateUrl: './mis-suplencias.html',
  styleUrl: './mis-suplencias.scss'
})
export class MisSuplenciasPage implements OnInit {
  private readonly workflowsService = inject(WorkflowsService);
  private readonly toast = inject(Toast);
  private readonly loader = inject(Loader);

  readonly substitutions = signal<WorkflowSubstitutionDto[]>([]);
  readonly applications = signal<WorkflowApplicationOption[]>([]);
  readonly users = signal<WorkflowUserOption[]>([]);
  readonly loading = signal(false);
  readonly loadingCatalogs = signal(false);
  readonly saving = signal(false);

  createDialogVisible = false;
  cancelDialogVisible = false;
  selectedForCancel: WorkflowSubstitutionDto | null = null;
  cancelReason = '';

  form = this.createEmptyForm();

  ngOnInit(): void {
    this.loadSubstitutions();
  }

  loadSubstitutions(): void {
    this.loading.set(true);
    this.workflowsService.getMySubstitutions().subscribe({
      next: (data) => {
        this.substitutions.set(data || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.substitutions.set([]);
        this.loading.set(false);
        this.toast.error(err?.error?.message || 'No se pudieron cargar tus delegaciones');
      }
    });
  }

  openCreate(): void {
    this.form = this.createEmptyForm();
    this.createDialogVisible = true;
    this.loadCatalogs();
  }

  private loadCatalogs(): void {
    this.loadingCatalogs.set(true);
    forkJoin({
      apps: this.workflowsService.getActiveApplications().pipe(catchError(() => of([]))),
      users: this.workflowsService.searchActiveUsers().pipe(catchError(() => of([])))
    }).subscribe(({ apps, users }) => {
      this.applications.set(apps || []);
      this.users.set(users || []);
      this.loadingCatalogs.set(false);
    });
  }

  submitCreate(): void {
    if (this.saving()) return;
    if (!this.form.applicationCodes.length) {
      this.toast.error('Selecciona al menos una aplicación para el alcance de la delegación');
      return;
    }
    if (!this.form.substituteUsername.trim() || !this.form.startsAt || !this.form.endsAt || !this.form.reason.trim()) {
      this.toast.error('Completa aplicación, sustituto, fecha inicio, fecha fin y motivo');
      return;
    }
    if (this.form.endsAt <= this.form.startsAt) {
      this.toast.error('La fecha de fin debe ser posterior a la fecha de inicio');
      return;
    }

    this.saving.set(true);
    this.loader.show();
    const calls = this.form.applicationCodes.map((appCode) =>
      this.workflowsService.createSubstitution({
        substituteUsername: this.form.substituteUsername.trim(),
        applicationCode: appCode,
        startsAt: this.form.startsAt,
        endsAt: this.form.endsAt,
        reason: this.form.reason.trim(),
        includePendingTasks: this.form.includePendingTasks
      }).pipe(
        map(() => ({ appCode, ok: true, error: '' })),
        catchError((err) => of({ appCode, ok: false, error: err?.error?.message || 'Error al crear delegación' }))
      )
    );

    forkJoin(calls).subscribe((results) => {
      this.saving.set(false);
      this.loader.hide();
      const succeeded = results.filter((r) => r.ok);
      const failed = results.filter((r) => !r.ok);
      if (succeeded.length > 0 && failed.length === 0) {
        this.createDialogVisible = false;
        this.toast.success(
          succeeded.length === 1
            ? 'Delegación programada correctamente'
            : `${succeeded.length} delegaciones programadas correctamente`
        );
        this.loadSubstitutions();
      } else if (succeeded.length > 0 && failed.length > 0) {
        this.loadSubstitutions();
        this.toast.error(
          `Se crearon ${succeeded.length} y fallaron ${failed.length}: ${failed.map((f) => `${f.appCode} (${f.error})`).join('; ')}`
        );
      } else {
        this.toast.error(failed[0]?.error || 'No se pudo crear la delegación');
      }
    });
  }

  openCancel(item: WorkflowSubstitutionDto): void {
    this.selectedForCancel = item;
    this.cancelReason = '';
    this.cancelDialogVisible = true;
  }

  confirmCancel(): void {
    if (!this.selectedForCancel || this.saving()) return;
    if (!this.cancelReason.trim()) {
      this.toast.error('Indica el motivo de cancelación');
      return;
    }

    this.saving.set(true);
    this.loader.show();
    this.workflowsService.cancelSubstitution(this.selectedForCancel.id, this.cancelReason.trim()).subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelDialogVisible = false;
        this.loader.hide();
        this.toast.success('Delegación cancelada correctamente');
        this.loadSubstitutions();
      },
      error: (err) => {
        this.saving.set(false);
        this.loader.hide();
        this.toast.error(err?.error?.message || 'No se pudo cancelar la delegación');
      }
    });
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'SCHEDULED': return 'info';
      case 'CANCELLED': return 'danger';
      default: return 'secondary';
    }
  }

  private createEmptyForm() {
    return {
      applicationCodes: [] as string[],
      substituteUsername: '',
      startsAt: '',
      endsAt: '',
      reason: '',
      includePendingTasks: true
    };
  }
}
