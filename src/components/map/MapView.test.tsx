import { StrictMode } from 'react';
import { act, render, waitFor } from '@testing-library/react';
import type { GeoJSON as GeoJSONData } from 'geojson';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GeoJsonLayer } from './GeoJsonLayer';
import { MapView } from './MapView';
import { RasterLayer } from './RasterLayer';

const mocks = vi.hoisted(() => {
  type Listener = (event: { features?: unknown[] }) => void;

  interface Spy {
    (...args: unknown[]): void;
    calls: unknown[][];
  }

  function createSpy(): Spy {
    const spy = ((...args: unknown[]) => {
      spy.calls.push(args);
    }) as Spy;
    spy.calls = [];
    return spy;
  }

  class MockMap {
    static instances: MockMap[] = [];

    options: Record<string, unknown>;
    removed = false;
    sources = new Map<string, Record<string, unknown>>();
    layers = new Map<string, Record<string, unknown>>();
    controls: Array<{ control: unknown; position?: string }> = [];
    paints: Array<[string, string, unknown]> = [];
    fitBoundsCalls: Array<{ bounds: unknown; options: unknown }> = [];
    listeners = new Map<string, Set<Listener>>();

    constructor(options: Record<string, unknown>) {
      this.options = options;
      MockMap.instances.push(this);
    }

    loaded(): boolean {
      return true;
    }

    addControl(control: unknown, position?: string): this {
      this.controls.push({ control, position });
      return this;
    }

    addSource(id: string, source: Record<string, unknown>): this {
      this.sources.set(id, { ...source, setData: createSpy() });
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

    fitBounds(bounds: unknown, options: unknown): this {
      this.fitBoundsCalls.push({ bounds, options });
      return this;
    }

    resize(): this {
      return this;
    }

    remove(): this {
      this.removed = true;
      return this;
    }

    on(event: string, layerOrHandler: string | Listener, handler?: Listener): this {
      const listener = typeof layerOrHandler === 'function' ? layerOrHandler : handler;
      if (!listener) {
        return this;
      }
      const key = typeof layerOrHandler === 'string' ? `${event}:${layerOrHandler}` : event;
      const listeners = this.listeners.get(key) ?? new Set<Listener>();
      listeners.add(listener);
      this.listeners.set(key, listeners);
      return this;
    }

    off(event: string, layerOrHandler: string | Listener, handler?: Listener): this {
      const listener = typeof layerOrHandler === 'function' ? layerOrHandler : handler;
      const key = typeof layerOrHandler === 'string' ? `${event}:${layerOrHandler}` : event;
      if (listener) {
        this.listeners.get(key)?.delete(listener);
      }
      return this;
    }

    clickLayer(layerId: string, features: unknown[]): void {
      for (const listener of this.listeners.get(`click:${layerId}`) ?? []) {
        listener({ features });
      }
    }
  }

  class MockScaleControl {
    options: unknown;

    constructor(options?: unknown) {
      this.options = options;
    }
  }

  const tileJson = {
    tiles: ['/api/v1/dev/tiles/ortho/{z}/{x}/{y}.png'],
    minzoom: 15,
    maxzoom: 15,
    bounds: [27.09, 44.54, 27.11, 44.56],
    attribution: 'test',
  };

  return { MockMap, MockScaleControl, tileJson };
});

vi.mock('maplibre-gl', () => ({
  Map: mocks.MockMap,
  ScaleControl: mocks.MockScaleControl,
  setWorkerUrl: vi.fn(),
}));

vi.mock('./useTileJson', () => ({
  resolveApiUrl: (url: string) => url,
  useTileJson: () => ({ data: mocks.tileJson }),
}));

const waterPolygon: GeoJSONData = {
  type: 'Polygon',
  coordinates: [
    [
      [27.101, 44.55],
      [27.103, 44.55],
      [27.103, 44.552],
      [27.101, 44.552],
      [27.101, 44.55],
    ],
  ],
};

beforeEach(() => {
  mocks.MockMap.instances.length = 0;
});

afterEach(() => {
  mocks.MockMap.instances.length = 0;
});

describe('MapView', () => {
  it('creează harta, adaugă scala și fitBounds, și o distruge la unmount', async () => {
    const view = render(<MapView fitBounds={waterPolygon} center={[27.1, 44.55]} zoom={12} />);

    await waitFor(() => expect(mocks.MockMap.instances).toHaveLength(1));
    const map = mocks.MockMap.instances[0]!;

    expect(map.options.center).toEqual([27.1, 44.55]);
    expect(map.options.zoom).toBe(12);
    expect(map.controls).toHaveLength(1);
    expect(map.controls[0]?.control).toBeInstanceOf(mocks.MockScaleControl);
    expect(map.controls[0]?.position).toBe('bottom-left');

    await waitFor(() => expect(map.fitBoundsCalls).toHaveLength(1));
    expect(map.fitBoundsCalls[0]?.bounds).toEqual([
      [27.101, 44.55],
      [27.103, 44.552],
    ]);

    view.unmount();
    expect(map.removed).toBe(true);
  });

  it('nu scurge instanțe în StrictMode', async () => {
    const view = render(
      <StrictMode>
        <MapView />
      </StrictMode>,
    );

    await waitFor(() =>
      expect(mocks.MockMap.instances.filter((instance) => !instance.removed)).toHaveLength(1),
    );

    view.unmount();

    expect(mocks.MockMap.instances.length).toBeGreaterThan(0);
    expect(mocks.MockMap.instances.every((instance) => instance.removed)).toBe(true);
  });

  it('adaugă, actualizează și scoate straturile la schimbarea props-urilor', async () => {
    interface DemoProps {
      rasterVisible?: boolean;
      opacity?: number;
      geoData?: GeoJSONData;
      showGeo?: boolean;
      onClick?: (feature: unknown) => void;
    }

    function Demo({
      rasterVisible = true,
      opacity = 0.8,
      geoData = waterPolygon,
      showGeo = true,
      onClick,
    }: DemoProps) {
      return (
        <MapView>
          <RasterLayer
            id="raster"
            tilejsonUrl="/tilejson"
            opacity={opacity}
            visible={rasterVisible}
          />
          {showGeo ? (
            <GeoJsonLayer
              id="geo"
              data={geoData}
              paint={{ 'fill-color': '#ff0000', 'fill-opacity': 0.5 }}
              onClick={onClick}
            />
          ) : null}
        </MapView>
      );
    }

    const clicked: unknown[] = [];
    const onFeature = (feature: unknown) => {
      clicked.push(feature);
    };

    const view = render(<Demo geoData={waterPolygon} opacity={0.8} showGeo onClick={onFeature} />);

    await waitFor(() => expect(mocks.MockMap.instances).toHaveLength(1));
    const map = mocks.MockMap.instances[0]!;

    await waitFor(() => {
      expect(map.layers.has('raster')).toBe(true);
      expect(map.layers.has('geo')).toBe(true);
    });

    expect(map.sources.get('raster-source')).toMatchObject({
      type: 'raster',
      tiles: ['/api/v1/dev/tiles/ortho/{z}/{x}/{y}.png'],
      minzoom: 15,
      maxzoom: 15,
    });
    expect(map.sources.get('geo-source')?.data).toBe(waterPolygon);
    expect(map.paints).toContainEqual(['raster', 'raster-opacity', 0.8]);
    expect(map.paints).toContainEqual(['geo', 'fill-color', '#ff0000']);

    const setData = map.sources.get('geo-source')?.setData as { calls: unknown[][] } | undefined;
    if (setData) {
      setData.calls.length = 0;
    }

    const nextPolygon: GeoJSONData = {
      type: 'Polygon',
      coordinates: [
        [
          [27.1, 44.55],
          [27.102, 44.55],
          [27.102, 44.552],
          [27.1, 44.552],
          [27.1, 44.55],
        ],
      ],
    };

    view.rerender(<Demo geoData={nextPolygon} opacity={0.4} showGeo onClick={onFeature} />);

    await waitFor(() => expect(setData?.calls).toEqual([[nextPolygon]]));
    await waitFor(() => expect(map.paints).toContainEqual(['raster', 'raster-opacity', 0.4]));

    const feature = { type: 'Feature', properties: { class_code: 3 } };
    act(() => {
      map.clickLayer('geo', [feature]);
    });
    expect(clicked).toEqual([feature]);

    view.rerender(
      <Demo
        rasterVisible={false}
        geoData={nextPolygon}
        opacity={0.4}
        showGeo
        onClick={onFeature}
      />,
    );
    await waitFor(() => {
      expect(map.layers.has('raster')).toBe(false);
      expect(map.sources.has('raster-source')).toBe(false);
    });

    view.rerender(
      <Demo
        rasterVisible={false}
        geoData={nextPolygon}
        opacity={0.4}
        showGeo={false}
        onClick={onFeature}
      />,
    );
    await waitFor(() => {
      expect(map.layers.has('geo')).toBe(false);
      expect(map.sources.has('geo-source')).toBe(false);
    });

    view.unmount();
    expect(map.removed).toBe(true);
  });
});
