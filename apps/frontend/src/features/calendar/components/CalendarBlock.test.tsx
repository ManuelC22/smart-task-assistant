import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CalendarBlock } from './CalendarBlock';
import type { TaskScheduleBlock, PlanningConflict } from '@shared/types/domain';

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeBlock(overrides: Partial<TaskScheduleBlock> = {}): TaskScheduleBlock {
  return {
    id: 'block-1',
    taskId: 'task-1',
    startTime: '2026-06-02T09:00:00.000Z',
    endTime: '2026-06-02T10:00:00.000Z',
    status: 'suggested',
    task: {
      id: 'task-1',
      title: 'Preparar informe',
      category: 'work',
      priority: 'high',
      status: 'scheduled',
      estimatedDuration: 60,
      flexibility: 'flexible',
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z',
    },
    ...overrides,
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('CalendarBlock', () => {
  it('renders task title', () => {
    render(<CalendarBlock block={makeBlock()} conflicts={[]} />);
    expect(screen.getByText('Preparar informe')).toBeInTheDocument();
  });

  it('shows "S" badge for suggested blocks', () => {
    render(<CalendarBlock block={makeBlock({ status: 'suggested' })} conflicts={[]} />);
    expect(screen.getByText('S')).toBeInTheDocument();
  });

  it('shows "C" badge for confirmed blocks', () => {
    render(<CalendarBlock block={makeBlock({ status: 'confirmed' })} conflicts={[]} />);
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('does not render conflict button when no conflicts', () => {
    render(<CalendarBlock block={makeBlock()} conflicts={[]} />);
    expect(
      screen.queryByRole('button', { name: /conflicto/i }),
    ).not.toBeInTheDocument();
  });

  it('renders conflict button when block has a conflict', () => {
    const conflict: PlanningConflict = {
      blockIds: ['block-1'],
      description: 'Superposicion con otro bloque',
    };
    render(<CalendarBlock block={makeBlock()} conflicts={[conflict]} />);

    expect(
      screen.getByRole('button', { name: /1 conflicto/i }),
    ).toBeInTheDocument();
  });

  it('shows conflict detail tooltip when conflict button is clicked', () => {
    const conflict: PlanningConflict = {
      blockIds: ['block-1'],
      description: 'Superposicion con otro bloque',
    };
    render(<CalendarBlock block={makeBlock()} conflicts={[conflict]} />);

    fireEvent.click(screen.getByRole('button', { name: /conflicto/i }));

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    expect(screen.getByText('Superposicion con otro bloque')).toBeInTheDocument();
  });

  it('closes conflict tooltip when "Cerrar" is clicked', () => {
    const conflict: PlanningConflict = {
      blockIds: ['block-1'],
      description: 'Superposicion con otro bloque',
    };
    render(<CalendarBlock block={makeBlock()} conflicts={[conflict]} />);

    fireEvent.click(screen.getByRole('button', { name: /conflicto/i }));
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cerrar/i }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('has accessible aria-label including title and time range', () => {
    render(<CalendarBlock block={makeBlock()} conflicts={[]} />);
    const article = screen.getByRole('article');
    expect(article.getAttribute('aria-label')).toContain('Preparar informe');
  });

  it('renders category and priority badges in full (non-compact) mode', () => {
    render(<CalendarBlock block={makeBlock()} conflicts={[]} compact={false} />);
    expect(screen.getByText('Trabajo')).toBeInTheDocument();
    expect(screen.getByText('Alta')).toBeInTheDocument();
  });

  it('does not render category/priority badges in compact mode', () => {
    render(<CalendarBlock block={makeBlock()} conflicts={[]} compact={true} />);
    expect(screen.queryByText('Trabajo')).not.toBeInTheDocument();
  });
});
