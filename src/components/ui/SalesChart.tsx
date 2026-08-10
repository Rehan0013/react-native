import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, Line, Path } from 'react-native-svg';
import { useTheme } from '../../hooks/useDatabase';
import { Typography, Spacing, Radii } from '../../theme/tokens';

interface ChartDataPoint {
  displayDate: string;
  revenue: number;
  billsCount: number;
}

interface SalesChartProps {
  data: ChartDataPoint[];
  height?: number;
}

export const SalesChart: React.FC<SalesChartProps> = ({ data, height = 180 }) => {
  const { theme } = useTheme();

  if (!data || data.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.cardBackground, height }]}>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No sales data available</Text>
      </View>
    );
  }

  const maxRevenue = Math.max(...data.map(d => d.revenue), 100);
  const chartWidth = 320;
  const chartHeight = height - 40;
  const barWidth = Math.max(16, (chartWidth - 40) / data.length - 12);

  return (
    <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
      <Text style={[styles.chartTitle, { color: theme.textPrimary }]}>7-Day Sales Trend ({theme.primary === '#007AFF' ? '₹' : '₹'})</Text>
      <View style={styles.svgWrapper}>
        <Svg width="100%" height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
          {/* Horizontal Grid lines */}
          <Line
            x1="30"
            y1={chartHeight * 0.25}
            x2={chartWidth - 10}
            y2={chartHeight * 0.25}
            stroke={theme.divider}
            strokeDasharray="4 4"
          />
          <Line
            x1="30"
            y1={chartHeight * 0.65}
            x2={chartWidth - 10}
            y2={chartHeight * 0.65}
            stroke={theme.divider}
            strokeDasharray="4 4"
          />
          <Line
            x1="30"
            y1={chartHeight}
            x2={chartWidth - 10}
            y2={chartHeight}
            stroke={theme.border}
            strokeWidth="1"
          />

          {/* Bar Charts */}
          {data.map((item, index) => {
            const step = (chartWidth - 50) / data.length;
            const x = 40 + index * step;
            const barHeight = (item.revenue / maxRevenue) * (chartHeight - 20);
            const y = chartHeight - barHeight;

            return (
              <React.Fragment key={index}>
                {/* Flat color bar - No gradients */}
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 4)}
                  rx={4}
                  fill={theme.primary}
                  opacity={item.revenue > 0 ? 1 : 0.2}
                />

                {/* X-Axis Date Labels */}
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight + 18}
                  fontSize="10"
                  fill={theme.textSecondary}
                  textAnchor="middle"
                >
                  {item.displayDate}
                </SvgText>

                {/* Revenue label over bar */}
                {item.revenue > 0 && (
                  <SvgText
                    x={x + barWidth / 2}
                    y={y - 4}
                    fontSize="9"
                    fontWeight="600"
                    fill={theme.textPrimary}
                    textAnchor="middle"
                  >
                    {`₹${Math.round(item.revenue)}`}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginVertical: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chartTitle: {
    ...Typography.headline,
    marginBottom: Spacing.sm,
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.md,
    marginVertical: Spacing.md,
  },
  emptyText: {
    ...Typography.footnote,
  },
});
