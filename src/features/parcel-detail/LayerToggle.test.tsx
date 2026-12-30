import { useState } from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import type { GeoJSON as GeoJSONData } from 'geojson';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MapView } from '@/components/map';
import { renderWithMantine } from '@/test/render';
import { LayerToggle } from './LayerToggle';

const mocks = vi.hoisted(() => {
  class MockMap {
    static instances: MockMap[] = [];

    sources = new Map<string, Record<string, unknown>>();
    layers = new Map<string, Record<string, unknown>>();
    paints: Array<[string, string, unknown]> = [];

    constructor() {
      MockMap.instances.push(this);
    }

    loaded(): boolean {
      return true;
    }

    addControl(): this {
      return this;
    }

    addSource(id: string, source: Record<string, unknown>): this {
      this.sources.set(id, {
        ...source,
        setData: vi.fn(),
      });
      return this;
    }

    getSource(id: string): Record<string, unknown> | undefined {
      return this.sources.get(id);
    }

    removeSource(id: string): this {
      this.sources.delete(id);
      return this;
    }

    addLayer(layer: Record<string, unknown>): this {
      this.layers.set(String(layer.id), layer);
      return this;
    }

    getLayer(id: string): Record<string, unknown> | undefined {
      return this.layers.get(id);
    }

    removeLayer(id: string): this {
      this.layers.delete(id);
      return this;
    }

    setPaintProperty(layerId: string, property: string, value: unknown): this {
      this.paints.push([layerId, property, value]);
      return this;
    }

    fitBounds(): this {
      return this;
    }

    resize(): this {
      return this;
    }

    remove(): this {
      return this;
    }

    on(): this {
      return this;
    }

    off(): this {
      return this;
    }
  }

  class MockScaleControl {}

  return { MockMap, MockScaleControl };
});

vi.mock('maplibre-gl', () => ({
  Map: mocks.MockMap,
  ScaleControl: mocks.MockScaleControl,
  setWorkerUrl: vi.fn(),
}));

const waterData: GeoJSONData = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { class_code: 3, area_m2: 100, confidence: 0.9 },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [27.101, 44.55],
            [27.102, 44.55],
            [27.102, 44.551],
            [27.101, 44.551],
            [27.101, 44.55],
          ],
        ],
      },
    },
  ],
};

function Harness() {
  const [visible, setVisible] = useState(true);
  const [opacity, setOpacity] = useState(0.6);

  return (
    <MapView baseStyle="none">
      <LayerToggle
        id="test-water"
        label="Apă"
        visible={visible}
        opacity={opacity}
        onVisibleChange={setVisible}
        onOpacityChange={setOpacity}
        color="#123456"
        mapLayer={{
          kind: 'geojson',
          data: waterData,
          paint: { 'fill-color': '#654321' },
        }}
      />
    </MapView>
  );
}

beforeEach(() => {
  mocks.MockMap.instances.length = 0;
});

describe('LayerToggle', () => {
  it('comută vizibilitatea stratului și actualizează opacitatea în paint', async () => {
    renderWithMantine(<Harness />);

    await waitFor(() => expect(mocks.MockMap.instances).toHaveLength(1));
    const map = mocks.MockMap.instances[0]!;

    await waitFor(() => expect(map.layers.has('test-water')).toBe(true));
    expect(map.sources.has('test-water-source')).toBe(true);
    expect(map.layers.get('test-water')).toMatchObject({
      type: 'fill',
      paint: expect.objectContaining({ 'fill-opacity': 0.6 }),
    });
    expect(map.paints).toContainEqual(['test-water', 'fill-opacity', 0.6]);
    expect(screen.getByTestId('layer-swatch-test-water')).toHaveStyle({
      backgroundColor: '#123456',
    });

    const toggle = screen.getByRole('switch', { name: 'Apă' });
    fireEvent.click(toggle);

    await waitFor(() => expect(map.layers.has('test-water')).toBe(false));
    expect(map.sources.has('test-water-source')).toBe(false);

    fireEvent.click(toggle);
    await waitFor(() => expect(map.layers.has('test-water')).toBe(true));

    const slider = screen.getByRole('slider', { name: 'Opacitate Apă' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft', code: 'ArrowLeft' });

    await waitFor(() => expect(map.paints).toContainEqual(['test-water', 'fill-opacity', 0.55]));
  });

  it('afișează valoarea opacității și dezactivează slider-ul când stratul e ascuns', async () => {
    renderWithMantine(<Harness />);

    await waitFor(() => expect(mocks.MockMap.instances).toHaveLength(1));
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Opacitate Apă' })).toBeEnabled();

    fireEvent.click(screen.getByRole('switch', { name: 'Apă' }));

    await waitFor(() =>
      expect(screen.getByRole('slider', { name: 'Opacitate Apă' })).toHaveAttribute(
        'data-disabled',
        'true',
      ),
    );
  });
});
