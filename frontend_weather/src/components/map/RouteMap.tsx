// @packages
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import {
  Map,
  Marker,
  NavigationControl,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";

// @scripts
import { useIsPhone } from "../../hooks/useIsPhone";
import type { TripPlan } from "../../utils/schemas";

// @components
import { CHECKPOINT_LAYER_ID, CheckpointLayer } from "./CheckpointLayer";
import { CheckpointPopup } from "./CheckpointPopup";
import { HeatmapLayer } from "./HeatmapLayer";
import "./maplibreWorker";
import { RiskLegend } from "./RiskLegend";
import { ROUTE_HIT_LAYER_ID, RouteLayers } from "./RouteLayers";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const USA_VIEW = { longitude: -98.5, latitude: 39.5, zoom: 3.6 };
const FIT_PADDING = { top: 60, bottom: 60, left: 60, right: 60 };
// On phones the closed bottom sheet covers the foot of the map.
const PHONE_FIT_PADDING = { top: 80, bottom: 110, left: 30, right: 30 };

type Props = {
  plan: TripPlan | null;
  selectedRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
  hour: number;
};

export function RouteMap({
  plan,
  selectedRouteId,
  onSelectRoute,
  hour,
}: Props) {
  const mapRef = useRef<MapRef>(null);
  const isPhone = useIsPhone();
  const [loaded, setLoaded] = useState(false);
  const [cursor, setCursor] = useState("");
  const [popupCheckpointId, setPopupCheckpointId] = useState<string | null>(
    null,
  );

  const selectedRoute =
    plan?.routes.find((route) => route.id === selectedRouteId) ?? null;
  const popupCheckpoint =
    selectedRoute?.checkpoints.find(
      (checkpoint) => checkpoint.id === popupCheckpointId,
    ) ?? null;

  useEffect(() => {
    if (!plan || !loaded) return;
    let west = Infinity;
    let east = -Infinity;
    let south = Infinity;
    let north = -Infinity;
    for (const route of plan.routes) {
      for (const [lon, lat] of route.geometry.coordinates) {
        west = Math.min(west, lon);
        east = Math.max(east, lon);
        south = Math.min(south, lat);
        north = Math.max(north, lat);
      }
    }
    // The forecast slider appears with the first plan and shrinks the map;
    // measure the container again so the fit uses its current size.
    mapRef.current?.resize();
    mapRef.current?.fitBounds(
      [
        [west, south],
        [east, north],
      ],
      { padding: isPhone ? PHONE_FIT_PADDING : FIT_PADDING, duration: 800 },
    );
  }, [plan, loaded, isPhone]);

  const handleClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0];
    if (!feature) {
      setPopupCheckpointId(null);
    } else if (feature.layer.id === CHECKPOINT_LAYER_ID) {
      setPopupCheckpointId(feature.properties.id);
    } else if (feature.layer.id === ROUTE_HIT_LAYER_ID) {
      onSelectRoute(feature.properties.id);
    }
  };

  return (
    <>
      <Map
        ref={mapRef}
        initialViewState={USA_VIEW}
        mapStyle={MAP_STYLE}
        style={{ position: "absolute", inset: 0 }}
        cursor={cursor}
        interactiveLayerIds={
          plan ? [ROUTE_HIT_LAYER_ID, CHECKPOINT_LAYER_ID] : []
        }
        onLoad={() => setLoaded(true)}
        onClick={handleClick}
        onMouseEnter={() => setCursor("pointer")}
        onMouseLeave={() => setCursor("")}
      >
        <NavigationControl position="top-right" showCompass={false} />

        {plan && (
          <>
            <HeatmapLayer heatmap={plan.heatmap} hour={hour} />
            <RouteLayers
              routes={plan.routes}
              recommendedRouteId={plan.recommended_route_id}
              selectedRouteId={selectedRouteId}
            />
            {selectedRoute && <CheckpointLayer route={selectedRoute} />}

            <Marker
              longitude={plan.origin.lon}
              latitude={plan.origin.lat}
              anchor="bottom"
              color="#37474f"
            />
            <Marker
              longitude={plan.destination.lon}
              latitude={plan.destination.lat}
              anchor="bottom"
              color="#c62828"
            />

            {popupCheckpoint && (
              <CheckpointPopup
                key={popupCheckpoint.id}
                checkpoint={popupCheckpoint}
                onClose={() => setPopupCheckpointId(null)}
              />
            )}
          </>
        )}
      </Map>
      <RiskLegend gapsMiles={plan?.checkpoint_gaps_miles ?? null} />
    </>
  );
}
