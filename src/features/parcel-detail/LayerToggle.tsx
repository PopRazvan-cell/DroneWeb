import { Box, Group, Slider, Stack, Switch, Text } from '@mantine/core';
import type { GeoJSON as GeoJSONData } from 'geojson';
import type { MapGeoJSONFeature } from 'maplibre-gl';
import { GeoJsonLayer, RasterLayer } from '@/components/map';
import { i18n } from '@/lib/i18n';

export type LayerToggleMapLayer =
  | {
      kind: 'geojson';
      data: GeoJSONData;
      layerType?: 'fill' | 'line';
      paint: Record<string, unknown>;
      onClick?: (feature: MapGeoJSONFeature) => void;
    }
  | {
      kind: 'raster';
      tilejsonUrl: string;
    };

export interface LayerToggleProps {
  id: string;
  label: string;
  visible: boolean;
  opacity: number;
  onVisibleChange: (visible: boolean) => void;
  onOpacityChange: (opacity: number) => void;
  color?: string | null;
  mapLayer: LayerToggleMapLayer;
}

export function LayerToggle({
  id,
  label,
  visible,
  opacity,
  onVisibleChange,
  onOpacityChange,
  color,
  mapLayer,
}: LayerToggleProps) {
  const layerNode =
    mapLayer.kind === 'raster' ? (
      <RasterLayer id={id} tilejsonUrl={mapLayer.tilejsonUrl} visible={visible} opacity={opacity} />
    ) : (
      <GeoJsonLayer
        id={id}
        data={mapLayer.data}
        layerType={mapLayer.layerType ?? 'fill'}
        visible={visible}
        paint={{
          ...mapLayer.paint,
          [mapLayer.layerType === 'line' ? 'line-opacity' : 'fill-opacity']: opacity,
        }}
        onClick={mapLayer.onClick}
      />
    );

  return (
    <>
      <Stack gap={4} data-testid={`layer-toggle-${id}`}>
        <Group justify="space-between" gap="xs" wrap="nowrap">
          <Group gap={8} wrap="nowrap" style={{ minWidth: 0 }}>
            {color ? (
              <Box
                data-testid={`layer-swatch-${id}`}
                w={12}
                h={12}
                style={{
                  flexShrink: 0,
                  borderRadius: 3,
                  border: '1px solid var(--mantine-color-gray-4)',
                  backgroundColor: color,
                }}
              />
            ) : null}
            <Switch
              size="sm"
              label={label}
              aria-label={label}
              checked={visible}
              onChange={(event) => onVisibleChange(event.currentTarget.checked)}
            />
          </Group>
          <Text size="xs" c="dimmed" style={{ flexShrink: 0 }}>
            {Math.round(opacity * 100)}%
          </Text>
        </Group>
        <Slider
          thumbLabel={`${i18n.parcelDetail.layers.opacity} ${label}`}
          min={0}
          max={1}
          step={0.05}
          value={opacity}
          onChange={onOpacityChange}
          label={(value) => `${Math.round(value * 100)}%`}
          disabled={!visible}
          size="xs"
        />
      </Stack>
      {layerNode}
    </>
  );
}
