import { useMemo } from 'react';
import Svg, { Path } from 'react-native-svg';

import { envelope, patternPeriods, type PatternId } from '@/haptics/patterns';

const SAMPLES = 120;
const CYCLES = 2;
const STROKE = 2;

interface PatternSparklineProps {
  pattern: PatternId;
  width: number;
  height: number;
  color: string;
}

export function PatternSparkline({ pattern, width, height, color }: PatternSparklineProps) {
  const path = useMemo(() => tracePattern(pattern, width, height), [pattern, width, height]);

  return (
    <Svg width={width} height={height}>
      <Path
        d={path}
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function tracePattern(pattern: PatternId, width: number, height: number): string {
  const span = patternPeriods[pattern] * CYCLES;
  const usableHeight = height - STROKE * 2;
  const points = Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const ratio = index / SAMPLES;
    const x = ratio * width;
    const y = STROKE + (1 - envelope(pattern, ratio * span)) * usableHeight;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M ${points.join(' L ')}`;
}
