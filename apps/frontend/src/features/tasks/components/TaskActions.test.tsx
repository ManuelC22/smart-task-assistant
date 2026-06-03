import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskActions } from './TaskActions';

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('TaskActions', () => {
  const defaultProps = {
    taskId: 'task-xyz',
    taskTitle: 'Hacer ejercicio',
    isActionable: true,
    onComplete: vi.fn(),
    onPostpone: vi.fn(),
    onCancel: vi.fn(),
    onDelete: vi.fn(),
  };

  it('renders complete, postpone, cancel and delete buttons when isActionable', () => {
    render(<TaskActions {...defaultProps} />);

    expect(screen.getByRole('button', { name: /marcar como completada/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /posponer tarea/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancelar tarea/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /eliminar tarea/i })).toBeInTheDocument();
  });

  it('does not render complete/postpone/cancel when not actionable', () => {
    render(<TaskActions {...defaultProps} isActionable={false} />);

    expect(screen.queryByRole('button', { name: /marcar como completada/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /posponer tarea/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /cancelar tarea/i }),
    ).not.toBeInTheDocument();
    // Delete should still appear
    expect(screen.getByRole('button', { name: /eliminar tarea/i })).toBeInTheDocument();
  });

  it('calls onComplete with taskId when complete is clicked', () => {
    const onComplete = vi.fn();
    render(<TaskActions {...defaultProps} onComplete={onComplete} />);

    fireEvent.click(screen.getByRole('button', { name: /marcar como completada/i }));
    expect(onComplete).toHaveBeenCalledWith('task-xyz');
  });

  it('calls onPostpone with taskId when postpone is clicked', () => {
    const onPostpone = vi.fn();
    render(<TaskActions {...defaultProps} onPostpone={onPostpone} />);

    fireEvent.click(screen.getByRole('button', { name: /posponer tarea/i }));
    expect(onPostpone).toHaveBeenCalledWith('task-xyz');
  });

  it('shows confirmation dialog before cancel (destructive action)', () => {
    render(<TaskActions {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /cancelar tarea/i }));

    // Confirmation dialog should appear
    expect(screen.getByRole('dialog', { name: /confirmacion/i })).toBeInTheDocument();
    expect(screen.getByText(/hacer ejercicio/i)).toBeInTheDocument();
  });

  it('calls onCancel after confirming cancel', () => {
    const onCancel = vi.fn();
    render(<TaskActions {...defaultProps} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /cancelar tarea/i }));
    // The confirmation dialog button has visible text "Cancelar tarea"
    const confirmButtons = screen.getAllByRole('button', { name: /cancelar tarea/i });
    // Click the one inside the dialog (the last one rendered — the confirmation button)
    fireEvent.click(confirmButtons[confirmButtons.length - 1]);

    expect(onCancel).toHaveBeenCalledWith('task-xyz');
  });

  it('does NOT call onCancel when "No, volver" is clicked in dialog', () => {
    const onCancel = vi.fn();
    render(<TaskActions {...defaultProps} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: /cancelar tarea/i }));
    fireEvent.click(screen.getByRole('button', { name: /no, volver/i }));

    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows confirmation dialog before delete (destructive action)', () => {
    render(<TaskActions {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: /eliminar tarea/i }));

    expect(screen.getByRole('dialog', { name: /confirmacion/i })).toBeInTheDocument();
    expect(
      screen.getByText(/eliminar permanentemente/i),
    ).toBeInTheDocument();
  });

  it('calls onDelete after confirming delete', () => {
    const onDelete = vi.fn();
    render(<TaskActions {...defaultProps} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole('button', { name: /eliminar tarea/i }));
    fireEvent.click(screen.getByRole('button', { name: /^eliminar$/i }));

    expect(onDelete).toHaveBeenCalledWith('task-xyz');
  });
});
