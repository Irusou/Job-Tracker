import { statusConfig } from "@/constants/applicationStatus";
import type { Application } from "@/types/Application";
import { Chart, useChart } from "@chakra-ui/charts";
import { useMemo } from "react";
import { useLoaderData } from "react-router";
import { LabelList, Legend, Pie, PieChart, Sector, Tooltip } from "recharts";

type ChartData = {
  name: string;
  value: number;
  color: string;
};

export default function DashBoard() {
  const applications = useLoaderData<Application[]>();

  const chartData = useMemo(() => {
    const counts = applications.reduce<Record<string, number>>((acc, curr) => {
      acc[curr.status] = (acc[curr.status] ?? 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts).map(([status, count]) => ({
      name: statusConfig[status as Application["status"]].label,
      value: count,
      color: statusConfig[status as Application["status"]].chartColor,
      labelColor: `${statusConfig[status as Application["status"]].chartColor}.contrast`,
    })) satisfies ChartData[];
  }, [applications]);

  const chart = useChart({
    data: chartData,
  });

  return (
    <>
      <Chart.Root chart={chart} boxSize={400} mx="auto">
        <PieChart responsive>
          <Legend content={<Chart.Legend />} />
          <Tooltip
            cursor={true}
            animationDuration={100}
            content={<Chart.Tooltip hideLabel />}
          />
          <Pie
            isAnimationActive={true}
            data={chart.data}
            dataKey={chart.key("value")}
            nameKey="name"
            shape={(props) => (
              <Sector {...props} fill={chart.color(props.payload!.color)} />
            )}
          >
            <LabelList
              position="inside"
              content={({ x, y, value }) => (
                <text
                  x={x}
                  y={y}
                  // fill={chart.color(chartData[index as number].labelColor)}
                  fill="white"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={12}
                  fontWeight={600}
                >
                  {value}
                </text>
              )}
              stroke="none"
            />
          </Pie>
        </PieChart>
      </Chart.Root>
    </>
  );
}
