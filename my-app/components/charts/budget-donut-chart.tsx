import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import type { BudgetSegment } from '@/types/charts';

type BudgetDonutChartProps = {
  usedPercent: number;
  segments: BudgetSegment[];
};

export function BudgetDonutChart({ usedPercent, segments }: BudgetDonutChartProps) {
  const size = 150;
  const strokeWidth = 14;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const segmentGap = 5;

  let runningOffset = 0;

  return (
    <View style={styles.wrap}>
      <Svg height={size} width={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#e4e5e7"
          strokeWidth={strokeWidth}
        />

        <G rotation={-90} origin={`${center}, ${center}`}>
          {segments.map((segment) => {
            const segmentLength = (segment.percent / 100) * circumference;
            const dashLength = Math.max(segmentLength - segmentGap, 0);
            const dashArray = `${dashLength} ${circumference}`;
            const strokeDashoffset = -runningOffset;

            runningOffset += segmentLength;

            return (
              <Circle
                key={segment.id}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={strokeWidth}
                strokeLinecap="butt"
                strokeDasharray={dashArray}
                strokeDashoffset={strokeDashoffset}
              />
            );
          })}
        </G>
      </Svg>

      <View style={styles.centerTextWrap}>
        <Text style={styles.usedText}>{usedPercent}%</Text>
        <Text style={styles.captionText}>BUDGET USED</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTextWrap: {
    alignItems: 'center',
    position: 'absolute',
  },
  usedText: {
    color: '#3a3c40',
    fontSize: 42,
    fontWeight: '800',
  },
  captionText: {
    color: '#9aa0a9',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: -4,
  },
});
