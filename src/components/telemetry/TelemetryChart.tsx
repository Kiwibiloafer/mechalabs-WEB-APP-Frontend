import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/Card";
import type { Datastream } from "@/types/device.types";

const CHART_COLORS = [
  "#f5c400", // Caution Yellow
  "#1d70b8", // Blue
  "#2dc653", // Green
  "#e63946", // Red
  "#f4501e", // Orange
  "#6b6b6b", // Gray
];

interface TooltipPayloadEntry {
  color?: string;
  name?: string;
  value?: string | number | boolean;
}

interface NbTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string | number;
}

function NbTooltip({ active, payload, label }: NbTooltipProps) {
  if (!active || !payload?.length || !label) return null;
  return (
    <div className="bg-[#0d0d0d] border-2 border-black text-white px-4 py-3 shadow-[4px_4px_0px_#f5c400]">
      <p className="text-[10px] font-mono text-[#f5c400] mb-2 uppercase tracking-widest">
        {new Date(label).toLocaleString()}
      </p>
      {payload.map((entry, i) => (
        <p key={i} className="text-xs font-bold">
          <span style={{ color: entry.color }}>{entry.name}: </span>
          <span className="font-mono">{String(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

interface TelemetryChartProps {
  chartType: "line" | "area";
  chartData: Array<Record<string, unknown>>;
  dsKeys: string[];
  dsNameMap: Record<string, string>;
  selectedDsMeta?: Datastream;
  totalPoints: number;
}

export function TelemetryChart({
  chartType,
  chartData,
  dsKeys,
  dsNameMap,
  selectedDsMeta,
  totalPoints,
}: TelemetryChartProps) {
  const isArea = chartType === "area";
  const ChartComponent = isArea ? AreaChart : LineChart;

  return (
    <Card shadow="md" padding="md">
      <Card.Header>
        <Card.Title>
          {selectedDsMeta
            ? `${selectedDsMeta.name} ${selectedDsMeta.unit ? `(${selectedDsMeta.unit})` : ""}`
            : "All Datastreams"}
        </Card.Title>
        <span className="text-[10px] font-mono text-[#6b6b6b]">
          {totalPoints} pts
        </span>
      </Card.Header>
      <Card.Body>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ChartComponent data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ececec" />
              <XAxis
                dataKey="time"
                tickFormatter={(v: string) => new Date(v).toLocaleTimeString()}
                tick={{ fontSize: 10, fontFamily: "Space Mono, monospace", fill: "#6b6b6b" }}
              />
              <YAxis
                tick={{ fontSize: 10, fontFamily: "Space Mono, monospace", fill: "#6b6b6b" }}
                label={
                  selectedDsMeta?.unit
                    ? { value: selectedDsMeta.unit, angle: -90, position: "insideLeft", fill: "#6b6b6b", fontSize: 10 }
                    : undefined
                }
              />
              <Tooltip content={<NbTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: "10px", fontFamily: "Space Mono, monospace", textTransform: "uppercase" }}
              />
              {dsKeys.map((key, i) => {
                const color = CHART_COLORS[i % CHART_COLORS.length];
                const name = dsNameMap[key] ?? key;

                if (isArea) {
                  return (
                    <Area
                      key={key}
                      type="monotone"
                      dataKey={key}
                      name={name}
                      stroke={color}
                      fill={`${color}20`}
                      strokeWidth={2}
                      dot={false}
                    />
                  );
                }

                return (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={name}
                    stroke={color}
                    strokeWidth={2}
                    dot={false}
                  />
                );
              })}
            </ChartComponent>
          </ResponsiveContainer>
        </div>
      </Card.Body>
    </Card>
  );
}
