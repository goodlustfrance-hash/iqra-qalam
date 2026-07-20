'use client'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { useEffect, useState } from 'react'

interface Props {
  chartData: Array<{ name: string; shortName: string; En_cours: number; Maitrise: number }>
  pieData: Array<{ name: string; value: number; fill: string }>
}

export function StatsCharts({ chartData, pieData }: Props) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'))
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'))
    })
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])

  const tickColor = isDark ? '#f4ecc9' : '#215b43'
  const tooltipStyle = {
    backgroundColor: isDark ? '#183c2f' : '#fdfcf7',
    border: `1px solid ${isDark ? '#287251' : '#eddda0'}`,
    borderRadius: 8,
    fontSize: 12,
    color: isDark ? '#faf6e9' : '#183c2f',
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
        <h3 className="mb-4 text-sm font-semibold text-primary-900 dark:text-parchment-50">
          Top 10 sourates en mémorisation
        </h3>
        {chartData.length === 0 ? (
          <p className="py-16 text-center text-sm text-primary-500 dark:text-parchment-300">
            Ajoute des versets à ta mémorisation pour voir tes stats.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: tickColor }} />
              <YAxis tick={{ fontSize: 11, fill: tickColor }} allowDecimals={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(label) => {
                  const item = chartData.find((d) => d.shortName === label)
                  return item?.name || label
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: tickColor }} />
              <Bar dataKey="En_cours" name="En cours" fill="#eab52c" />
              <Bar dataKey="Maitrise" name="Maîtrisé" fill="#287251" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
        <h3 className="mb-4 text-sm font-semibold text-primary-900 dark:text-parchment-50">
          Répartition mémorisation
        </h3>
        {pieData.every((p) => p.value === 0) ? (
          <p className="py-16 text-center text-sm text-primary-500 dark:text-parchment-300">
            Aucune donnée pour l'instant.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}