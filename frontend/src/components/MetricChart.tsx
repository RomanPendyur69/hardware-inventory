import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MetricSample } from '../types';
import { formatTime } from '../utils/format';

export interface Series {
  key: string;
  name: string;
  color: string;
}

interface Props {
  title: string;
  samples: MetricSample[];
  series: Series[];
  pick: (sample: MetricSample, key: string) => number;
  format: (value: number) => string;
  domain?: [number, number | 'auto'];
}

export default function MetricChart({ title, samples, series, pick, format, domain }: Props) {
  const data = samples.map((s) => ({
    time: formatTime(s.timestamp),
    ...Object.fromEntries(series.map((x) => [x.key, pick(s, x.key)])),
  }));

  return (
    <section className="panel">
      <div className="panel-head"><h3>{title}</h3></div>
      <div className="chart-box">
        {data.length < 2 ? (
          <div className="state">Данных пока недостаточно для графика</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'var(--muted)', fontSize: 12 }} minTickGap={40} stroke="var(--line)" />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} tickFormatter={format} width={64} domain={domain} stroke="var(--line)" />
              <Tooltip formatter={(value) => format(Number(value))} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)' }} />
              {series.length > 1 && <Legend />}
              {series.map((x) => (
                <Line key={x.key} type="monotone" dataKey={x.key} name={x.name} stroke={x.color} strokeWidth={2} dot={false} isAnimationActive={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
