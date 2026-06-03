import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskCard } from './TaskCard';
import type { Task } from '@shared/types/domain';

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-abc',
    title: 'Revisar pull request',
    description: 'Revisar los cambios del equipo',
    category: 'work',
    priority: 'high',
    status: 'pending',
    estimatedDuration: 30,
    flexibility: 'flexible',
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
    ...overrides,
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('TaskCard', () => {
  it('renders task title and description', () => {
    render(<TaskCard task={makeTask()} />);
    expect(screen.getByText('Revisar pull request')).toBeInTheDocument();
    expect(screen.getByText('Revisar los cambios del equipo')).toBeInTheDocument();
  });

  it('displays category and priority badges', () => {
    render(<TaskCard task={makeTask()} />);
    expect(screen.getByLabelText(/categoria: trabajo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/prioridad: alta/i)).toBeInTheDocument();
  });

  it('shows status badge with correct label', () => {
    render(<TaskCard task={makeTask({ status: 'completed' })} />);
    expect(screen.getByLabelText(/estado: completada/i)).toBeInTheDocument();
  });

  it('renders duration in minutes', () => {
    render(<TaskCard task={makeTask({ estimatedDuration: 45 })} />);
    expect(screen.getByLabelText(/duracion: 45 minutos/i)).toBeInTheDocument();
  });

  it('renders deadline when provided', () => {
    render(
      <TaskCard task={makeTask({ deadline: '2026-06-15T00:00:00.000Z' })} />,
    );
    expect(screen.getByText(/vence:/i)).toBeInTheDocument();
  });

  it('does not render deadline when not provided', () => {
    render(<TaskCard task={makeTask({ deadline: undefined })} />);
    expect(screen.queryByText(/vence:/i)).not.toBeInTheDocument();
  });

  it('calls onEdit with the task when edit button is clicked', () => {
    const task = makeTask();
    const onEdit = vi.fn();
    render(<TaskCard task={task} onEdit={onEdit} />);

    fireEvent.click(screen.getByRole('button', { name: /editar tarea/i }));
    expect(onEdit).toHaveBeenCalledWith(task);
  });

  it('calls onComplete with task id when complete button is clicked', () => {
    const onComplete = vi.fn();
    render(<TaskCard task={makeTask()} onComplete={onComplete} />);

    fireEvent.click(screen.getByRole('button', { name: /completar tarea/i }));
    expect(onComplete).toHaveBeenCalledWith('task-abc');
  });

  it('calls onPostpone with task id when postpone button is clicked', () => {
    const onPostpone = vi.fn();
    render(<TaskCard task={makeTask()} onPostpone={onPostpone} />);

    fireEvent.click(screen.getByRole('button', { name: /posponer tarea/i }));
    expect(onPostpone).toHaveBeenCalledWith('task-abc');
  });

  it('calls onCancel with task id when cancel button is clicked', () => {
    const onCancel = vi.fn();
    render(<TaskCard task={makeTask()} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /cancelar tarea/i }));
    expect(onCancel).toHaveBeenCalledWith('task-abc');
  });

  it('calls onDelete with task id when delete button is clicked', () => {
    const onDelete = vi.fn();
    render(<TaskCard task={makeTask()} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole('button', { name: /eliminar tarea/i }));
    expect(onDelete).toHaveBeenCalledWith('task-abc');
  });

  it('does not render complete/postpone/cancel buttons for completed tasks', () => {
    const onComplete = vi.fn();
    const onPostpone = vi.fn();
    const onCancel = vi.fn();
    render(
      <TaskCard
        task={makeTask({ status: 'completed' })}
        onComplete={onComplete}
        onPostpone={onPostpone}
        onCancel={onCancel}
      />,
    );

    expect(
      screen.queryByRole('button', { name: /completar tarea/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /posponer tarea/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /cancelar tarea/i }),
    ).not.toBeInTheDocument();
  });

  it('does not render action buttons when no action handlers provided', () => {
    render(<TaskCard task={makeTask()} />);

    expect(screen.queryByRole('group', { name: /acciones de la tarea/i })).not.toBeInTheDocument();
  });

  it('uses both color and text for priority indicator (accessibility)', () => {
    render(<TaskCard task={makeTask({ priority: 'critical' })} />);

    // Icon and text both present — not color-only
    const priorityBadge = screen.getByLabelText(/prioridad: critica/i);
    expect(priorityBadge).toBeInTheDocument();
    expect(priorityBadge.textContent).toContain('!!!');
    expect(priorityBadge.textContent).toContain('Critica');
  });
});
