import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, Line } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { GlassSurface } from './GlassSurface';

interface ChartDataPoint {
  displayDate: string;
  revenue: number;
  billsCount: number;
}

interface SalesChartProps {
  data: ChartDataPoint[];
  height?: number;
  currencySymbol?: string;
}

/**
 * Single-series flat bar chart following app-screens chart rules:
 * one data hue, solid gridlines, clear Y scale (0 to rounded max), tabular labels.
 */
export const SalesChart: React.FC<SalesChartProps> = ({
  data,
  height = 200,
  currencySymbol = '₹',
}) => {
  const { theme } = useTheme();

  if (!data || data.length === 0) {
    return (
      <GlassSurface variant="regular" radius={Radii.md} contentStyle={[styles.emptyContainer, { height }]}>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No sales data available</Text>
      </GlassSurface>
    );
  }

  const rawMax = Math.max(...data.map(d => d.revenue), 100);
  const niceStep = Math.pow(10, Math.floor(Math.log10(rawMax))) || 10;
  const maxRevenue = Math.ceil(rawMax / niceStep) * niceStep;
  const midRevenue = Math.round(maxRevenue / 2);

  const chartWidth = 320;
  const topPad = 14;
  const plotBottom = height - 28;
  const plotLeft = 42;
  const plotRight = chartWidth - 8;
  const plotHeight = plotBottom - topPad;
  const step = (plotRight - plotLeft) / data.length;
  const barWidth = Math.max(16, step - 12);

  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);

  return (
    <GlassSurface variant="regular" radius={Radii.md} style={styles.cardWrap} contentStyle={styles.card}>
      <View style={styles.headerRow}>
        <Text style={[styles.chartTitle, { color: theme.textPrimary }]}>7-day revenue</Text>
        <Text style={[styles.unitBadge, { color: theme.textSecondary }]}>
          Total {currencySymbol}{Math.round(totalRevenue).toLocaleString()}
        </Text>
      </View>

      <View style={styles.svgWrapper}>
        <Svg width="100%" height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
          {/* Top tick */}
          <Line
            x1={plotLeft}
            y1={topPad}
            x2={plotRight}
            y2={topPad}
            stroke={theme.divider}
            strokeWidth="1"
          />
          <SvgText
            x={plotLeft - 6}
            y={topPad + 4}
            fontSize="10"
            fill={theme.textTertiary}
            textAnchor="end"
          >
            {`${currencySymbol}${maxRevenue}`}
          </SvgText>

          {/* Mid tick */}
          <Line
            x1={plotLeft}
            y1={topPad + plotHeight * 0.5}
            x2={plotRight}
            y2={topPad + plotHeight * 0.5}
            stroke={theme.divider}
            strokeWidth="1"
          />
          <SvgText
            x={plotLeft - 6}
            y={topPad + plotHeight * 0.5 + 4}
            fontSize="10"
            fill={theme.textTertiary}
            textAnchor="end"
          >
            {`${currencySymbol}${midRevenue}`}
          </SvgText>

          {/* Baseline 0 */}
          <Line
            x1={plotLeft}
            y1={plotBottom}
            x2={plotRight}
            y2={plotBottom}
            stroke={theme.border}
            strokeWidth="1.5"
          />
          <SvgText
            x={plotLeft - 6}
            y={plotBottom + 3}
            fontSize="10"
            fill={theme.textTertiary}
            textAnchor="end"
          >
            0
          </SvgText>

          {data.map((item, index) => {
            const x = plotLeft + index * step + (step - barWidth) / 2;
            const barHeight = item.revenue > 0 ? Math.max((item.revenue / maxRevenue) * plotHeight, 4) : 2;
            const y = plotBottom - barHeight;

            return (
              <React.Fragment key={index}>
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={3}
                  fill={item.revenue > 0 ? theme.primary : theme.border}
                />

                <SvgText
                  x={x + barWidth / 2}
                  y={plotBottom + 16}
                  fontSize="10"
                  fill={theme.textSecondary}
                  textAnchor="middle"
                >
                  {item.displayDate}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    </GlassSurface>
  );
};

const styles = StyleSheet.create({
  cardWrap: {
    marginVertical: Spacing.md,
  },
  card: {
    padding: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  chartTitle: {
    ...Typography.headline,
  },
  unitBadge: {
    ...Typography.footnote,
    ...Typography.tabular,
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.md,
  },
  emptyText: {
    ...Typography.footnote,
  },
});
