import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GridHandles } from '../GridHandles';

describe('GridHandles', () => {
  it('renders one horizontal handle for a two-row layout', () => {
    render(
      <GridHandles
        rows={['1fr', '1fr']}
        cols={['1fr']}
        containerWidth={400}
        containerHeight={400}
        onRowResize={vi.fn()}
        onColResize={vi.fn()}
      />,
    );

    expect(screen.getByTestId('row-handle-0')).toBeInTheDocument();
    expect(screen.queryByTestId('col-handle-0')).not.toBeInTheDocument();
  });

  it('renders vertical handles for each column boundary', () => {
    render(
      <GridHandles
        rows={['1fr']}
        cols={['1fr', '2fr', '1fr']}
        containerWidth={400}
        containerHeight={300}
        onRowResize={vi.fn()}
        onColResize={vi.fn()}
      />,
    );

    expect(screen.getByTestId('col-handle-0')).toBeInTheDocument();
    expect(screen.getByTestId('col-handle-1')).toBeInTheDocument();
    expect(screen.queryByTestId('col-handle-2')).not.toBeInTheDocument();
  });

  it('renders no handles for a single-cell layout', () => {
    render(
      <GridHandles
        rows={['1fr']}
        cols={['1fr']}
        containerWidth={400}
        containerHeight={300}
        onRowResize={vi.fn()}
        onColResize={vi.fn()}
      />,
    );

    expect(screen.queryByTestId(/row-handle/)).not.toBeInTheDocument();
    expect(screen.queryByTestId(/col-handle/)).not.toBeInTheDocument();
  });

  it('positions full-span handles at computed track boundaries including padding and gaps', () => {
    render(
      <GridHandles
        rows={['1fr', '1fr']}
        cols={['1fr', '1fr']}
        containerWidth={400}
        containerHeight={300}
        gap={16}
        padding={16}
        onRowResize={vi.fn()}
        onColResize={vi.fn()}
      />,
    );

    expect(screen.getByTestId('row-handle-0')).toHaveStyle({ top: '150px' });
    expect(screen.getByTestId('col-handle-0')).toHaveStyle({ left: '200px' });
  });

  it('renders row handle segments when provided by layout measurement', () => {
    render(
      <GridHandles
        rows={['1fr', '1fr']}
        cols={['1fr', '1fr']}
        containerWidth={400}
        containerHeight={300}
        rowSegments={{ 0: [{ start: 200, end: 384 }] }}
        onRowResize={vi.fn()}
        onColResize={vi.fn()}
      />,
    );

    expect(screen.queryByTestId('row-handle-0')).not.toBeInTheDocument();
    expect(screen.getByTestId('row-handle-0-segment-0')).toHaveStyle({ left: '200px', width: '184px' });
  });

  it('renders column handle segments when provided by layout measurement', () => {
    render(
      <GridHandles
        rows={['1fr', '1fr']}
        cols={['1fr', '1fr']}
        containerWidth={400}
        containerHeight={300}
        colSegments={{ 0: [{ start: 16, end: 142 }] }}
        onRowResize={vi.fn()}
        onColResize={vi.fn()}
      />,
    );

    expect(screen.queryByTestId('col-handle-0')).not.toBeInTheDocument();
    expect(screen.getByTestId('col-handle-0-segment-0')).toHaveStyle({ top: '16px', height: '126px' });
  });

  it('calls onRowResize with the dragged vertical delta', () => {
    const onRowResize = vi.fn();
    render(
      <GridHandles
        rows={['1fr', '1fr']}
        cols={['1fr']}
        containerWidth={400}
        containerHeight={300}
        onRowResize={onRowResize}
        onColResize={vi.fn()}
      />,
    );

    fireEvent.pointerDown(screen.getByTestId('row-handle-0'), { clientY: 100 });
    fireEvent.pointerMove(document, { clientY: 135 });
    fireEvent.pointerUp(document, { clientY: 135 });

    expect(onRowResize).toHaveBeenCalledWith(0, 35);
  });

  it('calls onColResize with the dragged horizontal delta', () => {
    const onColResize = vi.fn();
    render(
      <GridHandles
        rows={['1fr']}
        cols={['1fr', '1fr']}
        containerWidth={400}
        containerHeight={300}
        onRowResize={vi.fn()}
        onColResize={onColResize}
      />,
    );

    fireEvent.pointerDown(screen.getByTestId('col-handle-0'), { clientX: 200 });
    fireEvent.pointerMove(document, { clientX: 155 });
    fireEvent.pointerUp(document, { clientX: 155 });

    expect(onColResize).toHaveBeenCalledWith(0, -45);
  });
});
