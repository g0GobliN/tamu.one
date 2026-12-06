import { ArrowUpRight } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { censusSources, censusTotals, retention } from "@/data/census";
import { useLocale, useUi } from "@/i18n";
import { AppLink } from "./AppLink";

/**
 * The measured part of the population story: two census counts and the
 * published mother-tongue retention series. The page exists to show its
 * sources, so the figures are presented with the report each one came from
 * rather than as a single confident number.
 */
export function Census() {
  const ui = useUi();
  const locale = useLocale();
  const format = (value: number) =>
    new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-GB").format(value);
  const first = censusTotals[0]!;
  const latest = censusTotals[censusTotals.length - 1]!;
  const change = ((latest.population - first.population) / first.population) * 100;

  return (
    <main id="main-content" tabIndex={-1} className="library-page census-page">
      <section className="page-heading">
        <span className="eyebrow">{ui.census.eyebrow}</span>
        <h1>{ui.census.title}</h1>
        <p>{ui.census.intro}</p>
      </section>

      <section className="census-kpis" aria-label={ui.census.title}>
        <div>
          <span>{ui.census.population}</span>
          <strong>{format(latest.population)}</strong>
          <small>{latest.year}</small>
        </div>
        <div>
          <span>{ui.census.speakers}</span>
          <strong>{format(latest.speakers)}</strong>
          <small>{latest.year}</small>
        </div>
        <div>
          <span>{ui.census.change}</span>
          <strong>+{change.toFixed(1)}%</strong>
          <small>
            {first.year} → {latest.year}
          </small>
        </div>
        <div>
          <span>{ui.census.retention}</span>
          <strong>{retention[retention.length - 1]!.rate}%</strong>
          <small>{retention[retention.length - 1]!.year}</small>
        </div>
      </section>

      <section className="census-chart">
        <div className="section-heading">
          <h2>{ui.census.chartTitle}</h2>
        </div>
        <div className="census-chart-frame">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={retention} margin={{ top: 8, right: 18, bottom: 8, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="year" stroke="var(--muted-foreground)" />
              <YAxis
                domain={[40, 70]}
                unit="%"
                stroke="var(--muted-foreground)"
                width={48}
                allowDecimals={false}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, ui.census.retention]}
                labelFormatter={(year) => String(year)}
                contentStyle={{
                  background: "var(--background)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--foreground)",
                }}
              />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={{ r: 4 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="research-note">{ui.census.chartNote}</p>
      </section>

      <section className="census-table">
        <table>
          <caption>{ui.census.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{ui.census.year}</th>
              <th scope="col">{ui.census.tablePopulation}</th>
              <th scope="col">{ui.census.tableSpeakers}</th>
              <th scope="col">{ui.census.retention}</th>
            </tr>
          </thead>
          <tbody>
            {censusTotals.map((total) => (
              <tr key={total.year}>
                <th scope="row">{total.year}</th>
                <td>{format(total.population)}</td>
                <td>{format(total.speakers)}</td>
                <td>{((total.speakers / total.population) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="census-note">
        <p>{ui.census.note}</p>
        <AppLink to="/library/$slug" params={{ slug: "population" }} className="text-link">
          {ui.census.readChapter} <ArrowUpRight size={16} />
        </AppLink>
      </section>

      <section className="census-sources">
        <h2>{ui.census.sourcesTitle}</h2>
        <ol>
          {censusSources.map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {
                  ui.census[
                    source.id === "census-2011"
                      ? "source2011"
                      : source.id === "census-2021"
                        ? "source2021"
                        : "sourceLanguage"
                  ]
                }
              </a>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
