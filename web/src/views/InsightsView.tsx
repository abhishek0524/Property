import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import type { AppStrings } from "../strings";
import { useInsightsViewModel } from "../viewmodels/useInsightsViewModel";

interface InsightsViewProps {
  strings: AppStrings;
}

export const InsightsView: React.FC<InsightsViewProps> = ({ strings }) => {
  const vm = useInsightsViewModel();

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h1 className={FONT_SCALE.headlineLg}>{strings.insights.title}</h1>
        <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant`}>
          {strings.insights.subtitle}
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-md">
          <h2 className={FONT_SCALE.headlineSm}>{strings.insights.emiCalcTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <div>
              <label className={FONT_SCALE.labelMd}>Loan Amount</label>
              <input
                type="number"
                value={vm.principal}
                onChange={(e) => vm.setPrincipal(Number(e.target.value))}
                className="w-full mt-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-xs"
              />
            </div>
            <div>
              <label className={FONT_SCALE.labelMd}>Interest (% p.a.)</label>
              <input
                type="number"
                step="0.1"
                value={vm.interestRate}
                onChange={(e) => vm.setInterestRate(Number(e.target.value))}
                className="w-full mt-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-xs"
              />
            </div>
            <div>
              <label className={FONT_SCALE.labelMd}>Tenure (Years)</label>
              <input
                type="number"
                value={vm.tenureYears}
                onChange={(e) => vm.setTenureYears(Number(e.target.value))}
                className="w-full mt-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-xs"
              />
            </div>
          </div>

          {vm.emiResult && (
            <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant grid grid-cols-2 gap-gutter-sm">
              <div>
                <p className={FONT_SCALE.labelSm}>Monthly EMI</p>
                <p className={`${FONT_SCALE.headlineSm} text-light-primary dark:text-dark-primary tabular-nums`}>
                  ${new Intl.NumberFormat("en-US").format(Math.round(vm.emiResult.monthlyEmi))}
                </p>
              </div>
              <div>
                <p className={FONT_SCALE.labelSm}>Total Interest</p>
                <p className={`${FONT_SCALE.headlineSm} text-light-secondary dark:text-dark-secondary tabular-nums`}>
                  ${new Intl.NumberFormat("en-US").format(Math.round(vm.emiResult.totalInterest))}
                </p>
              </div>
              <p className={`${FONT_SCALE.bodySm} col-span-2 text-light-on-surface-variant`}>
                Principal {vm.emiResult.principalRatioPct}% · Interest {vm.emiResult.interestRatioPct}%
                {vm.emiResult.estimatedStampDuty
                  ? ` · Est. Stamp Duty $${new Intl.NumberFormat("en-US").format(
                      Math.round(vm.emiResult.estimatedStampDuty),
                    )}`
                  : ""}
              </p>
            </div>
          )}
        </div>

        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-md">
          <h2 className={FONT_SCALE.headlineSm}>{strings.insights.areaCalcTitle}</h2>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div>
              <label className={FONT_SCALE.labelMd}>Value</label>
              <input
                type="number"
                value={vm.areaValue}
                onChange={(e) => vm.setAreaValue(Number(e.target.value))}
                className="w-full mt-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-xs"
              />
            </div>
            <div>
              <label className={FONT_SCALE.labelMd}>From Unit</label>
              <select
                value={vm.areaUnit}
                onChange={(e) => vm.setAreaUnit(e.target.value)}
                className="w-full mt-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-xs"
              >
                <option value="sqft">Square Feet (sq ft)</option>
                <option value="sqm">Square Meters (sq m)</option>
                <option value="sqyd">Square Yards (sq yd)</option>
                <option value="acre">Acre</option>
                <option value="hectare">Hectare</option>
                <option value="marla">Marla</option>
                <option value="kanal">Kanal</option>
                <option value="bigha">Bigha</option>
              </select>
            </div>
          </div>

          {vm.areaResult && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs">
              {Object.entries(vm.areaResult.conversions).map(([unit, val]) => (
                <div
                  key={unit}
                  className="p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant"
                >
                  <p className={`${FONT_SCALE.labelSm} uppercase text-light-on-surface-variant`}>
                    {unit}
                  </p>
                  <p className={`${FONT_SCALE.monoMd} tabular-nums`}>{val}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className={FONT_SCALE.headlineSm}>{strings.insights.trendsTitle}</h2>
          <input
            type="text"
            placeholder="Filter by city (e.g. Portland, Bengaluru)"
            value={vm.cityFilter}
            onChange={(e) => vm.setCityFilter(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-xs text-body-md"
          />
        </div>

        {vm.trends && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                  <th className="py-gutter-sm pr-gutter-md">Locality</th>
                  <th className="py-gutter-sm pr-gutter-md">City</th>
                  <th className="py-gutter-sm pr-gutter-md">Mode</th>
                  <th className="py-gutter-sm pr-gutter-md">Listings</th>
                  <th className="py-gutter-sm pr-gutter-md">Avg Price / sq ft</th>
                  <th className="py-gutter-sm">Verified %</th>
                </tr>
              </thead>
              <tbody>
                {vm.trends.localities.map((loc, idx) => (
                  <tr
                    key={`${loc.city}-${loc.locality}-${loc.mode}-${idx}`}
                    className="border-b border-light-outline-variant/50 text-body-md"
                  >
                    <td className="py-gutter-sm pr-gutter-md font-semibold">{loc.locality}</td>
                    <td className="py-gutter-sm pr-gutter-md">{loc.city}</td>
                    <td className="py-gutter-sm pr-gutter-md uppercase text-label-sm">{loc.mode}</td>
                    <td className="py-gutter-sm pr-gutter-md tabular-nums">{loc.listingCount}</td>
                    <td className="py-gutter-sm pr-gutter-md font-mono tabular-nums">
                      ${loc.avgPricePerSqFt}
                    </td>
                    <td className="py-gutter-sm tabular-nums">{loc.verifiedPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
